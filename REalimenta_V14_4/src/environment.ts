export const demonstration=new URLSearchParams(window.location.search).get('demo')==='1';
export function apiFetch(url:string,init?:RequestInit){return fetch(demonstration&&url.startsWith('/api/')?'/demo-api/'+url.slice(5):url,init)}
export function demoFetch(url:string,init?:RequestInit){return fetch('/demo-api/'+url.slice(5),init)}
export function switchMode(demo:boolean,profile=''){window.location.href=window.location.pathname+(demo?'?demo=1'+(profile?'&perfil='+profile:''):profile?'?perfil='+profile:'')}
