(async()=>{
// Photo: Zainxq, Octopus in a Tank, CC0. https://commons.wikimedia.org/wiki/File:Octopus_in_a_Tank.jpg (CSS crop & tint)
const host=document.createElement('div')
host.style='all:initial;position:fixed;bottom:10px;right:10px;z-index:2147483647'
document.documentElement.append(host)
const ui=host.attachShadow({mode:'closed'})
ui.innerHTML=`<style>:host{color-scheme:dark}
*{box-sizing:border-box}
[hidden]{display:none!important}
section,button{font:14px/1.45 system-ui,sans-serif;color:#f7f5fa}
section{width:min(354px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;overscroll-behavior:contain;background:#101014;border:1px solid #38363f;border-radius:17px;box-shadow:0 10px 36px #0004,0 2px 6px #0002;scrollbar-width:thin;scrollbar-color:#53505b transparent}
button{cursor:pointer;border:none;background:transparent;font-weight:550;min-height:40px;display:inline-flex;gap:8px;align-items:center;justify-content:center;border-radius:9px;padding:0 11px}
button:disabled{opacity:.48;cursor:default}
button:hover:not(:disabled),summary:hover{background:#ffffff0e}
button:focus-visible,summary:focus-visible,input:focus-visible{outline:2px solid #dbbcff;outline-offset:-2px}
button:active:not(:disabled){opacity:.78}
svg{display:block;flex:none}
#open{padding:0 15px 0 10px;min-height:44px;letter-spacing:-.4px;border-radius:14px;background:#131117;border:1px solid #544762;box-shadow:0 3px 10px #0003;font-size:16px;font-weight:700}
#open:hover{background:#261e32;border-color:#ac83da}
#open svg{width:26px;height:26px;fill:#c59aff}
header,header b,summary,label,.tools{display:flex;align-items:center}
header{position:sticky;top:0;z-index:2;background:#101014;justify-content:space-between;cursor:move;touch-action:none;user-select:none;padding:7px 8px 7px 17px;border-bottom:1px solid #ffffff12}
header b{font-size:19px;letter-spacing:-.7px;gap:8px}
header b svg{fill:#c59aff;width:27px}
#fold{color:#c4c0cd;width:40px}
.landing .sea{height:clamp(75px,17vh,124px);background:#101014 50% 30% / 119% auto;filter:hue-rotate(21deg) brightness(1.32) saturate(.68)}
h2{font-size:20px;letter-spacing:-.6px;line-height:1.3;margin:17px 18px 4px}
h2:empty,.tools:empty,aside:empty{display:none}
p{white-space:pre-line;overflow-wrap:anywhere;color:#bbb8c4;margin:6px 18px 14px;font-size:14px}
footer{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 12px}
footer button{flex:1 1 auto;background:#222127}
footer .main,footer .warn{flex:1 0 100%;min-height:45px;font-size:15px;letter-spacing:-.2px;background:#cdadff;color:#1e1032;font-weight:700}
footer .main:hover:not(:disabled){background:#ddc5ff}
footer .warn{background:#fcb6bc;color:#401120}
footer .warn:hover:not(:disabled){background:#ffced1}
.landing footer button:not(.main){background:transparent;color:#ddd9e3;flex:1}
.landing footer button:not(.main):hover{background:#222127}
.landing .main svg{margin-left:auto}
.landing .main{padding:0 16px}
details{border-top:1px solid #302e36}
summary{list-style:none;gap:9px;font-size:13px;color:#b0abb9;padding:0 18px;min-height:43px;cursor:pointer}
summary svg:last-child{margin-left:auto}
details[open] summary svg:last-child{transform:rotate(180deg)}
nav,.tools{display:flex;flex-wrap:wrap;justify-content:space-between;padding:0 9px}
nav button,.tools button{font-size:13px;color:#cfb2ff;padding:0 8px}
pre{font:12px/1.5 monospace;white-space:pre-wrap;overflow-wrap:anywhere;padding:12px;color:#e5e0ee;background:#060609;max-height:24vh;overflow:auto;margin:0}
aside{max-height:clamp(115px,34vh,310px);overflow:auto;scrollbar-width:thin;scrollbar-color:#53505b transparent}
label{cursor:pointer;gap:11px;min-height:46px;padding:7px 16px;border-top:1px solid #27262d;white-space:pre-line;overflow-wrap:anywhere}
label:hover{background:#ffffff07}
label:has(:checked){background:#251d34}
input{flex:none;width:18px;height:18px;margin:0;accent-color:#c39aff}
label span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
label small{margin-left:auto;color:#aaa5b4;font:12px monospace}
.picking p{margin-bottom:2px}
.picking footer{border-top:1px solid #322e3c;padding-top:12px}
.picking footer button:not(.main){background:transparent;min-height:36px;font-size:13px}
.picking footer .main{order:-1}
@media(max-height:520px){.landing .sea{height:66px}aside{max-height:25vh}h2{margin-top:10px}}
.picking aside{max-height:230px}
.picking label{height:46px}
.picking input{appearance:none;background:#101014;border:1.5px solid #827e8b;border-radius:5px;cursor:pointer;display:grid;place-content:center}
.picking input:checked{background:#cdaaff;border-color:#cdaaff}
.picking input:checked:after{content:'';width:8px;height:4px;border:solid #221334;border-width:0 0 2px 2px;transform:translateY(-1px) rotate(-45deg)}
@media(max-height:670px){.picking aside{max-height:138px}}
@media(max-height:520px){.picking aside{max-height:92px}}
@media(forced-colors:active){.picking input{appearance:auto}.picking input:checked:after{display:none}}
</style><button id="open" type="button" aria-label="Abrir Unecho" hidden><svg aria-hidden="true" width="29" height="29" viewBox="0 0 128 126" fill="#e2bdff" fill-rule="evenodd"><path d="M64 0 42 16 45 43 42 47 48 59 31 55 22 39 31 31 35 38 31 41 30 38 26 40 30 46 42 40 33 22 14 37 25 62 45 67 19 79 8 70 14 63 19 67 17 70 14 68 12 71 19 76 26 66 14 55 1 70 18 88 49 75 29 104 19 102 20 95 25 95 25 97 22 97 22 100 28 100 29 91 16 91 13 106 32 112 57 80 53 114 45 117 43 109 47 108 48 111 45 112 46 115 52 112 50 103 39 107 43 124 59 119 64 99ZM49 48 62 57 60 59 52 56Z"/><path transform="translate(128 0) scale(-1 1)" d="M64 0 42 16 45 43 42 47 48 59 31 55 22 39 31 31 35 38 31 41 30 38 26 40 30 46 42 40 33 22 14 37 25 62 45 67 19 79 8 70 14 63 19 67 17 70 14 68 12 71 19 76 26 66 14 55 1 70 18 88 49 75 29 104 19 102 20 95 25 95 25 97 22 97 22 100 28 100 29 91 16 91 13 106 32 112 57 80 53 114 45 117 43 109 47 108 48 111 45 112 46 115 52 112 50 103 39 107 43 124 59 119 64 99ZM49 48 62 57 60 59 52 56Z"/></svg>Unecho</button><section aria-label="Unecho"><header><b><svg aria-hidden="true" width="29" height="29" viewBox="0 0 128 126" fill="#e2bdff" fill-rule="evenodd"><path d="M64 0 42 16 45 43 42 47 48 59 31 55 22 39 31 31 35 38 31 41 30 38 26 40 30 46 42 40 33 22 14 37 25 62 45 67 19 79 8 70 14 63 19 67 17 70 14 68 12 71 19 76 26 66 14 55 1 70 18 88 49 75 29 104 19 102 20 95 25 95 25 97 22 97 22 100 28 100 29 91 16 91 13 106 32 112 57 80 53 114 45 117 43 109 47 108 48 111 45 112 46 115 52 112 50 103 39 107 43 124 59 119 64 99ZM49 48 62 57 60 59 52 56Z"/><path transform="translate(128 0) scale(-1 1)" d="M64 0 42 16 45 43 42 47 48 59 31 55 22 39 31 31 35 38 31 41 30 38 26 40 30 46 42 40 33 22 14 37 25 62 45 67 19 79 8 70 14 63 19 67 17 70 14 68 12 71 19 76 26 66 14 55 1 70 18 88 49 75 29 104 19 102 20 95 25 95 25 97 22 97 22 100 28 100 29 91 16 91 13 106 32 112 57 80 53 114 45 117 43 109 47 108 48 111 45 112 46 115 52 112 50 103 39 107 43 124 59 119 64 99ZM49 48 62 57 60 59 52 56Z"/></svg>Unecho</b><button id="fold" aria-label="Recolher" title="Recolher"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/></svg></button></header><div class="sea"></div><h2></h2><p aria-live="polite"></p><div class="tools"></div><aside></aside><footer></footer><details><summary><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v14H4zM8 9l3 3-3 3m5 0h3"/></svg>Diagnóstico<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></summary><nav></nav><pre hidden></pre></details></section>`
const el=t=>ui.querySelector(t), say=t=>el('p').textContent=t
const card=el('section'),pill=el('#open'),bar=el('header')
let moved=false,drag=null
function place(x,y){
 host.style.right='auto';host.style.bottom='auto'
 host.style.left=Math.max(4,Math.min(innerWidth-host.offsetWidth-6,x))+'px'
 host.style.top=Math.max(4,Math.min(innerHeight-host.offsetHeight-6,y))+'px'
}
function fit(){if(moved)place(host.offsetLeft,host.offsetTop)}
function fold(mini){
 moved=false;host.style.left='auto';host.style.top='auto';host.style.right='10px';host.style.bottom='10px'
 card.hidden=mini;pill.hidden=!mini
}
pill.onclick=()=>fold(false)
el('#fold').onclick=()=>fold(true)
bar.onpointerdown=e=>{
 if(e.target.closest('button')||e.button!==0)return
 drag=[e.clientX-host.offsetLeft,e.clientY-host.offsetTop]
 bar.setPointerCapture(e.pointerId)
}
bar.onpointermove=e=>{if(drag){moved=true;place(e.clientX-drag[0],e.clientY-drag[1])}}
bar.onlostpointercapture=bar.onpointercancel=bar.onpointerup=()=>{drag=null}
new ResizeObserver(fit).observe(host)
window.addEventListener('resize',fit)
fold(!location.pathname.startsWith('/@'))
const clear=()=>{card.classList.remove('landing','picking');card.scrollTop=0;el('h2').textContent='';el('.tools').replaceChildren();el('aside').replaceChildren();el('footer').replaceChildren()}
const logKey='reposts_diag32'
let lines=[],chain=Promise.resolve(),volatile=false,viewing=false
const menu=el('nav')
const logBox=el('pre')
const stamp=()=>new Date().toISOString()
function renderLog(){
 if(!viewing)return
 logBox.textContent=(volatile?'Sem gravação persistente nesta página.\n':'')+lines.slice(-50).join('\n')
 logBox.scrollTop=logBox.scrollHeight
}
let pending=null,loaded=false
function log(event,detail=''){
 const line=stamp()+' | '+event+(detail?' | '+detail:'')
 if(pending){pending.push(line);return chain}
 pending=[line]
 chain=chain.then(async()=>{
  if(!volatile&&!loaded){
   try{
    const data=await chrome.storage.local.get(logKey)
    const saved=data[logKey]
    lines=Array.isArray(saved)?saved.slice(-499):[];loaded=true
   }catch{volatile=true}
  }
  lines.push(...pending);pending=null
  lines=lines.slice(-500)
  if(!volatile)try{await chrome.storage.local.set({[logKey]:lines})}catch{volatile=true}
  renderLog()
 }).catch(()=>{volatile=true})
 return chain
}
function tool(name,fn){
 const b=document.createElement('button');b.textContent=name
 b.onclick=e=>{if(e.isTrusted)fn()}
 menu.append(b)
}
el('summary').setAttribute('title','Unecho 1.7');el('summary').lastElementChild.before(' · 1.7')
tool('Ver log',async()=>{
 viewing=!viewing
 logBox.hidden=!viewing;menu.firstElementChild.textContent=viewing?'Ocultar log':'Ver log'
 if(viewing){await chain;renderLog()}
})
tool('Baixar log',async()=>{
 await chain
 try{await chrome.saveLog('Reposts V1.7 | UTC | últimas 500 entradas\n'+lines.join('\n')+'\n');say('Log salvo em Downloads.')}catch{say('Não foi possível salvar o log.')}
})
tool('Limpar log',()=>{
 chain=chain.then(async()=>{
  try{await chrome.storage.local.remove(logKey);lines=[];volatile=false}
  catch{lines=[];volatile=true}
  renderLog()
 })
})
log('Unecho 1.7 aberto',/^\/@[^/]+\/video\//.test(location.pathname)?'vídeo':/^\/@/.test(location.pathname)?'perfil':'outra página')

let stage='abertura'
function fail(e){
 globalThis.repostsLite?.stop()
 clear()
 const line=String(e?.stack||'').match(/panel[.]js:(\d+)/)?.[1]
 const code=e?.code31||e?.name||'SEM_RESPOSTA'
 log('ERRO',stage+' '+String(code).replace(/[^a-zA-Z0-9_]/g,'').slice(0,40)+(line?' L'+line:''))
 say('Unecho 1.7 • '+stage+' • '+code+(line?' L'+line:'')+'\n'+(code==='VERSAO'?'Feche o app e abra novamente.':code==='FILA_ALTERADA'?'Outra aba atualizou a fila. Reabra o progresso.':'Interrompido. Confira o último vídeo antes de retomar.'))
 btn('Recarregar',()=>location.reload())
}
let direct=false
async function localQueue(m){
 const storage=chrome.storage.local
 if(m.op==='read'){
  const {job=null}=await storage.get('job')
  return {job,auto:false}
 }
 return navigator.locks.request('reposts-v33-local',async()=>{
  const old=(await storage.get('job')).job
  if((old?.rev||'')!==m.rev)throw Object.assign(new Error(),{code31:'FILA_ALTERADA'})
  if(!m.job){await storage.remove('job');return {job:null}}
  const next={...m.job,rev:crypto.randomUUID()}
  await storage.set({job:next})
  return {job:next}
 })
}
async function send(m){
 if(direct)return localQueue(m)
 if(m.op!=='read')return viaWorker(m)
 try{return await viaWorker(m)}catch(e){
  direct=true
  setTimeout(()=>{direct=false},30000)
  log('Modo local',e.code31==='VERSAO'?'sem resposta compatível':'conexão indisponível')
  el('header b').textContent='Unecho 1.7 · Local'
  return localQueue(m)
 }
}
async function viaWorker(m){
 let r
 for(let i=0;i<3;i++){
  try{const request=chrome.runtime.sendMessage({...m,protocol:31});r=await (m.op==='read'?Promise.race([request,wait(1800).then(()=>null)]):request)}
  catch(e){if(m.op==='save'||i===2)throw Object.assign(e,{code31:'CONEXAO'});log('Nova tentativa de conexão',String(i+2));await wait(500);continue}
  if(!r&&m.op==='read'&&i<2){log('Nova tentativa de conexão',String(i+2));await wait(500);continue}
  break
 }
 if(r?.error||r?.protocol!==31)throw Object.assign(new Error(),{code31:r?.error||'VERSAO'})
 return r
}
function btn(t,fn,style=''){
 const b=document.createElement('button');b.textContent=t;b.className=style
 b.onclick=e=>{if(e.isTrusted&&b.isConnected)Promise.resolve().then(fn).catch(fail)}
 const marks={'Ler republicados':'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>','Histórico':'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l4 2"/></svg>','Conta':'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0"/></svg>'}
 if(marks[t])b.insertAdjacentHTML(t==='Ler republicados'?'beforeend':'afterbegin',marks[t])
 el('footer').append(b);return b
}
const wait=n=>new Promise(r=>setTimeout(r,n))
const path=()=>location.pathname.replace(/\/$/,'')
const norm=t=>(t||'').trim().toLowerCase().replace(/\s+/g,' ')
const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).opacity!=='0'
const shown=e=>{const r=e.getBoundingClientRect();return visible(e)&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth}
const all=q=>[...document.querySelectorAll(q)].filter(shown)
const one=a=>a.length===1?a[0]:null
const profile=/^\/@[\w.]+$/
const vid=/^\/@[\w.]+\/video\/(\d+)$/
let _ownerCache={who:null,at:0}
function owner(){
 const now=Date.now()
 if(_ownerCache.who&&now-_ownerCache.at<2000)return _ownerCache.who
 const links=document.querySelectorAll('a[href*="/@"]:not([href*="/video/"])')
 const names=new Set()
 for(const a of links)if(typeof a.pathname==='string'&&a.origin===location.origin&&profile.test(a.pathname.replace(/\/$/,''))&&visible(a)&&(a.matches('[data-e2e="nav-profile"]')||a.closest('[data-e2e="nav-profile"]')||a.querySelector('[data-e2e="nav-profile"]')||/^(profile|perfil)$/.test(norm(a.innerText||a.getAttribute('aria-label')))))names.add(a.pathname.replace(/\/$/,''))
 let result=null
 if(!names.size&&profile.test(path())&&all('[data-e2e=edit-profile-entrance],button').some(e=>/^(edit profile|editar perfil)$/.test(norm(e.innerText))))result=path()
 else result=one([...names])
 _ownerCache={who:result,at:now}
 return result
}
function barrier(){
 if(all('iframe[src*="captcha"],[id*="captcha" i],[data-e2e*="captcha" i],[role=alertdialog],[aria-modal=true]').length)return 'Verificação ou janela modal aberta.'
 if(all('[role=dialog]').some(d=>/log in|entrar|verify|verifique|captcha|sign in|too many|limite/i.test(d.innerText)))return 'Confira login ou verificação.'
 return ''
}
let initial
try{initial=await send({op:'read'})}catch(e){return fail(e)}
let job=initial.job,rev=job?.rev||'',pause=false
async function save(go=false){
 const prev=stage;stage='salvar fila'
 try{
  const r=await send({op:'save',rev,job,go})
  log('Fila salva',job?job.phase+' • índice '+job.i+'/'+job.urls.length:'encerrada')
  rev=r.job?.rev||''
 }finally{stage=prev}
log(direct?'Armazenamento local OK':'Conexão OK',job?'fila encontrada':'sem fila')
function home(){
 clear();card.classList.add('landing');el('h2').textContent='Republicados';say('O Unecho abre a aba do seu perfil e lista os vídeos. Você escolhe o que remover.')
 btn('Ler republicados',()=>navigateReposts(),'main')
 btn('Histórico',past)
 btn('Conta',()=>{clear();el('h2').textContent='Conta no TikTok';say((owner()?.slice(1)||'Abra o perfil para identificar a conta.')+'\n\nUnecho 1.7\nFila e registros neste aparelho.');btn('Voltar',home)})
}
async function past(){
 clear()
 const h=(await chrome.storage.local.get('unechoHistory')).unechoHistory||[]
 el('h2').textContent='Histórico';say('Últimos lotes concluídos neste navegador.')
 for(const x of h){
  const row=document.createElement('label')
  row.textContent=new Date(x.at).toLocaleString('pt-BR')+'\n'+x.summary
  el('aside').append(row)
 }
 if(!h.length)say('Nenhum lote concluído no Unecho ainda.')
 btn('Voltar',()=>job?status():home())
 if(h.length&&!job)btn('Limpar histórico',()=>{clear();say('Apagar o resumo dos lotes? A fila e os logs serão mantidos.');btn('Cancelar',past);btn('Apagar',async()=>{await chrome.storage.local.remove('unechoHistory');home()},'warn')})

}
const repostName=/^(reposts?|republicados|republicações|republicações de vídeos|repostagens|republicaciones)$/
function repostTab(){
 const nodes=document.querySelectorAll('[data-e2e="repost-tab"],[data-e2e="reposts-tab"],[data-e2e="repost-text"],[role="tab"],[role="tablist"] button,main button,main [role="button"]')
 const hits=new Set()
 for(const n of nodes){
  if(!visible(n))continue
  const known=/^reposts?-tab$/.test(n.dataset.e2e||'')
  if(!known&&!repostName.test(norm(n.innerText||n.getAttribute('aria-label'))))continue
  const t=n.closest('[role=tab]')||n.closest('[data-e2e=repost-tab],[data-e2e=reposts-tab]')||n.closest('button')||n
  if(!known&&!t.closest('[role=tab],[role=tablist]')&&!/repost-text/.test(n.dataset.e2e||'')&&!/^reposts$|^republicados$|^republicações$/.test(norm(n.innerText)))continue
  hits.add(t)
 }
 return one([...hits])
}
function displayed(n){
 return !!n&&visible(n)&&!n.closest('[hidden],[aria-hidden=true]')
}
function gridFor(t){
 const id=t.getAttribute('aria-controls')
 const linked=id&&document.getElementById(id)
 if(linked)return displayed(linked)?linked:null
 const pick=sel=>[...document.querySelectorAll(sel)].filter(displayed)
 for(const sel of ['[data-e2e="repost-item-list"],[data-e2e="repost-list"],[data-e2e="user-repost-item-list"]','[role=tabpanel]','[data-e2e="user-post-item-list"]','main,[role=main]']){
  const list=pick(sel)
  if(list.length)return one(list)
 }
 return null
}
function underline(t){
 const r=t.getBoundingClientRect()
 if(!r.width||!r.height)return null
 const line=n=>{
  const s=getComputedStyle(n)
  return parseFloat(s.borderBottomWidth)>=1.5&&s.borderBottomStyle!=='none'&&s.borderBottomColor!=='rgba(0, 0, 0, 0)'
 }
 const siblings=[...t.parentElement.children].filter(n=>n!==t&&displayed(n))
 if(line(t)&&!siblings.some(line))return true
 for(const n of siblings){
  const b=n.getBoundingClientRect()
  if(b.height<1||b.height>5||b.width<r.width*.45||b.width>r.width*1.6||Math.abs(b.top-r.bottom)>7)continue
  if(getComputedStyle(n).backgroundColor==='rgba(0, 0, 0, 0)')continue
  if(Math.abs(b.left+b.width/2-r.left-r.width/2)<r.width*.25)return true
 }
 return null
}
function state(t){
 const a=t.getAttribute('aria-selected')??t.getAttribute('aria-pressed')
 if(a!==null)return a==='true'
 if(t.dataset.state==='inactive'||t.dataset.active==='false')return false
 if(t.dataset.state==='active'||t.dataset.state==='selected'||t.getAttribute('aria-current')==='page'||t.getAttribute('aria-current')==='true'||t.dataset.active==='true'||t.classList.contains('active'))return true
 const row=t.closest('[role=tablist]')||t.parentElement
 if([...row.querySelectorAll('[role=tab],[data-e2e$="-tab"]')].some(n=>n!==t&&!n.contains(t)&&!t.contains(n)&&displayed(n)&&(n.getAttribute('aria-selected')==='true'||n.dataset.state==='active'||n.dataset.active==='true')))return false
 const panel=gridFor(t)
 if(panel&&(t.getAttribute('aria-controls')===panel.id||/^(user-)?repost(-item)?-list$/.test(panel.dataset.e2e||'')))return true
 return underline(t)
}
const cards=g=>g?[...g.querySelectorAll('a[href]')].filter(a=>a.origin===location.origin&&vid.test(a.pathname.replace(/\/$/,''))&&visible(a)&&!a.closest('[hidden],[aria-hidden=true]')):[]
async function navigateReposts(expected){
 stage='abrir republicados'
 clear();let cancelled=false
 const stopWith=msg=>{home();say(msg);log('Navegação',msg)}
 btn('Cancelar',()=>{cancelled=true;home()})
 say('Localizando seu perfil…')
 let who
 for(let i=0;i<32&&!cancelled;i++){
  if(barrier())return stopWith('Confira o login ou o aviso do TikTok.')
  who=owner()
  if(who)break
  await wait(250)
 }
 if(cancelled)return
 if(!who||expected&&who!==expected)return stopWith('Não consegui confirmar sua conta. Abra seu perfil e tente novamente.')
 if(path()!==who){
  if(expected)return stopWith('O perfil mudou. Leitura cancelada.')
  say('Abrindo seu perfil…')
  if(!direct&&initial.canOpen){
   try{
    const reply=await viaWorker({op:'openReposts',who})
    if(cancelled)return
    if(reply.pending){location.assign(who);return}
   }catch(e){
    if(e.code31!=='VERSAO'&&e.code31!=='CONEXAO')throw e
   }
  }
  if(cancelled)return
  const nonce=crypto.randomUUID()
  const storage=chrome.storage.local
  if((await storage.get('job')).job)return stopWith('Outra aba iniciou uma fila. Recarregue o painel.')
  if(cancelled)return
  await storage.set({unechoReadOnce:{who,nonce,until:Date.now()+45000}})
  if(cancelled)return
  log('Abrindo perfil','leitura local • Unecho 1.7')
  location.assign(who+'#unecho-read-'+nonce)
  return
 }
 if(cancelled)return
 say('Abrindo a aba Republicados…')
 let clicked=false,previous=new Set(),since=0,found=false,last='',manual=null,lastState=''
 const ready=g=>displayed(g)&&!g.closest('[aria-busy=true]')&&!g.querySelector('[aria-busy=true]')
 for(let i=0;i<40&&!cancelled;i++){
  if(path()!==who||barrier()||owner()!==who)return stopWith('O perfil mudou ou apareceu um aviso. Leitura cancelada.')
  const t=repostTab()
  if(t){
   found=true
   const active=state(t),grid=gridFor(t),now=cards(grid)
   if(active!==true&&!clicked){
    previous=new Set(cards(document.querySelector('main,[role=main]')||grid).map(a=>a.pathname))
    clicked=true;t.click();await wait(250);continue
   }
   const changed=!clicked||!previous.size||now.length>0&&now.every(a=>!previous.has(a.pathname))
   const sig=now.length+'|'+now.slice(0,5).map(a=>a.pathname).join('|')
   const diagnostic='ativa='+String(active)+' • links='+now.length+' • troca='+changed+' • grade='+(grid?.dataset.e2e||grid?.tagName||'ausente')
   if(diagnostic!==lastState){log('Aba Republicados',diagnostic);lastState=diagnostic}
   if(ready(grid)&&active!==false&&now.length){
    if(!since||last!==sig){since=Date.now();last=sig}
    const stable=Date.now()-since
    if(active===true&&changed&&stable>=500)return scan(who)
    if(!manual&&stable>=1500){
     say('Confira se Reposts está sublinhada e se os vídeos terminaram de carregar. A leitura não remove nada.')
     manual=btn('Já estou em Reposts · ler grade',()=>{
      const tab=repostTab(),g=tab&&gridFor(tab)
      if(!tab||state(tab)===false||!ready(g)||!cards(g).length||path()!==who||owner()!==who||barrier()){
       cancelled=true;return stopWith('Confira a aba e o perfil antes de ler.')
      }
      cancelled=true;log('Grade confirmada manualmente')
      return scan(who,true)
     },'main')
    }
   }else since=0
  }else since=0
  await wait(250)
 }
 if(cancelled||manual)return
 stopWith(!found?'A aba Republicados não apareceu neste perfil. Nenhum vídeo foi lido.':lastState.includes('ativa=true')&&lastState.includes('links=0 ')?'A aba abriu, mas não encontrei vídeos. Confira se há republicados.':'Não consegui confirmar a troca da grade. Confira a aba e tente novamente.')
}
async function scan(who,manual=false){
 stage='ler aba';log('Início da leitura')
 let switched=false
 const watch=e=>{
  const tab=e.target.closest?.('[role=tab],[data-e2e$="-tab"],[role=tablist] button')
  if(tab&&tab!==repostTab())switched=true
 }
 document.addEventListener('click',watch,true)
 try{
 function validGrid(){
  if(switched||path()!==who||barrier()||owner()!==who)return null
  const tab=repostTab()
  if(!tab)return null
  const active=state(tab)
  if(active===false||(!manual&&active!==true))return null
  return gridFor(tab)
 }
 let stop=false,scroll,logged=0,root,lastFull=0,endAt=0,shownCount=-1
 const list=new Map(),dirty=new Set(),started=performance.now()
 const observer=new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='attributes')dirty.add(r.target)
   else for(const n of r.addedNodes)if(n.nodeType===1)dirty.add(n)
  }
 })
 clear();btn('Parar e revisar',()=>{stop=true})
 try{
 let scanIters=0
 const MAX_ITERS=400, MAX_VIDEOS=500
 for(;;){
  scanIters++
  if(scanIters>MAX_ITERS||list.size>=MAX_VIDEOS){log('Leitura','limite atingido • '+list.size+' vídeos');break}
  const grid=validGrid()
  if(!grid){log('Interrupção',barrier()||'aba ou perfil mudou');home();say('Leitura interrompida. Confira o perfil e a aba.');return}
  const before=list.size,now=performance.now()
  if(grid!==root){
   observer.disconnect();root=grid;dirty.clear();scroll=null;endAt=0;lastFull=0
   observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['href','hidden','aria-hidden']})
  }
  const candidates=new Set()
  if(!lastFull||stop||now-lastFull>=2000||(endAt&&now-endAt>=3950)){
   grid.querySelectorAll('a[href]').forEach(a=>candidates.add(a));lastFull=now
  }else{
   for(const n of dirty){
    if(!grid.contains(n))continue
    if(n.matches('a[href]'))candidates.add(n)
    if(n.childElementCount)n.querySelectorAll('a[href]').forEach(a=>candidates.add(a))
   }
  }
  dirty.clear()
  for(const a of candidates){
   if(typeof a.pathname!=='string'||a.origin!==location.origin)continue
   const p=a.pathname.replace(/\/$/,''),id=vid.exec(p)?.[1]
   if(!id||(list.has(id)&&scroll?.isConnected)||!displayed(a))continue
   if(list.size>=1000)break
   if(!list.has(id))list.set(id,p)
   if(!scroll?.isConnected){
    let x=a.parentElement
    while(x&&!(x.scrollHeight>x.clientHeight+5&&/auto|scroll/.test(getComputedStyle(x).overflowY)))x=x.parentElement
    scroll=x||document.scrollingElement||document.documentElement;scroll.scrollTop=0
   }
  }
  if(list.size-logged>=20||!logged&&list.size){logged=list.size;log('Lendo',String(logged))}
  if(shownCount!==list.size){shownCount=list.size;say(list.size+' vídeos únicos • lendo '+who.slice(1))}
  if(stop)break
  const old=scroll?.scrollTop
  if(scroll)scroll.scrollTop+=Math.max(150,scroll.clientHeight*.8)
  const moving=scroll&&Math.abs(scroll.scrollTop-old)>=2
  if(moving||list.size!==before)endAt=0
  else if(!endAt)endAt=now
  const loading=grid.closest('[aria-busy=true]')||grid.querySelector('[aria-busy=true],[role=progressbar]')
  if(endAt&&now-endAt>=4000&&(!loading||now-endAt>=14000))break
  await wait(moving?160:endAt?410:240)
 }
 }finally{observer.disconnect()}
 log('Tempo de leitura',Math.round(performance.now()-started)+' ms • '+list.size+' vídeos')
 log('Fim da leitura',list.size+(stop?' • manual':' • sem novos vídeos'))
 if(!list.size){home();say('Nenhum link detectado. Confira a aba.');return}
 review(who,[...list.values()])
 }finally{document.removeEventListener("click",watch,true)}
}
function review(who,urls){
 stage='seleção'
 let pos=0,selected=new Set()
 function draw(){
  clear()
  card.classList.add('picking')
  el('h2').textContent='Escolher vídeos'
  let reviewButton
  const update=()=>{
   say(who.slice(1)+' · '+urls.length+' encontrados'+(urls.length>40?' · Pág. '+(pos/40+1)+'/'+Math.ceil(urls.length/40):'')+'\nA leitura pode estar incompleta.')
   reviewButton.disabled=!selected.size
   reviewButton.textContent='Revisar seleção ('+selected.size+')'
  }
  for(const url of urls.slice(pos,pos+40)){
   const label=document.createElement('label'),box=document.createElement('input')
   box.type='checkbox';box.checked=selected.has(url)
   box.onchange=()=>{if(box.checked)selected.add(url);else selected.delete(url);update()}
   const author=document.createElement('span'),id=document.createElement('small')
   author.textContent=url.split('/')[1];id.textContent='…'+url.split('/').pop().slice(-8)
   label.title=url;label.append(box,author,id);el('aside').append(label)
  }
  el('aside').scrollTop=0
  btn('Selecionar todos',()=>{selected=new Set(urls);draw()})
  btn('Desmarcar',()=>{selected.clear();draw()})
  btn('Inverter',()=>{selected=new Set(urls.filter(u=>!selected.has(u)));draw()})
  el('.tools').append(...el('footer').children)
  if(pos)btn('Anterior',()=>{pos-=40;draw()})
  if(pos+40<urls.length)btn('Próxima',()=>{pos+=40;draw()})
  reviewButton=btn('Revisar',()=>{
   if(!selected.size)return say('Marque ao menos um vídeo.')
   clear();el('h2').textContent='Revisar seleção';say(who.slice(1)+' • Remover '+selected.size+(selected.size===1?' republicação':' republicações')+'?\n'+(urls.length-selected.size)+' ficam fora do lote. Teste com 1 primeiro. A fila fica salva neste navegador.')
   btn('Voltar',draw)
   btn('Confirmar remoção',async()=>{
    if(owner()!==who||path()!==who||barrier())return say('Confira o perfil e feche qualquer aviso.')
    log('Seleção confirmada',String(selected.size));clear();job={who,urls:urls.filter(u=>selected.has(u)),i:0,ok:0,doubt:0,phase:'ready'}
    await go()
   },'warn')
  },'main')
  btn('Sair',home);update()
 }
 draw()
}
const current=()=>job.urls[job.i]
const summary=()=>job.ok+' pela tela • '+(job.manual||0)+' manuais • '+(job.likely||0)+' prováveis • '+job.doubt+' sem confirmação • '+(job.urls.length-job.i)+(job.urls.length-job.i===1?' restante':' restantes')
async function go(){
 clear()
 if(!current()||owner()!==job.who||barrier()){await save();return status('Confira o perfil '+job.who.slice(1)+' e os avisos.')}
 job.phase='ready';await save(true);await log('Abrindo item',String(job.i+1));location.assign(current())
}
async function archiveBatch(){
 const h=(await chrome.storage.local.get('unechoHistory')).unechoHistory||[]
 if(!h.some(x=>x.id===rev))await chrome.storage.local.set({unechoHistory:[{id:rev,at:Date.now(),summary:summary()},...h].slice(0,100)})
}
function status(msg){
 if(!current()&&job.i===job.urls.length)archiveBatch().catch(()=>log('Falha ao gravar histórico'))
 globalThis.repostsLite?.stop()
 document.removeEventListener('play',quiet,true)
 log('Estado', (msg?.startsWith('Confira o perfil')?'Conferir perfil':msg||'fila salva')+' • '+summary())
 clear()
 const uncertain=job.phase==='sent'
 say((msg||'Fila salva')+'\n'+job.who.slice(1)+' • '+summary()+(uncertain?'\nÚltimo clique incerto. Confira o vídeo. Não será repetido.':''))
 if(current()){
  if(uncertain){
   btn('Já removi • continuar',async()=>{
    if(owner()!==job.who||barrier())return status('Abra seu perfil e confira a conta.')
    clear()
    say('Você confirmou que a republicação do item '+(job.i+1)+' já saiu? Ele não receberá outro clique. Restam '+(job.urls.length-job.i-1)+' depois dele.')
    btn('Voltar',()=>status())
    btn('Confirmar e seguir',async()=>{
     if(owner()!==job.who||barrier())return status('Confira o perfil e os avisos.')
     clear();job.manual=(job.manual||0)+1;job.i++;job.phase='ready'
     await save();await log('Confirmado manualmente',String(job.i))
     if(!current())return status('Lote finalizado.')
     await go()
    },'main')
   },'main')
   if(path()!==current())btn('Ver vídeo',()=>location.assign(current()))
   else btn('Testar só este vídeo',async()=>{
    if(!marker()||owner()!==job.who||barrier())return status('Confira o selo You reposted e a conta. Sem clique.')
    clear();pause=false;await run(true)
   },'main')
   btn('Deixar em dúvida',async()=>{clear();job.i++;job.doubt++;job.phase='ready';await save();status('Item separado.')})
  }else if(current()===path()){
   btn('Continuar neste vídeo',async()=>{pause=false;await run()},'main')
  }else btn('Retomar lote',go,'main')
 }
 if(!current())btn('Histórico',()=>past().catch(fail))
 btn('Encerrar lote',()=>{
  clear();say('Apagar o progresso local? Isso não desfaz as remoções.')
  btn('Voltar',()=>status())
  btn('Apagar progresso',async()=>{const who=job.who;clear();job=null;await save();location.assign(who)},'warn')
 })
}
const remove=/^(remove (your )?repost|undo repost|remover (a |sua )?republicação|desfazer republicação|remover republicado)$/
const add=/^(repost|republicar)$/
const badge=/^(you reposted|você republicou|republicado por você)$/
const controls='button,[role=button],[role=menuitem],[data-e2e=share-repost],[data-e2e=video-share-repost]'
function marker(){
 return one([...document.querySelectorAll('span,div,p,strong,button')].filter(e=>e.childElementCount<4&&e.textContent.length<80&&badge.test(norm(e.textContent))&&![...e.children].some(c=>badge.test(norm(c.textContent)))&&shown(e)))
}
function labels(b){return [b.title,b.getAttribute('aria-label'),b.innerText,...[...b.querySelectorAll('[aria-label],title')].map(e=>e.getAttribute('aria-label')||e.textContent)].map(norm)}
function named(rx){
 return [...new Set(all(controls).filter(b=>{
  if(b.matches(':disabled,[aria-disabled=true]')||b.closest('aside,[role=complementary]'))return false
  const text=labels(b)
  return text.some(t=>rx.test(t))&&!text.some(t=>(rx===remove?add:remove).test(t))
 }).map(b=>b.closest('button,[role=menuitem]')||b))]
}
function near(m){
 if(!m)return null
 const a=m.getBoundingClientRect()
 return one(all(controls+',svg').filter(e=>{
  const r=e.getBoundingClientRect()
  return r.left>=a.right-3&&r.left-a.right<42&&r.width<=66&&Math.abs(r.top+r.height/2-a.top-a.height/2)<17&&!e.matches(':disabled,[aria-disabled=true]')
 }).map(e=>e.closest(controls)||e).filter((e,i,l)=>l.indexOf(e)===i))
}
function hover(e){
 if(!e)return
 const r=e.getBoundingClientRect()
 for(const type of ['pointerover','mouseover','mouseenter','mousemove']){
  const EventClass=type==='pointerover'?PointerEvent:MouseEvent
  e.dispatchEvent(new EventClass(type,{view:window,bubbles:type!=='mouseenter',clientX:r.x+r.width/2,clientY:r.y+r.height/2}))
 }
}
function tip(rx,b){
 if(!b)return false
 const r=b.getBoundingClientRect()
 return [...document.querySelectorAll('[role=tooltip],[class*=tooltip i],span,div')].some(e=>{
  if(e.childElementCount>2||e.textContent.length>=80||!rx.test(norm(e.textContent))||!shown(e))return false
  const t=e.getBoundingClientRect()
  return Math.abs(t.x+t.width/2-r.x-r.width/2)<46&&Math.abs(t.y+t.height/2-r.y-r.height/2)<70
 })
}
function target(m){
 if(!m)return null
 const choices=named(remove)
 if(choices.length)return one(choices)
 const b=near(m)
 return b&&tip(remove,b)&&!labels(b).some(t=>add.test(t))?b:null
}
function removalNotice(){
 const matches=/^(repost removed|repost successfully removed|republicação removida|republicação removida com sucesso)[.!]?$/i
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
 for(let n=walker.nextNode();n;n=walker.nextNode()){
  if(n.length>55||!matches.test(norm(n.nodeValue)))continue
  const e=n.parentElement
  if(e&&!e.closest('a,button,[contenteditable],[data-e2e*=comment],[data-e2e*=desc]')&&matches.test(norm(e.textContent))&&shown(e))return true
 }
 return false
}
function quiet(e){if(job&&current()===path()&&e.target.tagName==='VIDEO'){e.target.muted=true;e.target.pause()}}
async function run(single=false){
 globalThis.repostsLite?.begin()
 const nav=performance.getEntriesByType('navigation')[0]
 if(nav)log('Navegação', 'primeiro byte '+Math.round(nav.responseStart)+' ms • DOM '+Math.round(nav.domContentLoadedEventEnd)+' ms • início da verificação '+Math.round(performance.now())+' ms')
 stage='verificar vídeo';log('Verificando vídeo',String(job.i+1))
 clear();say(summary()+'\nConferindo vídeo e perfil…')
 btn('Pausar',()=>{log('Pausa solicitada');pause=true;say('Pausa solicitada')})
 document.addEventListener('play',quiet,true)
 let playAdded=true
 try{
 for(const v of document.querySelectorAll('video'))quiet({target:v})
 const begun=performance.now()
 let last,why='Aguardando página',hovered
 for(let i=0;i<35;i++){
  await wait(last?80:i===0?30:i<2?100:200)
  if(pause||path()!==current())return status('Pausado ou página alterada.')
  const reason=barrier()
  if(reason)return status(reason)
  const who=owner()
  if(who!==job.who){if(who)return status('A conta mudou.');why='Não identifiquei o perfil do menu lateral.';continue}
  const m=marker(),b=target(m)
  if(!b){
   last=null
   why=!m?'Não identifiquei o selo You reposted.':'Selo encontrado. Passe o cursor no ícone do lado para mostrar Remove repost.'
   if(i===4||i===16)log('Busca do botão',m?'selo visível':'sem selo')
   if(i>3)say(why)
   const icon=near(m)
   if(icon&&icon!==hovered){hovered=icon;hover(icon)}
   if(i===16&&m&&!named(remove).length)hover(one(all('[data-e2e=share-icon],[data-e2e=browse-share-icon]')))
   continue
  }
  if(last!==b){last=b;continue}
  const previous=named(add)
  const svg=b instanceof SVGElement
  if(!svg&&typeof b.click!=='function')return status('Controle incompatível. Sem clique.')
  const prior=job.phase
  log('Botão identificado',svg?'SVG':'HTML');job.phase='sent';await save()
  if(pause||path()!==current()||owner()!==job.who||barrier()||target(marker())!==b){
   job.phase=prior;await save();return status('Página mudou antes do clique.')
  }
  const active=all('video').sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0]
  const source=active?.currentSrc
  const hadBadge=m.isConnected&&shown(m)
  const priorNotice=removalNotice()
  const clickedAt=performance.now()
  stage='clique'
  if(svg){
   const box=b.getBoundingClientRect()
   b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,composed:true,view:window,button:0,detail:1,clientX:box.left+box.width/2,clientY:box.top+box.height/2}))
  }else b.click()
  stage='confirmar mudança'
  log('Clique enviado','busca e gravação '+Math.round(clickedAt-begun)+' ms')
  say('Conferindo o resultado…')
  let stable=0,gone=0,notice=false
  for(let j=0;j<22;j++){
   await wait(j===0?100:j<3?180:500)
   if(path()!==current()||barrier()||owner()!==job.who)break
   if(j<6&&!notice&&!priorNotice&&removalNotice()){
    notice=true;log('Aviso de remoção do TikTok')
   }
   if(j===6&&b.isConnected)hover(b)
   const after=named(add)
   const changed=(after.length===1&&!previous.includes(after[0]))||(b.isConnected&&shown(b)&&tip(add,b))
   const clearState=!marker()&&!named(remove).length&&!all('[role=tooltip]').some(e=>remove.test(norm(e.textContent)))
   stable=changed&&clearState?stable+1:0
   const sameVideo=active?.isConnected&&shown(active)&&active.currentSrc===source&&!active.error
   const disappeared=hadBadge&&!m.isConnected&&!b.isConnected&&clearState&&sameVideo
   gone=disappeared?gone+1:0
   if(j===5)log('Verificação', 'selo removido '+(!m.isConnected)+' • ícone removido '+(!b.isConnected)+' • vídeo estável '+!!sameVideo)
   const notified=notice&&gone>=3
   if(stable>=3||gone>=9||notified){
    const confirmed=stable>=3||notified
    const stats=globalThis.repostsLite?.stats
    if(stats)log('Página','tarefas longas '+stats.long+' • '+stats.ms+' ms • pausas de mídia '+stats.paused)
    if(confirmed){log('Mudança observada na tela');job.ok++}
    else{log('Provável','selo e ícone sumiram no mesmo vídeo');job.likely=(job.likely||0)+1}
    say('Verificando se a mudança foi mantida…')
    await wait(1000)
    if(path()!==current()||owner()!==job.who||barrier()||marker()||named(remove).length){
     if(confirmed)job.ok--;else job.likely--
     return status('A tela mudou. Confira o vídeo.')
    }
    log('Tempo do vídeo','até conferência '+Math.round(performance.now()-clickedAt)+' ms • desde o início da página '+Math.round(performance.now())+' ms')
    job.i++;job.phase='ready'
    if(current()&&!single&&!pause)return go()
    await save()
    return status(current()?'Pausado.':'Lote finalizado.')
   }
  }
  return status('Sem confirmação pela tela.')
 }
 status(why+' Nenhum clique.')
 }finally{if(playAdded)document.removeEventListener('play',quiet,true)}
}
async function requestedProfile(){
 const prefix='#unecho-read-'
 if(!location.hash.startsWith(prefix))return initial.openWho
 const nonce=location.hash.slice(prefix.length)
 const storage=chrome.storage.local
 const intent=(await storage.get('unechoReadOnce')).unechoReadOnce
 if(!intent||intent.nonce!==nonce)return null
 await storage.remove('unechoReadOnce')
 try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
 if(intent.until<Date.now()||intent.who!==path()||!profile.test(path()))return null
 return intent.who
}
const requested=!job&&await requestedProfile()
if(requested){fold(false);await navigateReposts(requested).catch(fail)}
else if(!job)home()
else if(initial.auto&&job.phase==='ready'&&current()===path())await run().catch(fail)
else status(direct?'Modo local. Confirme cada vídeo.':'Progresso salvo.')
})().catch(e=>console.error('Reposts Unecho 1.7',e.name))
