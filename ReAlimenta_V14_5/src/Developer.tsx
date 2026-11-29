/*! ReAlimenta — identificação de contribuição intelectual
 * Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica:
 * Profa. Me. Mônica de Souza Oliveira do Nascimento — 2026.
 * Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
 * Aviso não substitui licenças ou créditos preexistentes.
 */
import {apiFetch} from './environment'
import {useState} from 'react'
import Lab from './Lab'
export default function Developer({onBack}:{onBack:()=>void}){const [user,setUser]=useState(''),[pass,setPass]=useState(''),[ok,setOk]=useState(false),[msg,setMsg]=useState('');async function login(){try{const r=await apiFetch('/api/dev/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:user,password:pass})});if(!r.ok)throw Error('Acesso indisponível ou credenciais inválidas.');setOk(true);setMsg('')}catch(e){setMsg(String(e))}}return <main className="min-h-screen bg-[#19152D] text-white p-5"><div className="max-w-5xl mx-auto space-y-5"><header className="flex justify-between items-center"><h1 className="text-3xl font-bold text-[#C4B5FD]">ReAlimenta DEV</h1><button onClick={onBack} className="border rounded-xl p-3">Voltar / sair</button></header><p className="bg-[#382B4D] p-4 rounded-xl">AMBIENTE DE SIMULAÇÃO • Dados fictícios. Não altera votos ou cardápios operacionais.</p>{ok?<Lab credentials={{username:user,password:pass}}/>:<form className="max-w-md space-y-3" onSubmit={e=>{e.preventDefault();void login()}}><label className="block">Usuário<input className="block w-full bg-[#29243D] p-3 rounded-xl" value={user} onChange={e=>setUser(e.target.value)}/></label><label className="block">Senha<input type="password" className="block w-full bg-[#29243D] p-3 rounded-xl" value={pass} onChange={e=>setPass(e.target.value)}/></label><button className="bg-[#C4B5FD] text-black p-3 rounded-xl font-bold">Entrar no laboratório</button><p role="alert">{msg}</p></form>}</div></main>}
