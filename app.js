import { categories, menu } from './menu.js';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const money = n => `${Number(n||0).toLocaleString('ru-RU')} ₸`;
let activeCategory = 'all';
let language = 'ru';
let featuredItemId = null;
let cart = JSON.parse(localStorage.getItem('tau-cart-v1') || '{}');
let toastTimer;
const categoryList = $('#categoryList');
const dishGrid = $('#dishGrid');
const search = $('#menuSearch');
const drawer = $('#sideDrawer');
const drawerTab = $('#drawerTab');
const cartPanel = $('#cartPanel');

function showToast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2300)}
function setDrawer(open){drawer.classList.toggle('open',open);drawer.setAttribute('aria-hidden',String(!open));drawerTab.classList.toggle('hidden',open);$('#enterButton').setAttribute('aria-expanded',String(open))}
$('#enterButton').addEventListener('click',()=>setDrawer(!drawer.classList.contains('open')));
$('#scrollExplore').addEventListener('click',()=>$('#welcome').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}));
$('#drawerTab').addEventListener('click',()=>setDrawer(true));
$('#drawerClose').addEventListener('click',()=>setDrawer(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){setDrawer(false);cartPanel.classList.remove('open');$('#lightbox').classList.remove('open')}});

function chooseCategory(id){activeCategory=id;renderCategories();renderMenu();}
function renderCategories(){
 const allLabel=language==='ru'?'ВСЕ КАТЕГОРИИ':'БАРЛЫҚ САНАТТАР';
 const markup=`<button class="category-chip ${activeCategory==='all'?'active':''}" data-cat="all">${allLabel}</button>`+categories.map(c=>`<button class="category-chip ${activeCategory===c.id?'active':''}" data-cat="${c.id}">${language==='ru'?c.ru:c.kz}</button>`).join('');
 categoryList.innerHTML=markup;
 const quick=$('#experienceCategories');
 if(quick){quick.innerHTML=markup;quick.querySelectorAll('button').forEach(b=>b.classList.add('experience-category'));quick.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>chooseCategory(b.dataset.cat)));}
 categoryList.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>chooseCategory(b.dataset.cat)));
}
function renderFeatured(item){
 const panel=$('#featuredDish');if(!panel||!item)return;featuredItemId=item.id;
 const visual=$('#featuredVisual');
 visual.innerHTML=item.image?`<img src="${item.image}" alt="${escapeHtml(item.name.ru)}" loading="lazy" decoding="async">`:`<span class="featured-placeholder">TAU</span>`;
 $('#featuredName').textContent=item.name.ru;
 $('#featuredDescription').textContent=item.description.ru||'Фирменная позиция меню TAU.';
 $('#featuredPrice').textContent=item.price==null?'Уточнить':money(item.price);
 const category=categories.find(c=>c.id===item.category);
 $('#featuredCategory').textContent=category?(language==='ru'?category.ru:category.kz):'TAU MENU';
 $('#featuredAdd').disabled=item.price==null;
 $('#featuredAdd').dataset.add=item.id;
 panel.classList.remove('featured-refresh');void panel.offsetWidth;panel.classList.add('featured-refresh');
}
function selectFeatured(id){const item=menu.find(x=>x.id===id);if(item)renderFeatured(item)}
function renderMenu(){
 const q=(search.value||'').trim().toLocaleLowerCase();
 const items=menu.filter(item=>(activeCategory==='all'||item.category===activeCategory)&&(!q||[item.name.ru,item.name.en,item.description.ru].join(' ').toLocaleLowerCase().includes(q)));
 $('#menuTotal').textContent=`${items.length} ${language==='ru'?'позиций':'тағам'}`;
 dishGrid.innerHTML=items.length?items.map((item,i)=>`<article class="dish-card" style="--delay:${Math.min(i%6,5)*55}ms"><div class="dish-image ${item.image?'':'no-image'}">${item.image?`<img src="${item.image}" alt="${escapeHtml(item.name.ru)}" loading="lazy" onerror="this.parentElement.classList.add('no-image');this.remove()">`:''}</div><div class="dish-content"><h3>${escapeHtml(item.name.ru)}</h3><p>${escapeHtml(item.description.ru||'')}</p><div class="dish-bottom"><span class="dish-price">${item.price==null?'Уточнить':money(item.price)}</span><div class="dish-actions"><button class="select-dish" type="button" data-feature="${item.id}">${language==='ru'?'ВЫБРАТЬ':'ТАҢДАУ'}</button><button class="add-dish" data-add="${item.id}" aria-label="Добавить ${escapeHtml(item.name.ru)} в корзину">+</button></div></div></div></article>`).join(''):'<div class="empty-results">Ничего не найдено. Попробуйте изменить запрос.</div>';
 dishGrid.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addToCart(b.dataset.add,b)));
 dishGrid.querySelectorAll('[data-feature]').forEach(b=>b.addEventListener('click',()=>{selectFeatured(b.dataset.feature);$('#menuExperience').scrollIntoView({behavior:reducedMotion?'auto':'smooth',block:'center'});}));
 if(!featuredItemId||!items.some(x=>x.id===featuredItemId)){const initial=items.find(x=>x.image)||items[0]||menu.find(x=>x.image)||menu[0];if(initial)renderFeatured(initial);}
 observeReveals();
 observeDishCards();
}
function observeDishCards(){
 const cards=dishGrid.querySelectorAll('.dish-card');
 if(!('IntersectionObserver' in window)){
   cards.forEach(card=>card.classList.add('is-inview'));
   return;
 }
 const observer=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
     if(entry.isIntersecting){
       entry.target.classList.remove('is-inview');
       void entry.target.offsetWidth;
       entry.target.classList.add('is-inview');
       observer.unobserve(entry.target);
     }
   });
 },{root:dishGrid,threshold:.22});
 cards.forEach(card=>observer.observe(card));
}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const cartFlightLocks = new Set();
function animateDishToCart(button,item){
 const card=button?.closest('.dish-card');
 const featured=button?.closest('.featured-dish');
 const source=card?.querySelector('.dish-image')||featured?.querySelector('.featured-visual');
 const image=source?.matches('img')?source:source?.querySelector('img');
 const target=$('#drawerTab')||$('#cartOpen');
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return Promise.resolve();
 if(!target)return Promise.resolve();
 const a=(source||button||target).getBoundingClientRect(),b=target.getBoundingClientRect();
 if(!a.width||!a.height||!b.width||!b.height)return Promise.resolve();
 const flyer=document.createElement('div');
 flyer.className='cart-flight cart-flight-premium';
 if(image){
   const img=image.cloneNode(true);
   img.removeAttribute('loading');img.removeAttribute('srcset');img.alt='';
   Object.assign(img.style,{width:'100%',height:'100%',objectFit:'contain',display:'block'});
   flyer.appendChild(img);
 }else{
   const label=document.createElement('span');label.className='cart-flight-label';label.textContent=item?.name?.ru||'TAU';flyer.appendChild(label);
 }
 const width=Math.min(Math.max(a.width,110),230),height=Math.min(Math.max(a.height,90),180);
 Object.assign(flyer.style,{left:`${a.left+(a.width-width)/2}px`,top:`${a.top+(a.height-height)/2}px`,width:`${width}px`,height:`${height}px`});
 document.body.appendChild(flyer);
 const dx=(b.left+b.width/2)-(a.left+a.width/2),dy=(b.top+b.height/2)-(a.top+a.height/2);
 const animation=flyer.animate([
  {transform:'translate3d(0,0,0) scale(.92) rotate(0deg)',opacity:0,filter:'brightness(1)',offset:0},
  {transform:'translate3d(0,-24px,70px) scale(1.12) rotate(-3deg)',opacity:1,filter:'brightness(1.22) drop-shadow(0 0 22px rgba(221,174,112,.55))',offset:.16},
  {transform:`translate3d(${dx*.32}px,${dy*.32-36}px,90px) scale(.92) rotate(5deg)`,opacity:1,filter:'brightness(1.12) drop-shadow(0 0 18px rgba(221,174,112,.4))',offset:.4},
  {transform:`translate3d(${dx*.72}px,${dy*.72}px,0) scale(.52) rotate(12deg)`,opacity:.92,filter:'brightness(1.08)',offset:.72},
  {transform:`translate3d(${dx}px,${dy}px,0) scale(.06) rotate(20deg)`,opacity:0,filter:'brightness(1.5)',offset:1}
 ],{duration:2500,easing:'cubic-bezier(.2,.72,.18,1)',fill:'forwards'});
 target.classList.remove('cart-target-pulse');void target.offsetWidth;target.classList.add('cart-target-pulse');
 return animation.finished.catch(()=>{}).then(()=>{
   flyer.remove();
   target.classList.remove('cart-target-pulse');void target.offsetWidth;target.classList.add('cart-target-pulse');
   setTimeout(()=>target.classList.remove('cart-target-pulse'),850);
 });
}
async function addToCart(id,button){
 const item=menu.find(x=>x.id===id);if(!item)return;
 if(item.price==null){showToast('Стоимость этой позиции нужно уточнить у ресторана');return}
 if(cartFlightLocks.has(id))return;
 cartFlightLocks.add(id);
 if(button)button.disabled=true;
 try{
   await animateDishToCart(button||null,item);
   cart[id]=(cart[id]||0)+1;
   saveCart();renderCart();showToast('Добавлено в корзину');
 }finally{
   cartFlightLocks.delete(id);
   if(button && button.isConnected)button.disabled=false;
 }
}
$('#featuredAdd').addEventListener('click',()=>{const item=menu.find(x=>x.id===featuredItemId);if(item)addToCart(item.id,$('#featuredAdd'));});
function saveCart(){localStorage.setItem('tau-cart-v1',JSON.stringify(cart));$('#cartCount').textContent=Object.values(cart).reduce((a,b)=>a+b,0)}
function renderCart(){const entries=Object.entries(cart).filter(([,n])=>n>0).map(([id,n])=>({item:menu.find(x=>x.id===id),n})).filter(x=>x.item);const box=$('#cartItems');box.innerHTML=entries.length?entries.map(({item,n})=>`<div class="cart-row"><div><strong>${escapeHtml(item.name.ru)}</strong><small>${money(item.price)} · ${money(item.price*n)}</small></div><div class="quantity"><button data-qty="${item.id}" data-delta="-1" aria-label="Уменьшить">−</button><span>${n}</span><button data-qty="${item.id}" data-delta="1" aria-label="Увеличить">+</button></div></div>`).join(''):`<p class="empty-cart">${language==='ru'?'Корзина пока пуста':'Себет әзірге бос'}</p>`;
 box.querySelectorAll('[data-qty]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.qty;cart[id]=(cart[id]||0)+Number(b.dataset.delta);if(cart[id]<=0)delete cart[id];saveCart();renderCart()}));
 const total=entries.reduce((s,{item,n})=>s+item.price*n,0);$('#cartTotal').textContent=money(total);saveCart();}
$('#cartOpen').addEventListener('click',e=>{e.preventDefault();setDrawer(false);cartPanel.classList.add('open');cartPanel.setAttribute('aria-hidden','false')});
$('#cartClose').addEventListener('click',()=>{cartPanel.classList.remove('open');cartPanel.setAttribute('aria-hidden','true')});
search.addEventListener('input',renderMenu);
const dishPrev=$('#dishPrev'),dishNext=$('#dishNext');
function slideDishRail(direction){
 const first=dishGrid.querySelector('.dish-card');
 const step=first?first.getBoundingClientRect().width+20:320;
 dishGrid.scrollBy({left:direction*step,behavior:reducedMotion?'auto':'smooth'});
}
dishPrev?.addEventListener('click',()=>slideDishRail(-1));
dishNext?.addEventListener('click',()=>slideDishRail(1));

$('#checkoutForm').addEventListener('submit',e=>{e.preventDefault();const entries=Object.entries(cart).filter(([,n])=>n>0).map(([id,n])=>({item:menu.find(x=>x.id===id),n})).filter(x=>x.item);if(!entries.length){showToast('Сначала добавьте блюда в корзину');return}const fd=new FormData(e.currentTarget);const total=entries.reduce((s,{item,n})=>s+item.price*n,0);const lines=entries.map(({item,n})=>`${item.name.ru} × ${n} — ${money(item.price*n)}`).join('\n');const msg=`Здравствуйте! Хочу оформить заказ в TAU Lounge.\n\n${lines}\n\nИтого: ${money(total)}\nИмя: ${fd.get('name')}\nТелефон: ${fd.get('phone')}\nАдрес: ${fd.get('address')}\nОплата: ${fd.get('payment')}`;window.open(`https://wa.me/77004242607?text=${encodeURIComponent(msg)}`,'_blank','noopener');});

// Gallery lightbox
$$('.gallery-photo').forEach(b=>b.addEventListener('click',()=>{$('#lightboxImage').src=b.dataset.full;$('#lightbox').classList.add('open')}));
$('#lightboxClose').addEventListener('click',()=>$('#lightbox').classList.remove('open'));
$('#lightbox').addEventListener('click',e=>{if(e.target.id==='lightbox')$('#lightbox').classList.remove('open')});

// RU/KZ interface toggle. Original dish names and descriptions remain as supplied in the source file.
$('#languageToggle').addEventListener('click',()=>{language=language==='ru'?'kz':'ru';document.documentElement.lang=language;$$('[data-ru][data-kz]').forEach(el=>el.textContent=el.dataset[language]);$('#languageToggle').textContent=language==='ru'?'ҚАЗ / РУС':'РУС / ҚАЗ';search.placeholder=language==='ru'?'Поиск по меню...':'Мәзірден іздеу...';renderCategories();renderMenu();renderCart();if(featuredItemId)renderFeatured(menu.find(x=>x.id===featuredItemId))});

// Cursor light and golden dust: adaptive, throttled and paused when not visible.
const glow=$('.cursor-glow');let mouse={x:-500,y:-500};
if(matchMedia('(hover:hover) and (pointer:fine)').matches){document.addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;glow.style.left=`${e.clientX}px`;glow.style.top=`${e.clientY}px`},{passive:true});}
const canvas=$('#dust'),ctx=canvas.getContext('2d',{alpha:true});let particles=[],dustFrame=0,lastDust=0,dustVisible=true;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resizeDust(){const dpr=Math.min(devicePixelRatio||1,innerWidth<700?1:1.35);canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(dpr,0,0,dpr,0,0);particles=Array.from({length:innerWidth<700?12:28},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.1+.3,vx:(Math.random()-.5)*.14,vy:-Math.random()*.18-.025,a:Math.random()*.38+.1,phase:Math.random()*6.28}));}
function drawDust(now){dustFrame=0;if(!dustVisible||document.hidden)return;if(now-lastDust<40){dustFrame=requestAnimationFrame(drawDust);return}lastDust=now;ctx.clearRect(0,0,innerWidth,innerHeight);for(const p of particles){p.x+=p.vx+(mouse.x>-300?(mouse.x-p.x)*.000012:0);p.y+=p.vy;if(p.y<-5){p.y=innerHeight+5;p.x=Math.random()*innerWidth}if(p.x<0)p.x=innerWidth;if(p.x>innerWidth)p.x=0;ctx.beginPath();ctx.fillStyle=`rgba(205,157,101,${p.a*(.72+.28*Math.sin(now*.001+p.phase))})`;ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}dustFrame=requestAnimationFrame(drawDust)}
function startDust(){if(!reducedMotion&&!dustFrame&&dustVisible&&!document.hidden)dustFrame=requestAnimationFrame(drawDust)}
function stopDust(){if(dustFrame){cancelAnimationFrame(dustFrame);dustFrame=0}}
resizeDust();addEventListener('resize',resizeDust,{passive:true});document.addEventListener('visibilitychange',()=>document.hidden?stopDust():startDust());startDust();


