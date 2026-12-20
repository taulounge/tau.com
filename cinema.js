/* TAU cinema: scroll-linked hero reveal, chef-hat guide, horizontal gallery, window reveal, cursor */
(()=>{
const $=s=>document.querySelector(s),vh=()=>innerHeight,vw=()=>innerWidth;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ss=t=>t*t*(3-2*t);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
if(reduce)document.documentElement.classList.add('rm');
const prog=(el,len)=>cl(-el.getBoundingClientRect().top/Math.max(1,len||el.offsetHeight-vh()));
/* split headings into masked words */
document.querySelectorAll('.section h2,.win-text h2').forEach(h=>{if(h.children.length)return;
 h.innerHTML=h.textContent.trim().split(/\s+/).map((w,i)=>`<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');h.classList.add('split')});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.25});
document.querySelectorAll('.split').forEach(h=>io.observe(h));
/* elements */
const hero=$('#top'),hTrack=$('#heroTrack'),layer=$('#heroReveal'),card=$('.hero-dish-card'),copy=$('.hero-copy'),lImg=layer&&layer.querySelector('img'),lCap=layer&&layer.querySelector('p');
const hPin=$('#hPin'),grid=$('#galleryGrid'),wT=$('#winTrack'),wImg=$('#winImg'),wTxt=$('#winText');
const toque=$('#toque');let box=null,gmax=0;
function measure(){if(!card)return;const h=hero.getBoundingClientRect(),c=card.getBoundingClientRect();box={t:c.top-h.top,l:c.left-h.left,r:h.right-c.right,b:h.bottom-c.bottom,w:c.width};
 if(grid){gmax=Math.max(0,grid.scrollWidth-vw()+vw()*.1);hPin.style.height=(gmax+vh()*1.1)+'px'}}
/* toque anchors per section: [x%,y%,rotate,size desktop,size mobile] */
const A={top:[47,19,-8,190,84],welcome:[88,26,10,150,76],skilletStory:[47,9,-12,130,70],menu:[93,13,8,130,66],gallery:[91,86,-10,130,66],visit:[50,-30,0,120,60],about:[8,20,12,150,72],contacts:[86,24,-6,160,76],support:[50,85,0,130,66]};
const ids=Object.keys(A).map(k=>[k,document.getElementById(k)||document.querySelector('#'+k)]).filter(a=>a[1]);
let tx=0,ty=0,tr=0,ts=1,x=vw()*.47,y=vh()*.2,r=0,s=1,mx=0,my=0,lastY=scrollY,sw=0;
function target(){const mid=vh()*.5;let cur=ids[0];ids.forEach(a=>{if(a[1].getBoundingClientRect().top<=mid)cur=a});
 const a=A[cur[0]],m=vw()<700;tx=a[0]/100*vw();ty=a[1]/100*vh();tr=a[2];ts=(m?a[4]:a[3])/190;
 if(cur[0]==='top'&&!m){const p=prog(hTrack);ty=lerp(ty,vh()*.12,p);}}
function frame(t){
 const p=hTrack?ss(cl(prog(hTrack)*1.12-.06)):0;
 if(box&&layer&&!reduce){const H=hero.clientHeight,W=hero.clientWidth,k=1-p,R=lerp(0,4,k);
  layer.style.opacity=p>.004?1:0;
  layer.style.clipPath=`inset(${cl(box.t,0,H)*k}px ${box.r*k}px ${box.b*k}px ${box.l*k}px round ${R}px)`;
  lImg.style.transform=`scale(${lerp(1.18,1,p)})`;
  lCap.style.cssText=`left:${lerp(box.l+22,W*.07,p)}px;bottom:${lerp(box.b+22,vh()*.1,p)}px;font-size:${lerp(26,Math.min(96,W*.075),p)}px`;
  copy.style.opacity=cl(1-p*2.2);copy.style.transform=`translateY(${-p*70}px)`}
 if(grid&&!reduce&&hPin){const q=prog(hPin);grid.style.transform=`translate3d(${-q*gmax}px,0,0)`;
  grid.querySelectorAll('img').forEach((im,i)=>im.style.transform=`scale(1.12) translateX(${(q*gmax*.04*(i%2?-1:1)).toFixed(1)}px)`)}
 if(wT&&!reduce){const q=ss(cl(prog(wT)*1.4)),i0=lerp(30,0,q),i1=lerp(22,0,q);
  wImg.style.clipPath=`inset(${i1}% ${i0}% ${i1}% ${i0}% round ${lerp(160,0,q)}px)`;wImg.firstElementChild.style.transform=`scale(${lerp(1.4,1,q)})`;
  wTxt.style.opacity=cl((q-.55)*3);wTxt.style.transform=`translateY(${(1-cl((q-.55)*3))*40}px)`}
 if(toque){target();const dy=scrollY-lastY;lastY=scrollY;sw=lerp(sw,cl(dy*.4,-25,25),.12);
  x=lerp(x,tx,.07);y=lerp(y,ty,.07);r=lerp(r,tr,.07);s=lerp(s,ts,.07);
  const bob=Math.sin(t/900)*7,ow=toque.offsetWidth;
  toque.style.transform=`translate3d(${x-ow/2}px,${y-ow*.35+bob}px,0) rotate(${r+sw}deg) scale(${s*(ow?1:1)})`;
  toque.firstElementChild.nextElementSibling.style.transform=`rotateY(${mx*16}deg) rotateX(${-my*12}deg)`;
  toque.style.setProperty('--lx',`${mx*30}px`)}
 requestAnimationFrame(frame)}
addEventListener('resize',measure,{passive:true});addEventListener('load',measure);measure();
setTimeout(measure,600);requestAnimationFrame(frame);
/* cursor + magnetic */
const dot=$('#curDot'),ring=$('#curRing');let cx=0,cy=0,rx=0,ry=0;
addEventListener('pointermove',e=>{mx=e.clientX/vw()-.5;my=e.clientY/vh()-.5;cx=e.clientX;cy=e.clientY},{passive:true});
if(fine&&!reduce){document.documentElement.classList.add('has-cursor');
 (function c(){rx=lerp(rx,cx,.18);ry=lerp(ry,cy,.18);dot.style.transform=`translate(${cx}px,${cy}px)`;ring.style.transform=`translate(${rx}px,${ry}px)`;requestAnimationFrame(c)})();
 document.addEventListener('pointerover',e=>ring.classList.toggle('big',!!e.target.closest('a,button,.dish-card,.gallery-photo,input,select')));
 document.querySelectorAll('.outline-cta,.hero-enter,.hero-explore,.gold-button,.cart-nav').forEach(b=>{
  b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`});
  b.addEventListener('pointerleave',()=>b.style.transform='')});
 if(card)card.parentElement.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();card.style.transform=`perspective(900px) rotateY(${((e.clientX-r.left)/r.width-.5)*8}deg) rotateX(${-((e.clientY-r.top)/r.height-.5)*8}deg)`})}
})();
