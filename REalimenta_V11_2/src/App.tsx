import {useEffect,useState} from "react"
import Developer from "./Developer"
import Kitchen, {type Preview} from "./Kitchen"
import Admin from "./Admin"
import Dashboard from "./Dashboard"
import Login from "./Login"
export default function App(){
 const [view,setView]=useState("home"),[ra,setRa]=useState("");
 const back=()=>{setRa("");setView("home")};
 if(view==="admin")return <Admin onBack={back}/>;
 if(view==="developer")return <Developer onBack={back}/>;
 if(view==="kitchen")return <KitchenAccess back={back}/>;
 if(view==="student")return ra?<><button className="fixed right-4 top-20 z-[70] bg-white rounded-xl p-3 shadow" onClick={back}>Sair / trocar perfil</button><Dashboard raUser={ra}/></>:<Login onLoginSuccess={setRa} onAdmin={back} onKitchen={back} onDeveloper={back}/>;
 return <main className="min-h-screen bg-[#101827] text-white p-8 flex items-center justify-center"><section className="max-w-3xl w-full space-y-6"><h1 className="text-4xl font-black text-[#00E5B4]">🌱 REalimenta</h1><p className="text-xl">Como você deseja acessar?</p><div className="grid sm:grid-cols-2 gap-4">{[["student","🎓 Estudante","Consultar e confirmar P, M ou G"],["kitchen","🍲 Cozinha","Informar cardápio e consultar produção"],["admin","🛡️ Administrador","Conferir e liberar cardápios"],["developer","🧪 Desenvolvedor","Testes com dados fictícios"]].map(([id,title,desc])=><button key={id} onClick={()=>setView(id)} className="bg-[#1B293F] border border-[#00E5B4]/40 rounded-2xl p-6 text-left"><strong className="block text-2xl">{title}</strong><span>{desc}</span></button>)}</div></section></main>
}
function KitchenAccess({back}:{back:()=>void}){const [user,U]=useState("");const [pass,P]=useState("");const [ok,O]=useState(false);const [msg,M]=useState("");if(ok)return <KitchenModes back={back} credentials={{username:user,password:pass}}/>;return <main className="min-h-screen bg-[#F0F7F3] p-8"><form className="max-w-md mx-auto space-y-4" onSubmit={async e=>{e.preventDefault();try{const r=await fetch('/api/cozinha/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:user,password:pass})});if(!r.ok)throw Error('Usuário ou senha inválidos.');O(true)}catch(e){M(String(e))}}}><h1 className="text-3xl font-bold">Área da cozinha</h1><label>Usuário<input className="block w-full bg-white border rounded-xl p-4" value={user} onChange={e=>U(e.target.value)}/></label><label>Senha<input className="block w-full bg-white border rounded-xl p-4" type="password" value={pass} onChange={e=>P(e.target.value)}/></label><button className="block w-full bg-[#174B39] text-white rounded-xl p-4">Entrar</button><button type="button" onClick={()=>{U('cozinha');P('cozinha123')}}>Preencher acesso de teste</button><p role="alert">{msg}</p><button type="button" onClick={back}>← Voltar</button></form></main>}

function KitchenModes({back,credentials}:{back:()=>void;credentials:{username:string;password:string}}){
 const [preview,setPreview]=useState<(Preview&{publishedAt:string})|null>(null),[testing,setTesting]=useState(false),[error,setError]=useState('');
 useEffect(()=>{let active=true;async function load(){try{const r=await fetch('/api/cozinha/simulacao',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(credentials)});if(!r.ok)throw Error();const d=await r.json();if(active){setPreview(d.preview);setError('');if(!d.preview)setTesting(false)}}catch{if(active){setError('Não foi possível consultar a simulação.');setTesting(false);setPreview(null)}}}void load();const timer=setInterval(()=>void load(),5000);return()=>{active=false;clearInterval(timer)}},[credentials.username,credentials.password]);
 if(testing&&preview)return <Kitchen key={preview.publishedAt} preview={preview} onBack={()=>setTesting(false)}/>;
 return <><div className="bg-[#f4eaff] text-[#342052] p-4 text-center space-y-2"><strong>Ambiente operacional — dados reais</strong>{preview&&<div><p>🧪 O desenvolvedor enviou uma simulação de {preview.counts.small+preview.counts.medium+preview.counts.large+preview.counts.no} estudantes.</p><button className="bg-[#4c287a] text-white rounded-xl p-3 font-bold" onClick={()=>setTesting(true)}>Ver simulação da cozinha (dados fictícios)</button></div>}{error&&<p role="status">{error}</p>}</div><Kitchen onBack={back}/></>;
}