// Scroll-driven editorial dish motion: follows downward scroll and reverses naturally upward.
const heroSection = $('#top');
const heroDishCard = $('.hero-dish-card');
let dishMotionFrame = 0;
function updateHeroDishMotion(){
  dishMotionFrame = 0;
  if(!heroSection || !heroDishCard || reducedMotion)return;
  const rect = heroSection.getBoundingClientRect();
  if(rect.bottom < -innerHeight*.3)return;
  const travel = Math.max(1, heroSection.offsetHeight * 0.9);
  const progress = Math.max(0, Math.min(1, -rect.top / travel));
  const eased = progress * progress * (3 - 2 * progress);
  const y = eased * (innerWidth < 760 ? 112 : 245);
  const scale = 1 - eased * (innerWidth < 760 ? .055 : .105);
  const tilt = eased * (innerWidth < 760 ? -3.2 : -7.5);
  heroDishCard.style.setProperty('--dish-scroll-y', `${y.toFixed(1)}px`);
  heroDishCard.style.setProperty('--dish-scale', scale.toFixed(3));
  heroDishCard.style.setProperty('--dish-tilt-z', `${tilt.toFixed(2)}deg`);
  heroDishCard.style.setProperty('--dish-image-scale', (1 + eased * .16).toFixed(3));
  heroDishCard.style.setProperty('--dish-glow-y', `${(y*.35).toFixed(1)}px`);
}
function requestHeroDishMotion(){if(!dishMotionFrame)dishMotionFrame=requestAnimationFrame(updateHeroDishMotion)}
addEventListener('scroll',requestHeroDishMotion,{passive:true});
addEventListener('resize',requestHeroDishMotion,{passive:true});
requestHeroDishMotion();

