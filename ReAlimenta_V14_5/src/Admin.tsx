/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
import {MeasurementHistory} from './Measurements'
import {demonstration} from './environment'
import {apiFetch} from './environment'
import Knowledge from "./Knowledge"
import { FormEvent, useEffect, useState } from "react"

import AssistantConfig from "./AssistantConfig"
import Requests from "./Requests"
import AdminHome from "./AdminHome"
import KitchenConfig from "./KitchenConfig"
import Planning from "./Planning"
import alimentos from "../shared/alimentos.json"

type Ingredient = { id: number; grams: number }
const API_URL = ""
const format = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 2 })

type Meal = {
  id: number
  date: string
  name: string
  description: string
  protein: number
  carbohydrates: number
  calories: number
  icon: string
  ingredients?: string | null
  created_at?: string
}

type Admin = {
  id: number
  username: string
  name: string
}

type Props = {
  onBack: () => void
}

const ADMIN_PAGES=[['home','Início','⌂'],['requests','Cardápios','🍽️'],['demand','Refeições','👥'],['planning','Produção','🍲'],['leftovers','Resultados','📊'],['knowledge','Base de conhecimento','📖'],['references','Referências avançadas','📚'],['settings','Configurações','⚙️'],['menus','Histórico de cardápios','📅'],['reports','Exportação','📄']];
const HELP:Record<string,string>={knowledge:'Importe documentos e consulte evidências.',home:'Veja a próxima tarefa do dia. O assistente indica o que está faltando.',requests:'Confira o pedido da cozinha. Você pode publicar sem preencher gramaturas.',menus:'Consulte ou programe cardápios. Os alunos só veem refeições publicadas.',references:'Cadastre uma vez e reutilize. Use apenas fichas técnicas conferidas.',demand:'Acompanhe as respostas dos alunos. Não é preciso contar votos manualmente.',planning:'Confira quanto preparar. O sistema calcula os pesos automaticamente.',leftovers:'Consulte o registro rápido da cozinha. Informe pesos somente quando medidos.',reports:'Exporte os registros reais para acompanhar resultados.',settings:'Defina o horário limite e a quantidade extra para imprevistos.'};
const emptyForm = {
  date: "",
  name: "",
  description: "",
  protein: "",
  carbohydrates: "",
  calories: "",
  icon: "🍽️",
}

