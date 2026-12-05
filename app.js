import { categories, menu } from './menu.js';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const money = n => `${Number(n||0).toLocaleString('ru-RU')} ₸`;
let activeCategory = 'all';
let visibleMenuCount = 24;
let language = 'ru';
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
$('#drawerTab').addEventListener('click',()=>setDrawer(true));
$('#drawerClose').addEventListener('click',()=>setDrawer(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){setDrawer(false);cartPanel.classList.remove('open');$('#lightbox').classList.remove('open')}});

function renderCategories(){
 const allLabel=language==='ru'?'ВСЕ КАТЕГОРИИ':'БАРЛЫҚ САНАТТАР';
 categoryList.innerHTML=`<button class="category-chip ${activeCategory==='all'?'active':''}" data-cat="all">${allLabel}</button>`+categories.map(c=>`<button class="category-chip ${activeCategory===c.id?'active':''}" data-cat="${c.id}">${language==='ru'?c.ru:c.kz}</button>`).join('');
 categoryList.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{activeCategory=b.dataset.cat;visibleMenuCount=24;renderCategories();renderMenu()}));
}
function renderMenu(){
 const q=(search.value||'').trim().toLocaleLowerCase();
 const items=menu.filter(item=>(activeCategory==='all'||item.category===activeCategory)&&(!q||[item.name.ru,item.name.en,item.description.ru].join(' ').toLocaleLowerCase().includes(q)));
 $('#menuTotal').textContent=`${items.length} ${language==='ru'?'позиций':'тағам'}`;
 const visibleItems=items.slice(0,visibleMenuCount);
 dishGrid.innerHTML=items.length?visibleItems.map((item,i)=>`<article class="dish-card" style="--delay:${Math.min(i%6,5)*55}ms"><div class="dish-image ${item.image?'':'no-image'}">${item.image?`<img src="${item.image}" alt="${escapeHtml(item.name.ru)}" loading="lazy" onerror="this.parentElement.classList.add('no-image');this.remove()">`:''}</div><div class="dish-content"><h3>${escapeHtml(item.name.ru)}</h3><p>${escapeHtml(item.description.ru||'')}</p><div class="dish-bottom"><span class="dish-price">${item.price==null?'Уточнить':money(item.price)}</span><button class="add-dish" data-add="${item.id}">${language==='ru'?'В КОРЗИНУ':'СЕБЕТКЕ'}</button></div></div></article>`).join(''):'<div class="empty-results">Ничего не найдено. Попробуйте изменить запрос.</div>';
 dishGrid.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addToCart(b.dataset.add)));
 const more=$('#menuLoadMore');if(more){more.hidden=visibleItems.length>=items.length;more.textContent=language==='ru'?`ПОКАЗАТЬ ЕЩЁ (${items.length-visibleItems.length}) ↓`:`ТАҒЫ КӨРСЕТУ (${items.length-visibleItems.length}) ↓`;}
 observeReveals();
}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function addToCart(id){const item=menu.find(x=>x.id===id);if(!item)return;if(item.price==null){showToast('Стоимость этой позиции нужно уточнить у ресторана');return}cart[id]=(cart[id]||0)+1;saveCart();renderCart();showToast('Добавлено в корзину')}
function saveCart(){localStorage.setItem('tau-cart-v1',JSON.stringify(cart));$('#cartCount').textContent=Object.values(cart).reduce((a,b)=>a+b,0)}
function renderCart(){const entries=Object.entries(cart).filter(([,n])=>n>0).map(([id,n])=>({item:menu.find(x=>x.id===id),n})).filter(x=>x.item);const box=$('#cartItems');box.innerHTML=entries.length?entries.map(({item,n})=>`<div class="cart-row"><div><strong>${escapeHtml(item.name.ru)}</strong><small>${money(item.price)} · ${money(item.price*n)}</small></div><div class="quantity"><button data-qty="${item.id}" data-delta="-1" aria-label="Уменьшить">−</button><span>${n}</span><button data-qty="${item.id}" data-delta="1" aria-label="Увеличить">+</button></div></div>`).join(''):`<p class="empty-cart">${language==='ru'?'Корзина пока пуста':'Себет әзірге бос'}</p>`;
 box.querySelectorAll('[data-qty]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.qty;cart[id]=(cart[id]||0)+Number(b.dataset.delta);if(cart[id]<=0)delete cart[id];saveCart();renderCart()}));
 const total=entries.reduce((s,{item,n})=>s+item.price*n,0);$('#cartTotal').textContent=money(total);saveCart();}
$('#cartOpen').addEventListener('click',e=>{e.preventDefault();setDrawer(false);cartPanel.classList.add('open');cartPanel.setAttribute('aria-hidden','false')});
$('#cartClose').addEventListener('click',()=>{cartPanel.classList.remove('open');cartPanel.setAttribute('aria-hidden','true')});
search.addEventListener('input',()=>{visibleMenuCount=24;renderMenu()});
$('#menuLoadMore').addEventListener('click',()=>{visibleMenuCount+=24;renderMenu()});

$('#checkoutForm').addEventListener('submit',e=>{e.preventDefault();const entries=Object.entries(cart).filter(([,n])=>n>0).map(([id,n])=>({item:menu.find(x=>x.id===id),n})).filter(x=>x.item);if(!entries.length){showToast('Сначала добавьте блюда в корзину');return}const fd=new FormData(e.currentTarget);const total=entries.reduce((s,{item,n})=>s+item.price*n,0);const lines=entries.map(({item,n})=>`${item.name.ru} × ${n} — ${money(item.price*n)}`).join('\n');const msg=`Здравствуйте! Хочу оформить заказ в TAU Lounge.\n\n${lines}\n\nИтого: ${money(total)}\nИмя: ${fd.get('name')}\nТелефон: ${fd.get('phone')}\nАдрес: ${fd.get('address')}\nОплата: ${fd.get('payment')}`;window.open(`https://wa.me/77004242607?text=${encodeURIComponent(msg)}`,'_blank','noopener');});

// Gallery lightbox
$$('.gallery-photo').forEach(b=>b.addEventListener('click',()=>{$('#lightboxImage').src=b.dataset.full;$('#lightbox').classList.add('open')}));
$('#lightboxClose').addEventListener('click',()=>$('#lightbox').classList.remove('open'));
$('#lightbox').addEventListener('click',e=>{if(e.target.id==='lightbox')$('#lightbox').classList.remove('open')});

// RU/KZ interface toggle. Original dish names and descriptions remain as supplied in the source file.
$('#languageToggle').addEventListener('click',()=>{language=language==='ru'?'kz':'ru';document.documentElement.lang=language;$$('[data-ru][data-kz]').forEach(el=>el.textContent=el.dataset[language]);$('#languageToggle').textContent=language==='ru'?'ҚАЗ / РУС':'РУС / ҚАЗ';search.placeholder=language==='ru'?'Поиск по меню...':'Мәзірден іздеу...';renderCategories();renderMenu();renderCart()});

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

// Scroll reveal with a restrained tile-like dissolve feel; honors reduced-motion settings.
let revealObserver;function observeReveals(){if(!('IntersectionObserver'in window)){ $$('.reveal').forEach(e=>e.classList.add('visible'));return}if(!revealObserver)revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target)}}),{threshold:.12});$$('.reveal:not(.visible)').forEach(el=>revealObserver.observe(el))}
$$('.section:not(.hero),.gallery-photo,.about-image,.contact-grid>div').forEach(el=>el.classList.add('reveal'));observeReveals();