// Scroll reveal with a restrained tile-like dissolve feel; honors reduced-motion settings.
let revealObserver;function observeReveals(){if(!('IntersectionObserver'in window)){ $$('.reveal').forEach(e=>e.classList.add('visible'));return}if(!revealObserver)revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target)}}),{threshold:.12});$$('.reveal:not(.visible)').forEach(el=>revealObserver.observe(el))}
$$('.section:not(.hero),.gallery-photo,.about-image,.contact-grid>div').forEach(el=>el.classList.add('reveal'));observeReveals();


// Editorial dish exits during navigation, then returns for in-page section browsing.
function playDishExit(){
 const card=$('.hero-dish-card');
 if(!card || reducedMotion)return;
 card.classList.remove('dish-leave');
 void card.offsetWidth;
 card.classList.add('dish-leave');
}
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href]');
 if(!link || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
 const url=new URL(link.href,location.href);
 if(url.origin!==location.origin)return;
 const isSection=url.pathname===location.pathname && url.hash && $(url.hash);
 if(isSection){
   event.preventDefault();
   playDishExit();
   setTimeout(()=>{
     $(url.hash)?.scrollIntoView({behavior:reducedMotion?'auto':'smooth',block:'start'});
     const card=$('.hero-dish-card');
     if(card){card.classList.remove('dish-leave');card.style.opacity='';}
   },620);
 }else if(url.pathname!==location.pathname){
   event.preventDefault();
   playDishExit();
   setTimeout(()=>location.href=url.href,620);
 }
});