export default function Admin({ onBack }: Props) {
  const [page,setPage] = useState("home")
  const [admin, setAdmin] = useState<Admin | null>(null)

  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")

  const [loginError, setLoginError] = useState("")
  const [loadingLogin, setLoadingLogin] = useState(false)

  const [meals, setMeals] = useState<Meal[]>([])
  const [loadingMeals, setLoadingMeals] = useState(false)

  const [form, setForm] = useState(emptyForm)
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [foodId, setFoodId] = useState(0)
  const [grams, setGrams] = useState("100")
  const [search, setSearch] = useState("")
  const normalized = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  const filtered = alimentos.filter(a => normalized(a.name).includes(normalized(search)))
  const totals = ingredients.reduce((sum, item) => {
    const food = alimentos.find(a => a.id === item.id)
    if (food) for (const key of ["protein", "carbohydrates", "calories"] as const) sum[key] += food[key] * item.grams / 100
    return sum
  }, {protein:0, carbohydrates:0, calories:0})
  function addIngredient() {
    const amount = Number(grams)
    if (!alimentos.some(a => a.id === foodId) || !Number.isFinite(amount) || amount <= 0 || amount > 10000 || ingredients.length >= 100) {
      setError("Selecione um alimento e informe uma quantidade válida (até 10.000 g).")
      return
    }
    setIngredients(prev => [...prev, {id:foodId, grams:amount}])
    setError("")
  }
  const [editingId, setEditingId] = useState<number | null>(null)

  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  // ==========================================================
  // LOGIN
  // ==========================================================

  async function handleLogin(event: FormEvent) {
    event.preventDefault()

    setLoginError("")
    setLoadingLogin(true)

    try {
      const response = await apiFetch(`${API_URL}/api/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Não foi possível fazer login.")
      }

      setAdmin(data.admin)

      // Credenciais mantidas somente na memória deste componente durante a sessão.
      // As rotas administrativas ainda exigem a senha em cada requisição.
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Erro ao fazer login.",
      )
    } finally {
      setLoadingLogin(false)
    }
  }

  // ==========================================================
  // BUSCAR CARDÁPIOS
  // ==========================================================

  async function loadMeals() {
    setLoadingMeals(true)
    setError("")

    try {
      const response = await apiFetch(`${API_URL}/api/meals`)

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Erro ao buscar cardápios.")
      }

      setMeals(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar os cardápios.",
      )
    } finally {
      setLoadingMeals(false)
    }
  }

  useEffect(() => {
    if (admin) {
      loadMeals()
    }
  }, [admin])

  // ==========================================================
  // FORMULÁRIO
  // ==========================================================

  function updateForm(field: keyof typeof emptyForm, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function resetForm() {
    setForm(emptyForm)
    setIngredients([])
    setFoodId(0)
    setSearch("")
    setGrams("100")
    setEditingId(null)
    setMessage("")
    setError("")
  }

  function editMeal(meal: Meal) {
    setPage("menus")
    setEditingId(meal.id)
    try { setIngredients(meal.ingredients ? JSON.parse(meal.ingredients) : []) } catch { setIngredients([]) }
    setFoodId(0)
    setSearch("")

    setForm({
      date: meal.date,
      name: meal.name,
      description: meal.description || "",
      protein: String(meal.protein ?? ""),
      carbohydrates: String(meal.carbohydrates ?? ""),
      calories: String(meal.calories ?? ""),
      icon: meal.icon || "🍽️",
    })

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }

  // ==========================================================
  // SALVAR CARDÁPIO
  // ==========================================================

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    setMessage("")
    setError("")

    if (!form.date || !form.name.trim()) {
      setError("Preencha a data e o nome da refeição.")
      return
    }

    if (!ingredients.length || ingredients.some(i => !Number.isFinite(i.grams) || i.grams <= 0 || i.grams > 10000)) {
      setError("Adicione os alimentos e informe quantidades válidas antes de salvar.")
      return
    }
    setSaving(true)

    const body = {
      date: form.date,
      name: form.name.trim(),
      description: form.description.trim(),
      ingredients,
      icon: form.icon || "🍽️",
    }

    try {
      const url = editingId
        ? `${API_URL}/api/meals/${editingId}`
        : `${API_URL}/api/meals`

      const response = await apiFetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({...body,username:admin?.username,password}),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Não foi possível salvar o cardápio.")
      }

      setMessage(
        editingId
          ? "Cardápio atualizado com sucesso!"
          : "Cardápio cadastrado com sucesso!",
      )

      setForm(emptyForm)
      setIngredients([])
      setEditingId(null)
      await loadMeals()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao salvar cardápio.",
      )
    } finally {
      setSaving(false)
    }
  }

  // ==========================================================
  // EXCLUIR CARDÁPIO
  // ==========================================================

  async function deleteMeal(id: number) {
    const confirmed = window.confirm(
      "Tem certeza que deseja excluir este cardápio?",
    )

    if (!confirmed) return

    setMessage("")
    setError("")

    try {
      const response = await apiFetch(`${API_URL}/api/meals/${id}`, {
        method: "DELETE",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({username:admin?.username,password}),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Não foi possível excluir.")
      }

      setMessage("Cardápio excluído com sucesso!")

      if (editingId === id) {
        resetForm()
      }

      await loadMeals()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao excluir cardápio.",
      )
    }
  }

  // ==========================================================
  // FORMATAR DATA
  // ==========================================================

  function formatDate(date: string) {
    const [year, month, day] = date.split("-")

    if (!year || !month || !day) {
      return date
    }

    return `${day}/${month}/${year}`
  }

  // ==========================================================
  // TELA DE LOGIN
  // ==========================================================

  if (!admin) {
    return (
      <div className="min-h-screen bg-[#0B1220] text-[#E2EAF4] font-display relative overflow-hidden">
        <div className="fixed inset-0 grid-dots opacity-50 pointer-events-none" />

        <div className="fixed top-0 left-1/4 w-96 h-96 bg-[#00E5B4]/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="min-h-screen flex items-center justify-center px-6 py-12 relative">
          <div className="w-full max-w-md">
            <button
              onClick={onBack}
              className="text-sm text-[#8B9BB4] hover:text-white transition-colors mb-6"
            >
              ← Voltar para o site
            </button>

            <div className="glass rounded-3xl p-8 border border-[#00E5B4]/10">
              <div className="text-center mb-8">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-[#00E5B4]/10 border border-[#00E5B4]/20 flex items-center justify-center text-2xl mb-4">
                  🔐
                </div>

                <div className="text-xs font-mono uppercase tracking-widest text-[#00E5B4] mb-2">
                  Área restrita
                </div>

                <h1 className="font-display font-black text-3xl text-white">
                  Painel do ADM
                </h1>

                <p className="text-[#8B9BB4] text-sm mt-2">
                  Entre para gerenciar os cardápios.
                </p>
              </div>

              <button type="button" onClick={() => { setUsername("admin"); setPassword("admin123"); setLoginError(""); }} className="w-full rounded-xl border border-[#00E5B4]/50 text-[#00E5B4] py-3 hover:bg-white/10 transition-colors">Preencher acesso de demonstração</button>
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-[#8B9BB4] mb-2">
                    Usuário
                  </label>

                  <input
                    type="text"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Digite o usuário"
                    autoComplete="username"
                    className="w-full bg-[#1A2744] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-[#00E5B4]/50 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-[#8B9BB4] mb-2">
                    Senha
                  </label>

                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Digite a senha"
                    autoComplete="current-password"
                    className="w-full bg-[#1A2744] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-[#00E5B4]/50 transition-colors"
                  />
                </div>

                {loginError && (
                  <div className="rounded-xl bg-[#FF6B6B]/10 border border-[#FF6B6B]/20 px-4 py-3 text-sm text-[#FF6B6B]">
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loadingLogin}
                  className="w-full bg-[#00E5B4] hover:bg-[#00C49A] disabled:opacity-50 disabled:cursor-not-allowed text-[#0B1220] font-display font-bold rounded-xl py-3 transition-all hover:shadow-[0_0_30px_rgba(0,229,180,0.25)]"
                >
                  {loadingLogin ? "Entrando..." : "Entrar no painel"}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-white/5 text-center">
                <span className="text-[11px] font-mono text-[#4A5568]">
                  ReAlimenta · Área administrativa
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ==========================================================
  // PAINEL DO ADM
  // ==========================================================

  return (
    <div className="min-h-screen bg-[#0B1220] text-[#E2EAF4] font-display relative">
      <div className="fixed inset-0 grid-dots opacity-50 pointer-events-none" />

      <div className="fixed top-0 left-1/4 w-96 h-96 bg-[#00E5B4]/5 rounded-full blur-[120px] pointer-events-none" />

      <nav className="sticky top-0 z-50 glass border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#00E5B4]/10 border border-[#00E5B4]/30 flex items-center justify-center">
              <span className="text-[#00E5B4]">⚙</span>
            </div>

            <span className="font-display font-bold text-base text-white">
              ReAlimenta
            </span>

            <span className="hidden sm:block text-[10px] font-mono uppercase tracking-widest text-[#00E5B4] border border-[#00E5B4]/20 rounded px-2 py-0.5">
              ADM
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-xs text-[#8B9BB4]">
              Olá, {admin.name}
            </span>

            <button
              onClick={onBack}
              className="text-xs font-mono text-[#8B9BB4] hover:text-white border border-white/10 rounded-lg px-3 py-2 transition-colors"
            >
              Voltar ao site
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-[1500px] mx-auto px-4 py-6 relative grid lg:grid-cols-[250px_minmax(0,1fr)] gap-5">
        <aside className="lg:sticky lg:top-20 self-start rounded-2xl bg-[#172237] p-3 space-y-2" aria-label="Menu administrativo">
          <p className="text-[#9FB3CE] text-sm px-2">CENTRAL ADMINISTRATIVA</p>
          {ADMIN_PAGES.slice(0,5).map(([id,label,icon])=><button key={id} aria-current={page===id?'page':undefined} onClick={()=>{setPage(id);window.scrollTo(0,0)}} className={`block w-full text-left rounded-xl p-3 font-semibold ${page===id?'bg-[#00E5B4] text-[#0B1220]':'hover:bg-[#263550] text-white'}`}>{icon} {label}</button>)}
          <details><summary className="cursor-pointer p-3 text-[#C4D0E1]">Opções avançadas</summary>{ADMIN_PAGES.slice(5).map(([id,label,icon])=><button key={id} aria-current={page===id?'page':undefined} onClick={()=>{setPage(id);window.scrollTo(0,0)}} className={`block w-full text-left rounded-xl p-3 font-semibold ${page===id?'bg-[#00E5B4] text-[#0B1220]':'hover:bg-[#263550] text-white'}`}>{icon} {label}</button>)}</details>
        </aside>
        <div className="min-w-0 space-y-5">
        <header className="rounded-2xl bg-[#172237] p-5"><p className="text-[#00E5B4] text-sm">{demonstration?"ADMINISTRAÇÃO • DADOS FICTÍCIOS":"ADMINISTRAÇÃO • OPERAÇÃO ESCOLAR"}</p><h1 className="text-3xl font-bold">{ADMIN_PAGES.find(x=>x[0]===page)?.[1]}</h1><p className="mt-2 text-[#C4D0E1]">{HELP[page]}</p></header>
        {page==='home'&&<AdminHome username={admin.username} password={password} navigate={setPage}/>}
        {page==='requests'&&<Requests username={admin.username} password={password} onPublished={()=>void loadMeals()} revision={0} onReferences={()=>setPage('references')}/>}
        {page==='knowledge'&&<Knowledge username={admin.username} password={password}/>}
        {page==='references'&&<><AssistantConfig username={admin.username} password={password} onPublished={()=>void loadMeals()}/><KitchenConfig username={admin.username} password={password} mode="yields"/></>}
        {['demand','planning','leftovers','reports','settings'].includes(page)&&<Planning key={page} username={admin.username} adminPassword={password} mode={page}/>}
        {['leftovers','reports'].includes(page)&&<MeasurementHistory/>}{page==='leftovers'&&<KitchenConfig username={admin.username} password={password} mode="history"/>}
        {page==='menus'&&<>
        <div className="bg-[#1A2744] p-4 rounded-xl"><p>Prefira aprovar a solicitação da cozinha. Use o cadastro manual somente para refeições planejadas pela administração.</p><button className="underline text-[#00E5B4]" onClick={()=>setPage('requests')}>Ir para solicitações</button></div>
        {/* MENSAGENS */}

        {message && (
          <div className="rounded-2xl bg-[#00E5B4]/10 border border-[#00E5B4]/20 px-5 py-4 text-sm text-[#00E5B4]">
            ✓ {message}
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-[#FF6B6B]/10 border border-[#FF6B6B]/20 px-5 py-4 text-sm text-[#FF6B6B]">
            {error}
          </div>
        )}

        {/* FORMULÁRIO */}

        <section className="glass rounded-3xl p-6 md:p-8 border border-[#00E5B4]/10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-[#8B9BB4] mb-1">
                {editingId ? "Editar" : "Novo"}
              </div>

              <h2 className="font-display font-bold text-2xl text-white">
                {editingId ? "Editar cardápio" : "Adicionar cardápio"}
              </h2>
            </div>

            {editingId && (
              <button
                onClick={resetForm}
                className="text-xs font-mono text-[#8B9BB4] hover:text-white border border-white/10 rounded-lg px-3 py-2"
              >
                Cancelar edição
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-[#8B9BB4] mb-2">
                  Data
                </label>

                <input
                  type="date"
                  value={form.date}
                  onChange={(event) =>
                    updateForm("date", event.target.value)
                  }
                  className="w-full bg-[#1A2744] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-[#00E5B4]/50"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-[#8B9BB4] mb-2">
                  Emoji
                </label>

                <input
                  type="text"
                  value={form.icon}
                  onChange={(event) =>
                    updateForm("icon", event.target.value)
                  }
                  placeholder="🍽️"
                  className="w-full bg-[#1A2744] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-[#00E5B4]/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-[#8B9BB4] mb-2">
                Nome da refeição
              </label>

              <input
                type="text"
                value={form.name}
                onChange={(event) => updateForm("name", event.target.value)}
                placeholder="Ex.: Arroz, Feijão e Carne Suína"
                className="w-full bg-[#1A2744] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-[#00E5B4]/50"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-widest text-[#8B9BB4] mb-2">
                Descrição
              </label>

              <textarea
                value={form.description}
                onChange={(event) =>
                  updateForm("description", event.target.value)
                }
                placeholder="Descreva os alimentos da refeição..."
                rows={3}
                className="w-full bg-[#1A2744] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-[#00E5B4]/50 resize-none"
              />
            </div>

            <section className="rounded-2xl border border-[#00E5B4]/30 p-5 space-y-4 bg-[#00E5B4]/5">
              <h3 className="text-xl font-bold text-[#00E5B4]">🍽️ Monte a refeição</h3>
              <p className="text-sm text-[#8B9BB4]">Selecione os alimentos e informe o peso de cada porção pronta para consumo. Informe a porção média de referência por estudante para estimar a produção.</p>
              {editingId && !ingredients.length && <p className="text-amber-300 text-sm">Cardápio antigo: informe os ingredientes para recalcular os valores.</p>}
              <label className="block text-sm text-white">Pesquisar alimento
                <input value={search} onChange={e => {setSearch(e.target.value); setFoodId(0)}} placeholder="Ex.: arroz, feijão, frango" className="mt-1 w-full bg-[#1A2744] rounded-xl border border-white/10 p-3 text-white" />
              </label>
              <div className="grid md:grid-cols-[2fr_1fr_auto] gap-3 items-end">
                <label className="text-sm text-white">Alimento
                  <select value={foodId} onChange={e => setFoodId(Number(e.target.value))} className="mt-1 w-full bg-[#1A2744] rounded-xl border border-white/10 p-3 text-white">
                    <option value={0}>{filtered.length ? "Selecione..." : "Nenhum alimento encontrado"}</option>
                    {filtered.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                </label>
                <label className="text-sm text-white">Porção média (g)
                  <input type="number" min="0.1" max="10000" step="any" value={grams} onChange={e => setGrams(e.target.value)} className="mt-1 w-full bg-[#1A2744] rounded-xl border border-white/10 p-3 text-white" />
                </label>
                <button type="button" onClick={addIngredient} className="bg-[#00E5B4] text-[#0B1220] font-bold rounded-xl px-5 py-3">+ Adicionar</button>
              </div>
              {ingredients.map((item, index) => {
                const food = alimentos.find(a => a.id === item.id)
                if (!food) return null
                return <div key={index} className="flex flex-wrap items-center gap-3 rounded-xl bg-[#1A2744] p-3">
                  <div className="flex-1 min-w-[150px]"><div className="font-bold text-white">{food.name}</div><div className="text-xs text-[#8B9BB4]">{format(food.protein*item.grams/100)} g proteína · {format(food.carbohydrates*item.grams/100)} g carboidratos · {format(food.calories*item.grams/100)} kcal</div></div>
                  <label className="text-xs text-white">Porção média (g)<input type="number" min="0.1" max="10000" step="any" required value={item.grams || ""} onChange={e => setIngredients(prev => prev.map((i,j) => j===index ? {...i, grams:Number(e.target.value)} : i))} className="block w-24 rounded-lg p-2 bg-[#0B1220] text-white" /></label>
                  <button type="button" aria-label={`Remover ${food.name}`} onClick={() => setIngredients(prev => prev.filter((_,j) => j!==index))} className="text-red-300 border border-red-400/30 rounded-lg p-2">Remover</button>
                </div>
              })}
              <div className="flex flex-wrap gap-3 items-center">
                <button type="button" onClick={() => {setIngredients([{id:3,grams:100},{id:561,grams:80},{id:410,grams:100}]); updateForm("name","Arroz, feijão e frango"); setError("")}} className="text-[#00E5B4] border border-[#00E5B4]/30 rounded-lg px-3 py-2 text-sm">Carregar exemplo didático</button>
                <button type="button" onClick={() => updateForm("description", ingredients.map(i => `${alimentos.find(a=>a.id===i.id)?.name} (${i.grams} g)`).join("; "))} disabled={!ingredients.length} className="text-white border border-white/20 rounded-lg px-3 py-2 text-sm disabled:opacity-40">Gerar descrição</button>
                <span className="text-sm text-[#8B9BB4]">Peso total: {format(ingredients.reduce((n,i)=>n+i.grams,0))} g</span>
              </div>
              <details><summary className="cursor-pointer text-sm text-[#B6C4D7]">Informações nutricionais opcionais</summary><h4 className="font-bold text-white">Total estimado por refeição</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" aria-live="polite">
                {([{label:"Proteínas", value:totals.protein, unit:"g"},{label:"Carboidratos",value:totals.carbohydrates,unit:"g"},{label:"Energia",value:totals.calories,unit:"kcal"}]).map(n => <div key={n.label} className="rounded-xl bg-[#0B1220] border border-[#00E5B4]/20 p-4"><div className="text-sm text-[#8B9BB4]">{n.label}</div><div className="text-3xl font-bold text-[#00E5B4]">{format(n.value)} <span className="text-sm">{n.unit}</span></div></div>)}
              </div>
              <p className="text-xs text-[#8B9BB4]">Estimativas de composição por 100 g: <a className="text-[#00E5B4] underline" href="https://nepa.unicamp.br/wp-content/uploads/sites/27/2023/10/taco_4_edicao_ampliada_e_revisada.pdf" target="_blank" rel="noreferrer">TACO, NEPA/UNICAMP, 4ª edição (2011)</a>. Considerar o preparo e os ingredientes adicionais. Não substitui avaliação de nutricionista.</p></details>
            </section>

            <button
              type="submit"
              disabled={saving}
              className="w-full md:w-auto bg-[#00E5B4] hover:bg-[#00C49A] disabled:opacity-50 disabled:cursor-not-allowed text-[#0B1220] font-display font-bold rounded-xl px-8 py-3 transition-all hover:shadow-[0_0_30px_rgba(0,229,180,0.25)]"
            >
              {saving
                ? "Salvando..."
                : editingId
                  ? "Salvar alterações"
                  : "Cadastrar cardápio"}
            </button>
          </form>
        </section>

        {/* LISTA DE CARDÁPIOS */}

        <section className="glass rounded-3xl p-6 md:p-8 border border-white/5">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-[#8B9BB4] mb-1">
                Banco de dados
              </div>

              <h2 className="font-display font-bold text-2xl text-white">
                Cardápios cadastrados
              </h2>
            </div>

            <button
              onClick={loadMeals}
              disabled={loadingMeals}
              className="text-xs font-mono text-[#8B9BB4] hover:text-[#00E5B4] transition-colors"
            >
              {loadingMeals ? "Atualizando..." : "↻ Atualizar"}
            </button>
          </div>

          {loadingMeals ? (
            <div className="text-center py-10 text-[#8B9BB4]">
              Carregando cardápios...
            </div>
          ) : meals.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-white/10 rounded-2xl">
              <div className="text-3xl mb-3">🍽️</div>

              <div className="font-display font-bold text-white">
                Nenhum cardápio cadastrado
              </div>

              <p className="text-sm text-[#8B9BB4] mt-1">
                Use o formulário acima para adicionar a primeira refeição.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {meals.map((meal) => (
                <div
                  key={meal.id}
                  className="bg-[#1A2744]/70 border border-white/5 rounded-2xl p-4 md:p-5"
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-[#243356] flex items-center justify-center text-3xl shrink-0">
                      {meal.icon || "🍽️"}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs font-mono text-[#00E5B4]">
                          {formatDate(meal.date)}
                        </span>

                        {meal.date ===
                          new Date().toISOString().split("T")[0] && (
                          <span className="text-[10px] font-mono uppercase bg-[#00E5B4]/10 text-[#00E5B4] px-2 py-0.5 rounded-full">
                            Hoje
                          </span>
                        )}
                      </div>

                      <h3 className="font-display font-bold text-lg text-white">
                        {meal.name}
                      </h3>

                      {meal.description && (
                        <p className="text-sm text-[#8B9BB4] mt-1">
                          {meal.description}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className="text-[10px] font-mono bg-[#243356] text-[#8B9BB4] px-2 py-1 rounded-full">
                          Proteína: {meal.protein}g
                        </span>

                        <span className="text-[10px] font-mono bg-[#243356] text-[#8B9BB4] px-2 py-1 rounded-full">
                          Carboidratos: {meal.carbohydrates}g
                        </span>

                        <span className="text-[10px] font-mono bg-[#243356] text-[#8B9BB4] px-2 py-1 rounded-full">
                          {meal.calories} kcal
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => editMeal(meal)}
                        className="px-4 py-2 rounded-xl bg-[#FFB830]/10 border border-[#FFB830]/20 text-[#FFB830] text-xs font-mono hover:bg-[#FFB830]/20 transition-colors"
                      >
                        Editar
                      </button>

                      <button
                        onClick={() => deleteMeal(meal.id)}
                        className="px-4 py-2 rounded-xl bg-[#FF6B6B]/10 border border-[#FF6B6B]/20 text-[#FF6B6B] text-xs font-mono hover:bg-[#FF6B6B]/20 transition-colors"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        </>}
        </div>
      </main>
    </div>
  )
}

