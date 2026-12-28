const order=["01","11","12","111","13","152","28","151","02","112","15","16","17","18","19","121","125","14","03","116","21","22","161","162","117","23","27","24","154","04","119","163","29","164","122","25","142","123","26","141","124","115","05","153","08","06","155","126","31","156","09","32","33","34","35","127","118","36","37","128","38","39","98","169","165","41","42","43","44","113","157","114","45","46","131","132","158","07","48","47","133","143","134","49","51","52","53","54","129","55","56","57","58","59","61","62","64","144","63","145","65","66","67","105","68","135","71","72","136","166","73","74","75","89","69","148","168","76","77","78","147","81","79","82","83","84","85","86","99","87","88","91","92","93","94","95","96","97","101","102","159","103","104","137","146","106","107","138","108","167","109","149","139","171","191","192","172","196","193","173","194","174","195","175","197","198","199","176","201","202","203","204","177","189","205","206","207","178","208","209","179","211","212","213","214","181","215","216","182","217","183","218","219","221","222","223","224","184","225","226","227","228","229","231","185","232","233","234","235","236","237","238","239","241","242","186","243","244","187","245","246","247","248","249","251","252","253","254","255","256","188","257","258","259","261","262","263","264","265","266","267","268","269","271","272","273","274","275","276","277","278","279"], added=order.slice(153)
const $=id=>document.getElementById(id), ids=[...new Set(pages.map(p=>p[1]))],last=pages.length-1
const images={},loads=new Map(),cache=new Map()
function script(name){
 if(!loads.has(name))loads.set(name,new Promise((ok,fail)=>{
  const s=document.createElement('script')
  s.src=name+'.js?v=252'
  s.onload=()=>{s.remove();ok()}
  s.onerror=()=>{s.remove();loads.delete(name);fail()}
  document.head.append(s)
 }))
 return loads.get(name)
}
async function photo(k){
 if(!images[k])await script('cg'+String(Math.floor(order.indexOf(k)/3)).padStart(2,'0'))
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
let menuStamp=0,onlyNew=false, gallery=ids
$('filter').onclick=()=>{onlyNew=!onlyNew;menu(true,false,true)}
function menu(g,restore=false,toggling=false){
 const current=++menuStamp; if(!restore&&!toggling)onlyNew=false
 gallery=onlyNew?added:ids
 $('filter').hidden=!g
 $('filter').textContent=onlyNew?'查看全部':'只看新增'

 stop()
 $('heading').textContent=g?(onlyNew?'新增画面 · ':'画面回廊 · ')+gallery.length:'章节目录'
 let list=$('list');list.replaceChildren();list.className=g?'gallery':''
 ;(g?gallery:chap).forEach((a,i)=>{
 let b=document.createElement('button')
 if(g){if(!onlyNew&&added.includes(a))b.className="fresh";b.innerHTML='<img width="506" style="aspect-ratio:1.5" loading="lazy" src="'+(typeof thumbs==='undefined'?'':thumbs[a])+'" alt="画面 '+(i+1)+'">';b.onclick=()=>show(i)}
 else{b.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b>'+a[0].split(' ')[1]+(i===pages[page][0]?'　◇':'');b.onclick=()=>{$('panel').close();go(a[1])}}
 list.append(b)
 })
 if(g&&typeof thumbs==='undefined')script('thumbs').then(()=>{
    if(current!==menuStamp)return;list.querySelectorAll('img').forEach((im,i)=>im.src=thumbs[gallery[i]])
 }).catch(()=>{if(current!==menuStamp)return;list.querySelectorAll('img').forEach((im,i)=>{if(i<9)photo(gallery[i]).then(src=>im.src=src)})})
 if(!$('panel').open)$('panel').showModal();list.scrollTop=0
 if(restore||!g)list.children[restore?pic:pages[page][0]].scrollIntoView({block:'nearest'})
}
function show(i){pic=(i+gallery.length)%gallery.length;$('panel').close();$('view').hidden=false;const v=++viewStamp;if(typeof thumbs!=='undefined')$('full').src=thumbs[gallery[pic]];photo(gallery[pic]).then(src=>{if(v===viewStamp)$('full').src=src}).catch(()=>{});$('num').textContent=(pic+1)+' / '+gallery.length}
function exitView(){$('view').hidden=true;menu(true,true)}
function jump(){$('view').hidden=true;go(pages.findIndex(p=>p[1]===gallery[pic]))}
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