// Keep the drawer closed on entry and provide smooth section navigation.
$$('.drawer-nav a[href^="#"]:not(#cartOpen)').forEach(a=>a.addEventListener('click',()=>setDrawer(false)));
saveCart();renderCategories();renderMenu();renderCart();

// Interactive TAU evening selector inspired by the cinematic reference video.
const eveningModes = {
  dinner:{eyebrow:'TAU / DINING',title:'Время быть<br>вместе.',description:'Европейская и восточная кухня для тёплых встреч и красивых вечеров.',image:'./assets/tau-interior.webp',message:'Здравствуйте! Хочу узнать о посещении TAU Lounge — ужин и встреча.'},
  karaoke:{eyebrow:'TAU / KARAOKE',title:'Пойте так,<br>как чувствуете.',description:'Музыка, любимые песни и вечер в компании близких.',image:'./assets/tau-tea-terrace.webp',message:'Здравствуйте! Хочу узнать о караоке в TAU Lounge.'},
  banquet:{eyebrow:'TAU / BANQUET',title:'Ваш повод.<br>Наше пространство.',description:'Обсудим банкет, формат мероприятия и детали вашего события.',image:'./assets/gallery/tau-main-hall.webp',message:'Здравствуйте! Хочу узнать об организации банкета в TAU Lounge.'},
  sport:{eyebrow:'TAU / GAME TIME',title:'Играйте.<br>Болейте. Отдыхайте.',description:'Бильярд и спортивные трансляции — время для вашей компании.',image:'./assets/gallery/tau-table-detail.webp',message:'Здравствуйте! Хочу узнать о бильярде и спортивных трансляциях в TAU Lounge.'}
};
const eveningButtons = $$('.evening-option');
eveningButtons.forEach(button=>button.addEventListener('click',()=>{
  const mode=eveningModes[button.dataset.evening];if(!mode)return;
  eveningButtons.forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active))});
  const image=$('#eveningImage');image.style.opacity='.25';
  window.setTimeout(()=>{image.src=mode.image;image.alt=mode.eyebrow+' — TAU Lounge';image.style.opacity='1'},160);
  $('#eveningEyebrow').textContent=mode.eyebrow;$('#eveningTitle').innerHTML=mode.title;$('#eveningDescription').textContent=mode.description;
  $('#eveningLink').href=`https://wa.me/77004242607?text=${encodeURIComponent(mode.message)}`;
}));
eveningButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.classList.contains('active'))));
