const $=id=>document.getElementById(id), ids=[...new Set(pages.map(p=>p[1]))],last=pages.length-1
const images={},loads=new Map(),cache=new Map()
function script(name){
 if(!loads.has(name))loads.set(name,new Promise((ok,fail)=>{
  const s=document.createElement('script')
  s.src=name+'.js'
  s.onload=()=>{s.remove();ok()}
  s.onerror=()=>{s.remove();loads.delete(name);fail()}
  document.head.append(s)
 }))
 return loads.get(name)
}
async function photo(k){
 if(!images[k])await script('cg'+String(Math.floor(ids.indexOf(k)/3)).padStart(2,'0'))
 if(!cache.has(k)){
  const im=new Image()
  im.src=images[k]
  cache.set(k,im)
  if(cache.size>6)cache.delete(cache.keys().next().value)
 }
 const im=cache.get(k)
 if(im.decode)await im.decode()
 return im.src
}
let shown='',viewStamp=0,delay
let page=0,pic=0,timer,playing=false,stamp=0,hold=[]
try{page=Math.min(last,Math.max(0,Number(localStorage.znrw)||0))}catch{}
function label(){$('start').textContent=page?'继续阅读':'开始阅读'}
label()
$('start').onclick=()=>go(page)
$('seek').max=last
$('seek').oninput=e=>go(+e.target.value)
function schedule(){
 clearTimeout(timer)
 if(page===last)playing=false
 $('auto').textContent=playing?'暂停':'自动'
 if(playing)timer=setTimeout(()=>go(page+1),1800+pages[page][2].length*175)
}
function stop(){playing=false;schedule()}
function backHome(){stop();$('home').hidden=false;$('read').hidden=true;label()}
function go(n){
 if(n>last){backHome();return}
 page=Math.max(0,n)
 let [ch,k,t]=pages[page],v=++stamp
 $('read').hidden=false;$('home').hidden=true;$('read').classList.remove('clean')
 $('chapter').textContent=chap[ch][0].replace(' ','　·　')
 $('words').textContent=t
 $('count').textContent=(page+1)+' / '+pages.length
 $('seek').value=page;$('prev').disabled=!page
 $('next').textContent=page===last?'全书完 ›':'下一页 ›'
 try{localStorage.znrw=page}catch{}
 clearTimeout(delay)
 if(shown!==k)photo(k).then(src=>{
   if(v!==stamp)return
   $('art').src=src
   if(!matchMedia('(pointer:coarse)').matches)$('fog').src=src
   shown=k
 }).catch(()=>{if(v===stamp){shown='';$('art').src='cover.webp'}})
 delay=setTimeout(()=>{
   let bag=new Set()
   for(let i=page+1;i<=last&&bag.size<2;i++)if(pages[i][1]!==k)bag.add(pages[i][1])
   bag.forEach(a=>photo(a).catch(()=>{}))
 },180)
 schedule()
}
$('auto').onclick=()=>{playing=!playing;schedule()}
$('next').onclick=()=>go(page+1)
$('prev').onclick=()=>go(page-1)
function clean(){stop();$('read').classList.toggle('clean')}
$('read').onclick=e=>{if(!e.target.closest('header,footer'))$('read').classList.contains('clean')?clean():go(page+1)}
function menu(g,restore=false){
 stop()
 $('heading').textContent=g?'画面回廊 · '+ids.length:'章节目录'
 let list=$('list');list.replaceChildren();list.className=g?'gallery':''
 ;(g?ids:chap).forEach((a,i)=>{
 let b=document.createElement('button')
 if(g){b.innerHTML='<img width="506" style="aspect-ratio:1.5" loading="lazy" src="'+(typeof thumbs==='undefined'?'':thumbs[i])+'" alt="画面 '+(i+1)+'">';b.onclick=()=>show(i)}
 else{b.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b>'+a[0].split(' ')[1]+(i===pages[page][0]?'　◇':'');b.onclick=()=>{$('panel').close();go(a[1])}}
 list.append(b)
 })
 if(g&&typeof thumbs==='undefined')script('thumbs').then(()=>{
    list.querySelectorAll('img').forEach((im,i)=>im.src=thumbs[i])
 }).catch(()=>{list.querySelectorAll('img').forEach((im,i)=>{if(i<9)photo(ids[i]).then(src=>im.src=src)})})
 $('panel').showModal();list.scrollTop=0
 if(restore||!g)list.children[restore?pic:pages[page][0]].scrollIntoView({block:'nearest'})
}
function show(i){pic=(i+ids.length)%ids.length;$('panel').close();$('view').hidden=false;const v=++viewStamp;if(typeof thumbs!=='undefined')$('full').src=thumbs[pic];photo(ids[pic]).then(src=>{if(v===viewStamp)$('full').src=src}).catch(()=>{});$('num').textContent=(pic+1)+' / '+ids.length}
function exitView(){$('view').hidden=true;menu(true,true)}
function jump(){$('view').hidden=true;go(pages.findIndex(p=>p[1]===ids[pic]))}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
document.onkeydown=e=>{
 if($('panel').open)return
 let d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 if(!$('view').hidden){if(d)show(pic+d);if(e.key==='Escape')exitView();return}
 if($('read').hidden)return
 if(e.key==='Escape')return $('read').classList.contains('clean')?clean():backHome()
 if(d||e.code==='Space'&&e.target===document.body){e.preventDefault();go(page+(d||1))}
}

function warm(){photo(pages[page][1]).catch(()=>{})}
if(document.readyState==='complete')warm()
else window.addEventListener('load',warm,{once:true})
