import { categories, menu } from './menu.js';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const money = n => `${Number(n||0).toLocaleString('ru-RU')} ₸`;
let activeCategory = 'all';
let currentPage = 0;
const pageSize = 8;
let language = 'ru';
let cart = JSON.parse(localStorage.getItem('tau-cart-v1') || '{}');
let toastTimer;
let hasEntered=false;
const categoryList = $('#categoryList');
const dishGrid = $('#dishGrid');
const search = $('#menuSearch');
const drawer = $('#sideDrawer');
const drawerTab = $('#drawerTab');
const cartPanel = $('#cartPanel');

function showToast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2300)}
function setDrawer(open){if(open)hasEntered=true;drawer.classList.toggle('open',open);drawer.setAttribute('aria-hidden',String(!open));drawerTab.classList.toggle('hidden',open||!hasEntered);$('#enterButton').setAttribute('aria-expanded',String(open))}
$('#enterButton').addEventListener('click',()=>setDrawer(!drawer.classList.contains('open')));
$('#drawerTab').addEventListener('click',()=>setDrawer(true));
$('#drawerClose').addEventListener('click',()=>setDrawer(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){setDrawer(false);cartPanel.classList.remove('open');$('#lightbox').classList.remove('open')}});

function renderCategories(){
 const allLabel=language==='ru'?'ВСЕ КАТЕГОРИИ':'БАРЛЫҚ САНАТТАР';
 categoryList.innerHTML=`<button class="category-chip ${activeCategory==='all'?'active':''}" data-cat="all">${allLabel}</button>`+categories.map(c=>`<button class="category-chip ${activeCategory===c.id?'active':''}" data-cat="${c.id}">${language==='ru'?c.ru:c.kz}</button>`).join('');
 categoryList.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{activeCategory=b.dataset.cat;currentPage=0;renderCategories();renderMenu()}));
}
function renderMenu(){
 const q=(search.value||'').trim().toLocaleLowerCase();
 const items=menu.filter(item=>(activeCategory==='all'||item.category===activeCategory)&&(!q||[item.name.ru,item.name.en,item.description.ru].join(' ').toLocaleLowerCase().includes(q)));
 const pageCount=Math.max(1,Math.ceil(items.length/pageSize));
 currentPage=Math.min(currentPage,pageCount-1);
 const pageItems=items.slice(currentPage*pageSize,(currentPage+1)*pageSize);
 $('#menuTotal').textContent=`${items.length} ${language==='ru'?'позиций':'тағам'}`;
 $('#pageIndicator').textContent=`${currentPage+1} / ${pageCount}`;
 $('#menuPrev').disabled=currentPage===0;
 $('#menuNext').disabled=currentPage>=pageCount-1;
 $('#menuPagination').hidden=items.length<=pageSize;
 dishGrid.classList.remove('page-enter');
 dishGrid.innerHTML=pageItems.length?pageItems.map((item,i)=>`<article class="dish-card reveal" style="--delay:${Math.min(i%4,3)*55}ms"><div class="dish-image ${item.image?'':'no-image'}">${item.image?`<img src="${item.image}" alt="${escapeHtml(item.name.ru)}" loading="lazy" onerror="this.parentElement.classList.add('no-image');this.remove()`:''}</div><div class="dish-content"><h3>${escapeHtml(item.name.ru)}</h3><p>${escapeHtml(item.description.ru||'')}</p><div class="dish-bottom"><span class="dish-price">${item.price==null?'Уточнить':money(item.price)}</span><button class="add-dish" data-add="${item.id}">${language==='ru'?'В КОРЗИНУ':'СЕБЕТКЕ'}</button></div></div></article>`).join(''):'<div class="empty-results">Ничего не найдено. Попробуйте изменить запрос.</div>';
 void dishGrid.offsetWidth;dishGrid.classList.add('page-enter');
 dishGrid.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addToCart(b.dataset.add)));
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
search.addEventListener('input',()=>{currentPage=0;renderMenu()});
$('#menuPrev').addEventListener('click',()=>{if(currentPage>0){currentPage--;renderMenu();$('#menu').scrollIntoView({behavior:'smooth',block:'start'})}});
$('#menuNext').addEventListener('click',()=>{currentPage++;renderMenu();$('#menu').scrollIntoView({behavior:'smooth',block:'start'})});

$('#checkoutForm').addEventListener('submit',e=>{e.preventDefault();const entries=Object.entries(cart).filter(([,n])=>n>0).map(([id,n])=>({item:menu.find(x=>x.id===id),n})).filter(x=>x.item);if(!entries.length){showToast('Сначала добавьте блюда в корзину');return}const fd=new FormData(e.currentTarget);const total=entries.reduce((s,{item,n})=>s+item.price*n,0);const lines=entries.map(({item,n})=>`${item.name.ru} × ${n} — ${money(item.price*n)}`).join('\n');const msg=`Здравствуйте! Хочу оформить заказ в TAU Lounge.\n\n${lines}\n\nИтого: ${money(total)}\nИмя: ${fd.get('name')}\nТелефон: ${fd.get('phone')}\nАдрес: ${fd.get('address')}\nОплата: ${fd.get('payment')}`;window.open(`https://wa.me/77004242607?text=${encodeURIComponent(msg)}`,'_blank','noopener');});