// Keep the drawer closed on entry and provide smooth section navigation.
$$('.drawer-nav a[href^="#"]:not(#cartOpen)').forEach(a=>a.addEventListener('click',()=>setDrawer(false)));
saveCart();renderCategories();renderMenu();renderCart();


// Scroll-linked About card motion: progresses downward and reverses exactly on upward scroll.
const aboutSection = $('#about');
const aboutImageCard = $('.about-image');
const aboutTextCard = $('.about-copy');
let aboutMotionFrame = 0;
function updateAboutScrollMotion(){
  aboutMotionFrame = 0;
  if(!aboutSection || !aboutTextCard || reducedMotion)return;
  const rect = aboutSection.getBoundingClientRect();
  if(rect.bottom < -300 || rect.top > innerHeight + 300)return;
  const span = Math.max(1, aboutSection.offsetHeight + innerHeight);
  const progress = Math.max(0,Math.min(1,(innerHeight - rect.top) / span));
  const eased = progress*progress*(3-2*progress);
  const scale = 1 + eased*.075;
  const tilt = (eased-.5)*-5.5;
  const drift = eased*26;
  aboutTextCard.style.transform = `translate3d(0,${drift.toFixed(1)}px,0) rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
  if(aboutImageCard){
    aboutImageCard.style.transform = `translate3d(0,${(drift*.55).toFixed(1)}px,0) rotate(${(tilt*.55).toFixed(2)}deg) scale(${(1+eased*.035).toFixed(3)})`;
    const image=aboutImageCard.querySelector('img');
    if(image)image.style.transform=`scale(${(1+eased*.09).toFixed(3)})`;
  }
}
function requestAboutScrollMotion(){if(!aboutMotionFrame)aboutMotionFrame=requestAnimationFrame(updateAboutScrollMotion)}
addEventListener('scroll',requestAboutScrollMotion,{passive:true});
addEventListener('resize',requestAboutScrollMotion,{passive:true});
requestAboutScrollMotion();


// Cinematic scroll layer: page progress, gallery depth and gentle editorial card motion.
const tauMotionReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tauProgress = document.querySelector('.scroll-progress');
const tauGallery = document.querySelector('#gallery');
const tauGalleryPhotos = [...document.querySelectorAll('.gallery-photo')];
let tauScrollFrame = 0;
function updateTauCinematicScroll(){
  tauScrollFrame = 0;
  if(tauMotionReduced)return;
  const maxScroll = Math.max(1,document.documentElement.scrollHeight-innerHeight);
  if(tauProgress) document.documentElement.style.setProperty('--page-progress',String(Math.max(0,Math.min(1,scrollY/maxScroll))));
  if(tauGallery){
    const r=tauGallery.getBoundingClientRect();
    const p=Math.max(-1,Math.min(1,(innerHeight*.5-(r.top+r.height*.5))/(innerHeight+r.height*.5)));
    tauGallery.style.setProperty('--gallery-bg-y',`${(p*-42).toFixed(1)}px`);
  }
  const gr=tauGallery?tauGallery.getBoundingClientRect():null;
  if(gr&&(gr.bottom<-200||gr.top>innerHeight+200))return;
  tauGalleryPhotos.forEach((photo,i)=>{
    const r=photo.getBoundingClientRect();
    const center=(r.top+r.height*.5-innerHeight*.5)/Math.max(1,innerHeight);
    const depth=Math.max(-1,Math.min(1,center));
    photo.style.setProperty('--photo-y',`${(depth*-13).toFixed(1)}px`);
    photo.style.setProperty('--photo-scale',(1.025+Math.max(0,1-Math.abs(depth))*.035).toFixed(3));
    photo.style.setProperty('--photo-rotate',`${((i%2===0?1:-1)*depth*.65).toFixed(2)}deg`);
  });
}
function requestTauCinematicScroll(){if(!tauScrollFrame)tauScrollFrame=requestAnimationFrame(updateTauCinematicScroll)}
addEventListener('scroll',requestTauCinematicScroll,{passive:true});
addEventListener('resize',requestTauCinematicScroll,{passive:true});
requestTauCinematicScroll();

// Subtle pointer depth on the featured menu panel; disabled for touch and reduced motion.
const tauFeatured = document.querySelector('.featured-dish');
if(tauFeatured && !tauMotionReduced && matchMedia('(hover:hover) and (pointer:fine)').matches){
  tauFeatured.addEventListener('pointermove',event=>{
    const r=tauFeatured.getBoundingClientRect();
    const x=(event.clientX-r.left)/r.width-.5;
    const y=(event.clientY-r.top)/r.height-.5;
    tauFeatured.style.setProperty('--featured-tilt',`${(x*3.2).toFixed(2)}deg`);
    tauFeatured.style.setProperty('--featured-lift',`${(-Math.abs(y)*3).toFixed(1)}px`);
  });
  tauFeatured.addEventListener('pointerleave',()=>{
    tauFeatured.style.setProperty('--featured-tilt','0deg');
    tauFeatured.style.setProperty('--featured-lift','0px');
  });
}


// Pinned scroll-storytelling for the signature dish. Ingredients are independent transparent assets.
const skilletStory=document.querySelector('#skilletStory');
const skilletStage=skilletStory?.querySelector('.skillet-stage');
let skilletFrame=0;
function updateSkilletStory(){
  skilletFrame=0;
  if(!skilletStory||!skilletStage)return;
  if(tauMotionReduced){skilletStage.style.setProperty('--explode','1');return;}
  const track=skilletStory.querySelector('.skillet-track');
  const rect=track.getBoundingClientRect();
  if(rect.bottom < -200 || rect.top > innerHeight + 200)return;
  const distance=Math.max(1,track.offsetHeight-innerHeight);
  const progress=Math.max(0,Math.min(1,-rect.top/distance));
  const raw=progress<.52?progress/.52:(1-progress)/.48;
  const explode=Math.max(0,Math.min(1,raw));
  const eased=explode*explode*(3-2*explode);
  skilletStage.style.setProperty('--explode',eased.toFixed(4));
  const pan=skilletStage.querySelector('.skillet-pan');
  if(pan){
    const scale=1.02+eased*.11;
    const tilt=(.5-eased)*4;
    pan.style.transform=`translate(-50%,-50%) rotateX(${(12+tilt).toFixed(2)}deg) scale(${scale.toFixed(3)})`;
  }
  skilletStage.querySelectorAll('.ingredient').forEach((el,i)=>{
    el.style.zIndex=String(5+i);
    const f=`drop-shadow(0 ${(12+eased*10).toFixed(0)}px ${(14+eased*12).toFixed(0)}px rgba(0,0,0,.58))`;if(el.__f!==f){el.__f=f;el.style.filter=f}
  });
}
function requestSkilletStory(){if(!skilletFrame)skilletFrame=requestAnimationFrame(updateSkilletStory)}
addEventListener('scroll',requestSkilletStory,{passive:true});
addEventListener('resize',requestSkilletStory,{passive:true});
requestSkilletStory();
