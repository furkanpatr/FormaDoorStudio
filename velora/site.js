const models=[
 [0,'Arven','Doğal ceviz','arven.webp'],
 [1,'Sedir','Antrasit','sedir.webp'],
 [2,'Nova','Açık meşe','nova.webp'],
 [11,'Dora','Rustik çam','dora.webp']
]
const el=id=>document.getElementById(id)
let active=0
const studio=el('studio')
function choose(i){
 active=(i+models.length)%models.length
 const [,name,finish,src]=models[active]
 el('heroName').textContent=name;el('heroFinish').textContent=finish
 el('heroImage').src=src;el('heroImage').alt=name+' · '+finish+' çelik kapı'
 el('count').textContent='0'+(active+1)+' / 04'
}
el('prev').onclick=()=>choose(active-1)
el('next').onclick=()=>choose(active+1)
const boot=el('veloraBoot'),retry=boot.querySelector('button'),statusLine=boot.querySelector('span')
let pending,timeoutId
function finishLoad(frame,failed){
 if(frame!==pending||!studio.open)return
 clearTimeout(timeoutId)
 if(failed){
  boot.className='failed'
  statusLine.textContent='Showroom açılamadı. Bağlantınızı kontrol edin.'
  retry.hidden=false
  return
 }
 pending=null
 frame.inert=false
 frame.removeAttribute('aria-hidden')
 retry.hidden=true
 boot.className='ready'
 setTimeout(()=>{if(boot.classList.contains('ready'))boot.hidden=true},350)
}
window.addEventListener('message',e=>{
 if(!pending||e.source!==pending.contentWindow||e.origin!==new URL(pending.src).origin)return
 if(e.data==='velora:ready'||e.data==='velora:error')finishLoad(pending,e.data==='velora:error')
})
function openStudio(i){
 clearTimeout(timeoutId)
 el('mount').querySelector('iframe')?.remove()
 boot.hidden=false;boot.className=''
 statusLine.textContent='Showroom hazırlanıyor…'
 retry.hidden=true;retry.onclick=()=>openStudio(i)
 const url=new URL('../s/velora/index.html',location.href)
 url.searchParams.set('v','boot1')
 url.searchParams.set('model','studio-v1-'+models[i][0])
 const frame=document.createElement('iframe')
 pending=frame;frame.inert=true;frame.setAttribute('aria-hidden','true')
 frame.onerror=()=>finishLoad(frame,true)
 frame.title='Velora · '+models[i][1]+' tasarım stüdyosu'
 frame.allow='camera; fullscreen; clipboard-write'
 frame.allowFullscreen=true
 frame.src=url.href
 el('external').href=url.href
 el('mount').append(frame)
 if(!studio.open)studio.showModal()
 timeoutId=setTimeout(()=>finishLoad(frame,true),60000)
 document.documentElement.classList.add('immersive')
}
studio.onclose=()=>{
 pending=null;clearTimeout(timeoutId)
 el('mount').querySelector('iframe')?.remove()
 document.documentElement.classList.remove('immersive')
}
el('back').onclick=()=>studio.close()
document.querySelectorAll('[data-studio]').forEach(button=>button.onclick=()=>openStudio(active))
models.forEach(([,name,finish,src],i)=>{
 const card=document.createElement('button')
 card.setAttribute('aria-label',name+' modelini 3D tasarla')
 card.innerHTML='<div><img loading="lazy" src="'+src+'" alt=""></div><strong>'+name+'</strong><svg><use href="#diagonal"/></svg><span>'+finish+'</span>'
 card.onclick=()=>openStudio(i)
 el('cards').append(card)
})
const menu=el('menu')
function showMenu(show){menu.setAttribute('aria-expanded',String(show));el('links').classList.toggle('visible',show)}
menu.onclick=()=>showMenu(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!menu.contains(e.target))showMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')showMenu(false)})