// Gallery lightbox
$$('.gallery-photo').forEach(b=>b.addEventListener('click',()=>{$('#lightboxImage').src=b.dataset.full;$('#lightbox').classList.add('open')}));
$('#lightboxClose').addEventListener('click',()=>$('#lightbox').classList.remove('open'));
$('#lightbox').addEventListener('click',e=>{if(e.target.id==='lightbox')$('#lightbox').classList.remove('open')});

// RU/KZ interface toggle. Original dish names and descriptions remain as supplied in the source file.
$('#languageToggle').addEventListener('click',()=>{language=language==='ru'?'kz':'ru';document.documentElement.lang=language;$$('[data-ru][data-kz]').forEach(el=>{if(el.classList.contains('outline-cta')){el.firstChild.textContent=el.dataset[language]}else{el.textContent=el.dataset[language]}});$$('[data-html-ru][data-html-kz]').forEach(el=>el.innerHTML=el.dataset[language==='ru'?'htmlRu':'htmlKz']);$$('[data-placeholder-ru][data-placeholder-kz]').forEach(el=>el.placeholder=el.dataset[language==='ru'?'placeholderRu':'placeholderKz']);$('#languageToggle').textContent=language==='ru'?'ҚАЗ / РУС':'РУС / ҚАЗ';search.placeholder=language==='ru'?'Поиск по меню...':'Мәзірден іздеу...';renderCategories();renderMenu();renderCart()});

// Cursor light and subtle floating golden dust (desktop only).
const glow=$('.cursor-glow');let mouse={x:-500,y:-500};const trailParticles=[];document.addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;glow.style.left=`${e.clientX}px`;glow.style.top=`${e.clientY}px`;if(e.pointerType==='mouse'){for(let i=0;i<2;i++)trailParticles.push({x:e.clientX+(Math.random()-.5)*8,y:e.clientY+(Math.random()-.5)*8,vx:(Math.random()-.5)*.65,vy:(Math.random()-.5)*.65,life:1,r:Math.random()*1.7+.5})}if(trailParticles.length>90)trailParticles.splice(0,trailParticles.length-90)},{passive:true});
const canvas=$('#dust'),ctx=canvas.getContext('2d');let particles=[];function resizeDust(){const dpr=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(dpr,0,0,dpr,0,0);particles=Array.from({length:innerWidth<700?22:48},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.3+.35,vx:(Math.random()-.5)*.18,vy:-Math.random()*.25-.04,a:Math.random()*.45+.12,phase:Math.random()*6.28}))}function drawDust(){ctx.clearRect(0,0,innerWidth,innerHeight);for(const p of particles){p.x+=p.vx+(mouse.x>-300?(mouse.x-p.x)*.000018:0);p.y+=p.vy;if(p.y<-5){p.y=innerHeight+5;p.x=Math.random()*innerWidth}if(p.x<0)p.x=innerWidth;if(p.x>innerWidth)p.x=0;ctx.beginPath();ctx.fillStyle=`rgba(205,157,101,${p.a*(.65+.35*Math.sin(Date.now()*.001+p.phase))})`;ctx.shadowColor='rgba(198,143,84,.55)';ctx.shadowBlur=6;ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}for(const p of trailParticles){p.x+=p.vx;p.y+=p.vy;p.vx*=.985;p.vy*=.985;p.life-=.025;ctx.beginPath();ctx.fillStyle=`rgba(211,157,99,${Math.max(0,p.life)*.7})`;ctx.shadowColor='rgba(217,164,105,.7)';ctx.shadowBlur=9;ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}for(let i=trailParticles.length-1;i>=0;i--)if(trailParticles[i].life<=0)trailParticles.splice(i,1);requestAnimationFrame(drawDust)}resizeDust();addEventListener('resize',resizeDust);drawDust();

// Scroll reveal with a restrained tile-like dissolve feel; honors reduced-motion settings.
let revealObserver;function observeReveals(){if(!('IntersectionObserver'in window)){ $$('.reveal').forEach(e=>e.classList.add('visible'));return}if(!revealObserver)revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target)}}),{threshold:.12});$$('.reveal:not(.visible)').forEach(el=>revealObserver.observe(el))}
$$('.section:not(.hero),.gallery-photo,.about-image,.contact-grid>div').forEach(el=>el.classList.add('reveal'));observeReveals();

// Briefly deepen the edge vignette while the visitor scrolls for a softer cinematic transition.
let scrollIdleTimer;window.addEventListener('scroll',()=>{document.body.classList.add('is-scrolling');clearTimeout(scrollIdleTimer);scrollIdleTimer=setTimeout(()=>document.body.classList.remove('is-scrolling'),240)},{passive:true});

// Keep the drawer closed on entry and provide smooth section navigation.
$$('.drawer-nav a[href^="#"]:not(#cartOpen)').forEach(a=>a.addEventListener('click',()=>setDrawer(false)));
saveCart();renderCategories();renderMenu();renderCart();

// A tiny pointer response keeps the phone upright at rest and only tilts it slightly on hover.
const phoneStage=$('.phone-stage');
const phoneModel=$('.phone-model');
if(phoneStage&&phoneModel&&matchMedia('(hover:hover) and (pointer:fine)').matches){
 phoneStage.addEventListener('pointermove',e=>{const r=phoneStage.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5;const y=(e.clientY-r.top)/r.height-.5;phoneModel.style.setProperty('--tilt-y',`${x*7}deg`);phoneModel.style.setProperty('--tilt-x',`${-y*4}deg`)});
 phoneStage.addEventListener('pointerleave',()=>{phoneModel.style.setProperty('--tilt-y','0deg');phoneModel.style.setProperty('--tilt-x','0deg')});
}
