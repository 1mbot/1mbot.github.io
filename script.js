const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],r=document.documentElement;
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
$("#year").textContent=new Date().getFullYear();
const svg=$(".chip svg"),items=$$(".chip li"),P=(x,y,z=0)=>`${((x-y)*.866).toFixed(1)},${((x+y)*.5-z).toFixed(1)}`;
const poly=(a,c)=>`<polygon class="${c}" points="${a.join(" ")}"/>`;
function box(x,y,w,d,z,t,c){const X=x+w,Y=y+d,T=z+t;return poly([P(x,Y,z),P(X,Y,z),P(X,Y,T),P(x,Y,T)],c)+poly([P(X,y,z),P(X,Y,z),P(X,Y,T),P(X,y,T)],c)+poly([P(x,y,T),P(X,y,T),P(X,Y,T),P(x,Y,T)],c)}
const flat=z=>`matrix(.866 .5 -.866 .5 0 ${-z})`;
const rect=(x,y,w,h,f,extra="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:${f};stroke:none" ${extra}/>`;
// four die textures: rows of tiny cells, like a chip layout view
let seed=7;const rnd=n=>(seed=seed*16807%2147483647)%n;
const INK=["#ff3df2","#22e5ff","#ffe94a","#8a4bff","#c9b8ff","#3a2bd6"];
const pats=[0,1,2,3].map(k=>{let s=rect(0,0,48,32,["#3b1c8f","#24166b","#55208f","#1d2f80"][k]);
for(let y=1;y<32;y+=4){for(let x=0;x<48;){const w=1+rnd(5);s+=rect(x,y,w,2.4,INK[(rnd(6)+k)%6]);x+=w+1}if(y%16===13)s+=rect(0,y+2.4,48,1.4,"#22e5ff")}
for(let x=5;x<48;x+=11)s+=rect(x,0,.8,32,"#ffe94a",'opacity=".45"');
return`<pattern id="die${k}" width="48" height="32" patternUnits="userSpaceOnUse">${s}</pattern>`}).join("");
// side 0,1 = inputs (back), 2,3 = outputs (front)
function side(n){let w="",p="";const out=n>1,s=out?1:-1;for(let i=0;i<12;i++){const u=-132+i*24,v=(i-5.5)*9,
m=(a,b)=>n%2?P(b,a):P(a,b),pts=[m(s*172,u),m(s*200,u),m(s*240,u+v),m(s*290,u+v)];if(!out)pts.reverse();
const d="M"+pts.join("L");w+=`<path class="w" d="${d}"/><path class="c ${out?"out":""}" pathLength="100" style="animation-delay:${-((i*7+n*3)%16)/10}s" d="${d}"/>`;
const a=s*290,b=u+v;w+=n%2?box(b-5,a-5,10,10,0,6,"pin"):box(a-5,b-5,10,10,0,6,"pin");
p+=n%2?box(u-5,s>0?160:-182,10,22,6,7,"pin"):box(s>0?160:-182,u-5,22,10,6,7,"pin")}return[w,p]}
const S=[0,1,2,3].map(side);
// die surface: pad ring, power rings and the central bus
let die=rect(-148,-148,296,296,"#f4efd0")+rect(-140,-140,280,280,"#ffe600")+rect(-136,-136,272,272,"#f7f3e4")+rect(-126,-126,252,252,"url(#die1)");
for(let i=0;i<13;i++){const u=-124+i*20;for(const [x,y,w,h] of [[u,-147,9,11],[u,136,9,11],[-147,u,11,9],[136,u,11,9]])die+=rect(x,y,w,h,"#b02be0")+rect(x+2,y+2,w-4,h-4,"#ff9d2e")}
die+=rect(-9,-132,18,264,"#f7f3e4");for(let x=-7;x<8;x+=3)die+=rect(x,-132,1.4,264,"#4a23d9");
const mods=[0,1,2,3,4,5,6,7].map(i=>{const x=i%2?13:-120,y=-120+(i/2|0)*61;let top=rect(x,y,107,56,`url(#die${(i+(i/2|0))%4})`,'class="face"');
top+=rect(x,y+26,107,3,"#22e5ff");for(let k=0;k<3;k++){const w=14+rnd(18);top+=rect(x+4+k*34+rnd(6),y+4+rnd(2)*28,w,14,k%2?"#f7f3e4":"#22e5ff",'opacity=".85"')+rect(x+8+k*34,y+8+rnd(2)*28,6,5,"#ff3df2")}
return{x,y,top}});
svg.innerHTML=`<defs><linearGradient id="met" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--m1)"/><stop offset=".5" style="stop-color:var(--m3)"/><stop offset="1" style="stop-color:var(--m1)"/></linearGradient>${pats}</defs>`
+S[0][0]+S[1][0]+S[0][1]+S[1][1]+box(-160,-160,320,320,0,26,"pkg")+box(-150,-150,300,300,26,4,"die")+`<g transform="${flat(30)}">${die}</g>`
+mods.map(()=>`<g class="mod"><polygon/><polygon/><g>`+`</g></g>`).join("")+S[2][1]+S[3][1]+S[2][0]+S[3][0]+`<text text-anchor="middle" y="-212">AJ</text>`;
const els=$$(".chip .mod").map((g,i)=>{g.lastChild.innerHTML=mods[i].top;return g});
let sel=-1,lift=Array(8).fill(0),last=-1;
function draw(t){const act=sel>=0?sel:still?0:(t/900|0)%8;
mods.forEach(({x,y},i)=>{lift[i]+=((i===act?34:0)-lift[i])*(still?1:.14);const z=34+lift[i],X=x+107,Y=y+56,[a,b,top]=els[i].children;
a.setAttribute("points",[P(x,Y,30),P(X,Y,30),P(X,Y,z),P(x,Y,z)].join(" "));b.setAttribute("points",[P(X,y,30),P(X,Y,30),P(X,Y,z),P(X,y,z)].join(" "));
top.setAttribute("transform",flat(z));els[i].classList.toggle("hit",i===act)});
if(act!==last){items.forEach((l,i)=>l.classList.toggle("on",i===act));last=act}if(!still)requestAnimationFrame(draw)}
items.forEach((li,i)=>{const on=()=>{sel=i;if(still)draw(0)},off=()=>{sel=-1;if(still)draw(0)};li.onpointerenter=li.onfocus=on;li.onpointerleave=li.onblur=off});
draw(0);

addEventListener("scroll",()=>{const m=r.scrollHeight-innerHeight;$("#progress").style.transform=`scaleX(${m?scrollY/m:0})`},{passive:true});
if(!still){r.classList.add("js");const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}));
$$(".block>h2,.skills>div,.proj,footer>h2").forEach(el=>{el.classList.add("rv");io.observe(el.tagName==="H2"?el.parentElement:el)});
$$(".block,footer").forEach(s=>new IntersectionObserver(([e],o)=>{if(e.isIntersecting){s.querySelector("h2")?.classList.add("in");o.disconnect()}}).observe(s))}
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$("nav a").forEach(a=>a.classList.toggle("on",a.hash==="#"+e.target.id))}),{rootMargin:"-40% 0px -55% 0px"});
$$("section.block,footer").forEach(s=>spy.observe(s));
const th=["neon","violet","copper"];$("#theme").onclick=()=>r.dataset.theme=th[(th.indexOf(r.dataset.theme||"neon")+1)%3];
