/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
import {apiFetch} from './environment'
import { FormEvent, useState } from "react"

type Props = {
  onLoginSuccess: (ra: string) => void
  onAdmin: () => void
  onKitchen: () => void
  onDeveloper: () => void
}

export default function Login({ onLoginSuccess, onAdmin, onKitchen, onDeveloper }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login")
  const [name, setName] = useState("")
  const [ra, setRa] = useState("")
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function generateTest() {
    setLoading(true); setError(""); setMessage("");
    try {
      const response = await apiFetch("/api/demo/student", {method:"POST"});
      const data = await response.json();
      if (!response.ok) throw Error(data.error || "Não foi possível gerar o acesso.");
      setMode("login"); setRa(data.ra); setPassword(data.password);
      setMessage(`Novo aluno fictício: RA ${data.ra} · senha ${data.password}. Guarde estes dados para testar o bloqueio de voto repetido.`);
    } catch(err) {setError(err instanceof Error ? err.message : "Falha de comunicação.");}
    finally {setLoading(false);}
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError("")
    setMessage("")

    if (!ra.trim() || !password.trim() || (mode === "register" && !name.trim())) {
      setError("Preencha todos os campos obrigatórios.")
      return
    }

    setLoading(true)
    try {
      const response = await apiFetch(mode === "login" ? "/api/login" : "/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ra: ra.trim(),
          name: name.trim(),
          password,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || "Não foi possível concluir a operação.")
      }

      if (mode === "register") {
        setMessage("Cadastro criado com sucesso. Você já pode acessar o sistema.")
      }

      onLoginSuccess(data.ra)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao conectar com a API.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F8F7] text-[#34423F] p-6 flex items-center justify-center font-body">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-[#DDE7E4] shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#E1F1EC] border border-[#B9DED4] flex items-center justify-center text-2xl">↺</div>
          <h1 className="text-3xl font-display font-black">RE<span className="text-[#4A9C8B]">alimenta</span></h1>
          <p className="text-[#71817D] text-sm">
            {mode === "login"
              ? "Área do estudante — entre com seu RA e senha para consultar o cardápio e votar."
              : "Crie um acesso de demonstração para participar da votação."}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 bg-[#EEF4F2] rounded-xl p-1">
          <button
            type="button"
            onClick={() => { setMode("login"); setError(""); setMessage("") }}
            className={`rounded-lg py-2 text-sm font-semibold ${mode === "login" ? "bg-white text-[#34423F] shadow-sm" : "text-[#71817D]"}`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => { setMode("register"); setError(""); setMessage("") }}
            className={`rounded-lg py-2 text-sm font-semibold ${mode === "register" ? "bg-white text-[#34423F] shadow-sm" : "text-[#71817D]"}`}
          >
            Criar acesso
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#71817D] mb-2">Nome</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome do estudante"
                className="w-full border border-[#DDE7E4] rounded-xl px-4 py-3 outline-none focus:border-[#63C7B2]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#71817D] mb-2">RA</label>
            <input
              value={ra}
              onChange={(e) => setRa(e.target.value)}
              placeholder="Ex.: 123456"
              autoComplete="username"
              className="w-full border border-[#DDE7E4] rounded-xl px-4 py-3 outline-none focus:border-[#63C7B2]"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#71817D] mb-2">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              className="w-full border border-[#DDE7E4] rounded-xl px-4 py-3 outline-none focus:border-[#63C7B2]"
            />
          </div>

          {error && <div className="rounded-xl bg-[#FFF1F1] border border-[#E8C7C7] px-4 py-3 text-sm text-[#A95E5E]">{error}</div>}
          {message && <div className="rounded-xl bg-[#E8F4F0] border border-[#B9DED4] px-4 py-3 text-sm text-[#4A8F81]">{message}</div>}

          <button
            disabled={loading}
            className="w-full bg-[#63C7B2] hover:bg-[#52B9A4] text-[#17332D] font-bold py-3.5 rounded-xl disabled:opacity-50"
          >
            {loading ? "Aguarde..." : mode === "login" ? "Entrar e votar" : "Cadastrar e entrar"}
          </button>
        </form>

        <div className="rounded-xl bg-[#F4F7F6] border border-[#DDE7E4] p-4 text-xs text-[#71817D] leading-relaxed">
          <strong>Aluno de demonstração:</strong> RA 123456 · senha 123456
          <button type="button" onClick={() => { setMode("login"); setRa("123456"); setPassword("123456"); setError(""); }} className="mt-3 w-full rounded-lg bg-[#D8EFE8] hover:bg-[#B9DED4] text-[#17332D] font-bold py-3 transition-colors">Preencher acesso de teste</button>
          <button type="button" disabled={loading} onClick={generateTest} className="mt-3 w-full rounded-lg bg-[#174B39] text-white font-bold py-3 disabled:opacity-50">{loading ? "Aguarde..." : "+ Gerar novo aluno fictício"}</button>
          <p className="mt-2 text-[#34423F]">Cada novo acesso representa outro estudante fictício. Entre, vote e saia para gerar outro. O mesmo RA só pode votar uma vez por dia. Os votos entram na contagem normal deste protótipo de demonstração, inclusive na cozinha. Não use com dados reais.</p>
        </div>

        <button type="button" onClick={onAdmin} className="w-full text-sm">← Voltar à escolha de perfil</button>
      </div>
    </div>
  )
}
