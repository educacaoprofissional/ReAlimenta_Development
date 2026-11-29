/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
const sqlite3 = require("sqlite3").verbose()
const path = require("path")
const bcrypt = require("bcryptjs")

const dbPath = path.join(__dirname, process.env.REALIMENTA_ISOLATED === "1" ? "realimenta-demonstracao.db" : process.env.REALIMENTA_DEMO === "350" ? "realimenta-demo350.db" : "realimenta.db")
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Erro ao abrir o banco:", err.message)
  } else {
    console.log("Banco SQLite conectado:", dbPath)
  }
})

db.serialize(() => {
  db.run("PRAGMA foreign_keys = ON")

  db.run(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ra TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS meals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT,
      protein REAL NOT NULL DEFAULT 0,
      carbohydrates REAL NOT NULL DEFAULT 0,
      calories REAL NOT NULL DEFAULT 0,
      icon TEXT NOT NULL DEFAULT '🍽️',
      created_at TEXT NOT NULL,
      updated_at TEXT
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      ra TEXT NOT NULL,
      date TEXT NOT NULL,
      vote TEXT NOT NULL CHECK(vote IN ('yes','no')),
      created_at TEXT NOT NULL,
      UNIQUE(ra, date),
      FOREIGN KEY(student_id) REFERENCES students(id)
    )
  `)
})

async function seedDemoData() {
  const now = new Date().toISOString()
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date())

  const studentHash = await bcrypt.hash("123456", 10)
  const adminHash = await bcrypt.hash("admin123", 10)

  db.run(
    `INSERT OR IGNORE INTO students (ra, name, password_hash, created_at)
     VALUES (?, ?, ?, ?)`,
    ["123456", "Aluno Demonstração", studentHash, now],
  )

  db.run(
    `INSERT OR IGNORE INTO admins (username, name, password_hash, created_at)
     VALUES (?, ?, ?, ?)`,
    ["admin", "Administrador ReAlimenta", adminHash, now],
  )

  if (process.env.REALIMENTA_DEMO === "350") db.run(
    `INSERT OR IGNORE INTO meals
      (date, name, description, protein, carbohydrates, calories, icon, created_at, ingredients)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      today,
      "Arroz, feijão e frango",
      "Refeição demonstrativa cadastrada automaticamente para o dia atual.",
      38.34,
      38.98,
      347.8,
      "🍛",
      now,
      JSON.stringify([{id:3,grams:100},{id:561,grams:80},{id:410,grams:100}]),
    ],
  )
}

