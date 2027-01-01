const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],r=document.documentElement;
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
$("#year").textContent=new Date().getFullYear();
const svg=$(".chip svg"),items=$$(".chip li"),P=(x,y,z=0)=>`${((x-y)*.866).toFixed(1)},${((x+y)*.5-z).toFixed(1)}`;
const poly=(a,c)=>`<polygon class="${c}" points="${a.join(" ")}"/>`;
function box(x,y,w,d,z,t,c){const X=x+w,Y=y+d,T=z+t;return poly([P(x,Y,z),P(X,Y,z),P(X,Y,T),P(x,Y,T)],c)+poly([P(X,y,z),P(X,Y,z),P(X,Y,T),P(X,y,T)],c)+poly([P(x,y,T),P(X,y,T),P(X,Y,T),P(x,Y,T)],c)}
// side 0,1 = inputs (back), 2,3 = outputs (front)
function side(n){let w="",p="";const out=n>1,s=out?1:-1;for(let i=0;i<6;i++){const u=-100+i*40,v=(i-2.5)*22,
m=(a,b)=>n%2?P(b,a):P(a,b),pts=[m(s*150,u),m(s*200,u),m(s*235,u+v),m(s*290,u+v)];if(!out)pts.reverse();
const d="M"+pts.join("L");w+=`<path class="w" d="${d}"/><path class="c ${out?"out":""}" pathLength="100" style="animation-delay:${-((i*7+n*3)%16)/10}s" d="${d}"/>`;
const a=s*290,b=u+v;w+=n%2?box(b-7,a-7,14,14,0,8,"pin"):box(a-7,b-7,14,14,0,8,"pin");
p+=n%2?box(u-8,s>0?140:-166,16,26,6,8,"pin"):box(s>0?140:-166,u-8,26,16,6,8,"pin")}return[w,p]}
const S=[0,1,2,3].map(side);
svg.innerHTML=`<defs><linearGradient id="met" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--m1)"/><stop offset=".5" style="stop-color:var(--m3)"/><stop offset="1" style="stop-color:var(--m1)"/></linearGradient></defs>`
+S[0][0]+S[1][0]+S[0][1]+S[1][1]+box(-140,-140,280,280,0,28,"pkg")+box(-106,-106,212,212,28,4,"die")+`<g></g>`+S[2][1]+S[3][1]+S[2][0]+S[3][0]+`<text text-anchor="middle" y="-200">AJ</text>`;
const g=svg.querySelector("g");let sel=-1,lift=Array(8).fill(0),last=-1;
function draw(t){const act=sel>=0?sel:still?0:(t/900|0)%8;let s="";
for(let i=0;i<8;i++){const on=i===act;lift[i]+=((on?34:0)-lift[i])*(still?1:.14);s+=box(-96+(i%2)*100,-96+(i/2|0)*49,92,41,32,6+lift[i],on?"hit":"pin")}
g.innerHTML=s;if(act!==last){items.forEach((l,i)=>l.classList.toggle("on",i===act));last=act}if(!still)requestAnimationFrame(draw)}
items.forEach((li,i)=>{const on=()=>{sel=i;if(still)draw(0)},off=()=>{sel=-1;if(still)draw(0)};li.onpointerenter=li.onfocus=on;li.onpointerleave=li.onblur=off});
draw(0);
addEventListener("scroll",()=>{const m=r.scrollHeight-innerHeight;$("#progress").style.transform=`scaleX(${m?scrollY/m:0})`},{passive:true});
if(!still){r.classList.add("js");const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}));
$$(".block>h2,.skills>div,.proj,footer>h2").forEach(el=>{el.classList.add("rv");io.observe(el.tagName==="H2"?el.parentElement:el)});
$$(".block,footer").forEach(s=>new IntersectionObserver(([e],o)=>{if(e.isIntersecting){s.querySelector("h2")?.classList.add("in");o.disconnect()}}).observe(s))}
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$("nav a").forEach(a=>a.classList.toggle("on",a.hash==="#"+e.target.id))}),{rootMargin:"-40% 0px -55% 0px"});
$$("section.block,footer").forEach(s=>spy.observe(s));
const th=["neon","violet","copper"];$("#theme").onclick=()=>r.dataset.theme=th[(th.indexOf(r.dataset.theme||"neon")+1)%3];