module.exports = db
// Migração não destrutiva para bancos de versões anteriores.
const migrate = new Promise((resolve, reject) => {
  db.all("PRAGMA table_info(meals)", (err, cols) => {
    if (err) return reject(err)
    if (cols.some(c => c.name === 'ingredients')) return resolve()
    db.run("ALTER TABLE meals ADD COLUMN ingredients TEXT", err => err ? reject(err) : resolve())
  })
})
module.exports.ready = migrate.then(async () => {
  const run = (sql) => new Promise((resolve,reject)=>db.run(sql,e=>e?reject(e):resolve()));
  const cols = await new Promise((resolve,reject)=>db.all('PRAGMA table_info(votes)',(e,r)=>e?reject(e):resolve(r)));
  if (!cols.some(c=>c.name==='portion')) await run("ALTER TABLE votes ADD COLUMN portion TEXT DEFAULT 'medium'");
  await run("CREATE TABLE IF NOT EXISTS measurements (date TEXT PRIMARY KEY, produced REAL, surplus REAL, meals INTEGER, plate REAL, discarded REAL, items TEXT NOT NULL DEFAULT '[]')");
  await run("CREATE TABLE IF NOT EXISTS production (date TEXT PRIMARY KEY, produced REAL NOT NULL, served REAL NOT NULL, plate REAL NOT NULL, discarded REAL NOT NULL DEFAULT 0)");
  await run("CREATE TABLE IF NOT EXISTS planning (date TEXT PRIMARY KEY, cutoff TEXT NOT NULL DEFAULT '23:59', margin REAL NOT NULL DEFAULT 0)");
  await run("CREATE TABLE IF NOT EXISTS kitchen_yields (food_id INTEGER PRIMARY KEY, factor REAL NOT NULL)");
  await run("CREATE TABLE IF NOT EXISTS kitchen_daily (date TEXT PRIMARY KEY, status TEXT NOT NULL DEFAULT 'pending', leftovers TEXT, kg REAL)");
  await run("CREATE TABLE IF NOT EXISTS assistant_refs (food_id INTEGER PRIMARY KEY, grams REAL NOT NULL, source TEXT NOT NULL)");
  await run("CREATE TABLE IF NOT EXISTS assistant_recipes (name TEXT PRIMARY KEY, items TEXT NOT NULL, source TEXT NOT NULL)");
  await run("CREATE TABLE IF NOT EXISTS assistant_drafts (date TEXT PRIMARY KEY, text TEXT NOT NULL, items TEXT NOT NULL, created_at TEXT NOT NULL)");
  await run(`CREATE TABLE IF NOT EXISTS kitchen_requests (id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL, text TEXT NOT NULL, original TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, resolved_at TEXT, ingredients TEXT, protein REAL, carbohydrates REAL, calories REAL)`);
  await run(`INSERT INTO kitchen_requests(date,text,original,created_at) SELECT date,text,text,created_at FROM assistant_drafts d WHERE NOT EXISTS (SELECT 1 FROM kitchen_requests r WHERE r.date=d.date AND r.original=d.text)`);
  await run(`CREATE TRIGGER IF NOT EXISTS approve_kitchen_request BEFORE UPDATE OF status ON kitchen_requests WHEN NEW.status='approved' AND OLD.status='pending' BEGIN
    SELECT CASE WHEN EXISTS(SELECT 1 FROM votes WHERE date=NEW.date) THEN RAISE(ABORT,'Já existem votos para esta data.') END;
    SELECT CASE WHEN EXISTS(SELECT 1 FROM kitchen_daily WHERE date=NEW.date AND status!='pending') THEN RAISE(ABORT,'Preparo já iniciado.') END;
    INSERT INTO meals(date,name,description,protein,carbohydrates,calories,icon,created_at,ingredients) VALUES(NEW.date,NEW.text,NEW.note,NEW.protein,NEW.carbohydrates,NEW.calories,'🍽️',NEW.resolved_at,NEW.ingredients) ON CONFLICT(date) DO UPDATE SET name=excluded.name,description=excluded.description,protein=excluded.protein,carbohydrates=excluded.carbohydrates,calories=excluded.calories,ingredients=excluded.ingredients,updated_at=excluded.created_at;
  END`);
  await run(`CREATE TRIGGER IF NOT EXISTS protect_meal_update BEFORE UPDATE ON meals WHEN EXISTS(SELECT 1 FROM votes WHERE date=OLD.date OR date=NEW.date) OR EXISTS(SELECT 1 FROM kitchen_daily WHERE (date=OLD.date OR date=NEW.date) AND status!='pending') BEGIN SELECT RAISE(ABORT,'Cardápio com votos ou preparo iniciado.'); END`);
  await run(`CREATE TRIGGER IF NOT EXISTS protect_meal_delete BEFORE DELETE ON meals WHEN EXISTS(SELECT 1 FROM votes WHERE date=OLD.date) OR EXISTS(SELECT 1 FROM kitchen_daily WHERE date=OLD.date AND status!='pending') BEGIN SELECT RAISE(ABORT,'Cardápio com votos ou preparo iniciado.'); END`);
}).then(seedDemoData).then(() => new Promise((resolve, reject) => {
  db.wait((err) => err ? reject(err) : resolve())
}))
