{
const L=[
{n:'Gentle water',A:[[1,0],[0,-1]],a0:30,intro:'The water here is calm. Find all the calm lines. Then tap “I found them all”. Need help? Tap Float leaves or Show twist.',lesson:'There were two calm lines, at right angles. One pulls the log. One pushes it together.'},
{n:'The bend',A:[[0,1],[1,0]],a0:10,intro:'The river turns here. The calm lines may be tilted.',lesson:'Calm lines can be tilted. The water decides where they go.'},
{n:'Where a stream joins',A:[[2,1],[0,-1]],a0:60,intro:'A small stream joins the river here. The water is a bit lopsided.',lesson:'Calm lines don’t always make a right angle.'},
{n:'Fast and slow water',A:[[0,1],[0,0]],a0:50,intro:'Here, fast water runs next to slow water.',lesson:'There was only one calm line. The water did not push along it at all.'},
{n:'The whirlpool',A:[[0,-1],[1,0]],a0:40,intro:'A whirlpool! Can you find a calm line here?',lesson:'A whirlpool has no calm lines. Every log spins. So we build around it.'}
];
const SX=window.SFX||{},sfx=k=>{try{SX[k]&&SX[k]()}catch(e){}};const D=Math.PI/180,$=id=>document.getElementById(id);
const mul=(A,x,y)=>[A[0][0]*x+A[0][1]*y,A[1][0]*x+A[1][1]*y];
const md=a=>((a%180)+180)%180;
const adiff=(a,b)=>{const d=Math.abs(md(a)-md(b));return Math.min(d,180-d)};
const fmt=l=>{const r=Math.round(l*10)/10;return r>0?'+'+r:(r<0?'−'+Math.abs(r):'0')};
const num=n=>n<0?'−'+Math.abs(n):String(n);
function eig(A){const a=A[0][0],b=A[0][1],c=A[1][0],d=A[1][1],tr=a+d,dt=a*d-b*c,ds=tr*tr-4*dt;if(ds<-1e-9)return[];const r=Math.sqrt(Math.max(ds,0));const ls=ds>1e-9?[(tr+r)/2,(tr-r)/2]:[tr/2];return ls.map(l=>{let v;if(Math.abs(b)>1e-9)v=[b,l-a];else if(Math.abs(c)>1e-9)v=[l-d,c];else v=Math.abs(a-l)<1e-9?[1,0]:[0,1];const g=md(Math.atan2(v[1],v[0])/D);return{ang:g,lam:l,ux:Math.cos(g*D),uy:Math.sin(g*D)}}).sort((p,q)=>q.lam-p.lam)}
function nrm(A){let m=0;for(let i=0;i<180;i++){const w=mul(A,Math.cos(i*D),Math.sin(i*D));m=Math.max(m,Math.hypot(w[0],w[1]))}return m||1}
let S={scr:'intro',lv:0,found:[],miss:0,ang:30,stars:[0,0,0,0,0],built:[0,0,0,0,0],quiz:null,tw:false};
const GR=L.map(l=>eig(l.A).length),TOT=GR.reduce((a,b)=>a+b,0),ROCKS=2*L.reduce((a,l)=>a+eig(l.A).filter(e=>e.lam>.05).length,0);
let A=L[0].A,E=[],N=1,leaves=null,anim=null,placing=null,fresh=1,rsT=0,pulse=0,W=0,U=0,last=0,clock=0,mood={k:'idle',t:0,d:0};
const setMood=(k,d)=>{mood={k,t:0,d}};
const P=[],cv=$('cv'),ctx=cv.getContext('2d'),pool=$('pool');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function twist(th){const v=[Math.cos(th*D),Math.sin(th*D)],w=mul(A,v[0],v[1]),wl=Math.hypot(w[0],w[1]);if(wl<1e-6*N)return{phi:0,lam:0,cross:0};const dot=v[0]*w[0]+v[1]*w[1];return{phi:Math.acos(Math.min(1,Math.abs(dot)/wl))/D,lam:dot,cross:v[0]*w[1]-v[1]*w[0]}}
function newP(r){const life=2+Math.random()*2.5;return{x:(Math.random()*2-1)*3.3,y:(Math.random()*2-1)*3.3,age:r?Math.random()*life:0,life}}
function setLevel(i){S.lv=i;A=L[i].A;E=eig(A);N=nrm(A);P.length=0;for(let k=0;k<120;k++)P.push(newP(true))}
function say(t){$('msg').textContent=t}
function show(v){S.scr=v;['intro','play','quiz','done','end'].forEach(k=>{$('v'+k[0].toUpperCase()+k.slice(1)).hidden=k!==v});const edge=v==='intro'||v==='end';$('math').hidden=edge;$('rstRow').hidden=edge;$('key').hidden=!(v==='play'||v==='quiz');rsReset()}
function setAngle(a){S.ang=md(Math.round(a));$('ang').value=S.ang;$('angV').textContent=S.ang+'°';const t=twist(S.ang),ok=t.phi<=3;$('twV').textContent=Math.round(t.phi)+'°';const f=$('twF');f.style.width=Math.max(2,t.phi/90*100)+'%';f.style.background=ok?'var(--ok)':'var(--bad)';cv.setAttribute('aria-label',`Log at ${S.ang} degrees, twist ${Math.round(t.phi)} degrees`)}
function dam(){S.built[S.lv]=S.found.length;const have=S.built.reduce((a,b)=>a+b,0);$('damN').textContent=`${have} of ${TOT} logs`;$('damBar').innerHTML=GR.map((n,li)=>n?`<span class="dg">${Array.from({length:n},(_,j)=>`<i class="${j<S.built[li]?'on':''}${S.newSlot&&S.newSlot[0]===li&&S.newSlot[1]===j?' new':''}"></i>`).join('')}</span>`:'').join('');$('dam').setAttribute('aria-label',`Dam progress: ${have} of ${TOT} logs`);S.newSlot=null}
function upd(){$('pLvl').textContent=`Part ${S.lv+1} of 5`;dam();$('pMiss').textContent=`Mistakes: ${S.miss}`;$('lvlName').textContent=L[S.lv].n;
const fl=S.found.length?'<ul>'+S.found.map(i=>`<li>Calm line at ${Math.round(E[i].ang)}°: λ = ${fmt(E[i].lam)}</li>`).join('')+'</ul>':'<p>No calm lines found yet.</p>';
$('mathBody').innerHTML=`<p>The water here moves like this matrix <i>A</i>:</p><div class="mat">${A.flat().map(n=>`<span>${num(n)}</span>`).join('')}</div><p>A log pointing along <i>v</i> is pushed by <i>A·v</i>. If <i>A·v</i> points straight along <i>v</i> (or is zero), the log can’t spin. Then <i>v</i> is an eigenvector, and <i>A·v = λ·v</i>. The number λ is the eigenvalue.</p>${fl}`}
function startLevel(i){setLevel(i);S.found=[];S.miss=0;S.quiz=null;leaves=null;anim=null;scene=null;placing=null;fresh=1;showTw(false);setMood('idle',0);setAngle(L[i].a0);show('play');say(L[i].intro);upd()}
const splash=['Splash! The water spun your log away.','Oops! The arrows were not straight along the log.','The water turned the log, and it floated off.'];
function drop(){if(S.scr!=='play'||anim||placing)return;const t=twist(S.ang);let bi=-1,bd=99;E.forEach((e,i)=>{const d=adiff(e.ang,S.ang);if(d<bd){bd=d;bi=i}});
if(t.phi<=3&&bi>=0&&bd<=8){if(S.found.includes(bi)){say('You already put a log on this calm line. Find a different one!');return}S.quiz={i:bi,ans:null};pulse=1;
[...$('opts').children].forEach(b=>{b.style.borderColor='';b.disabled=false});$('qFb').hidden=true;$('bCont').hidden=true;show('quiz');say('It stays still! You found a calm line.');setMood('happy',1.4);sfx('success')}
else{S.miss++;anim={th:S.ang,t:0};say(splash[(S.miss-1)%3]);setMood('sad',1.6);sfx('splash');upd()}}
function answer(k,btn){if(!S.quiz||S.quiz.ans!==null)return;const e=E[S.quiz.i],c=e.lam>.05?1:(e.lam<-.05?-1:0),ok=k===c;S.quiz.ans=k;if(!ok)S.miss++;setMood(ok?'happy':'sad',1.4);sfx(ok?'right':'wrong');
const mean={'1':'The water pulls the log’s ends apart. So we add rocks to hold it.','-1':'The water pushes the log’s ends together. That holds the log tight.','0':'The water does not push along the log. It just floats.'}[String(c)];
const why=c===1?'The arrows point away from the log. ':(c===-1?'The arrows point into the log. ':'There are no arrows, so there is no push. ');
[...$('opts').children].forEach(b=>{b.disabled=true;if(+b.dataset.k===c)b.style.borderColor='var(--ok)';else if(b===btn)b.style.borderColor='var(--bad)'});
const fb=$('qFb');fb.textContent=(ok?'Yes! ':'Not quite. '+why)+mean+` In maths, this number is called the eigenvalue: λ = ${fmt(e.lam)}.`;fb.hidden=false;$('bCont').hidden=false;upd()}
function cont(){if(!S.quiz||placing)return;const i=S.quiz.i;S.found.push(i);S.quiz=null;placing={i,t:0};fresh=0;show('play');say('Watch: your log moves into the dam.')}
function placed(){const e=E[placing.i];placing=null;sfx('thunk');S.newSlot=[S.lv,S.found.length-1];upd();let a=e.ang+60;for(const d of[60,80,100,40,120,30]){const c=e.ang+d;if(E.every(q=>adiff(q.ang,c)>=25)){a=c;break}}setAngle(a);fresh=0;setMood('happy',1.2);say('Great! That log is now part of the dam. Here is a new log. Find another calm line, or tap “I found them all”.')}
function noMore(){if(S.scr!=='play'||placing)return;if(S.found.length===E.length){const st=S.miss===0?3:(S.miss<=2?2:1);S.stars[S.lv]=Math.max(S.stars[S.lv],st);$('stars').innerHTML=[0,1,2].map(i=>`<span class="${i<st?'':'off'}">★</span>`).join('');$('stars').setAttribute('aria-label',st+' stars out of 3');$('lesson').textContent=L[S.lv].lesson;$('bNext').textContent=S.lv<4?'Next part':'See the finished dam';show('done');setMood('happy',2.6);startScene(S.lv);say(E.length?'This part of the dam is done. Thank you!':'Smart! There are no calm lines here. We build the dam around the whirlpool.')}
else{S.miss++;setMood('sad',1.4);sfx('wrong');say('Not yet! There is still a calm line here. Keep looking.');upd()}}
function showTw(v){S.tw=v;$('meter').hidden=!v;const b=$('bTw');b.textContent=v?'Hide twist':'Show twist';b.setAttribute('aria-pressed',String(v))}
function hint(){if(S.scr!=='play')return;const cols=['#7cc35a','#a8d65a','#f2b134','#e07a3a'],F=[];for(let i=0;i<16;i++){const a=i*Math.PI/8+.11+Math.random()*.12,r=2.6+Math.random()*.5;F.push({x:r*Math.cos(a),y:r*Math.sin(a),c:cols[i%4],tr:[],h:a,out:false})}leaves={t:0,L:F};sfx('rustle');if(RM){for(let k=0;k<200;k++)stepLeaves(1/30)}say('Watch the leaves. Their paths show where the calm lines are.')}
function stepLeaves(dt){const K=.9/N;for(const f of leaves.L){if(f.out)continue;const v=mul(A,f.x,f.y);f.x+=v[0]*K*dt;f.y+=v[1]*K*dt;if(Math.hypot(v[0],v[1])>1e-4)f.h=Math.atan2(v[1],v[0]);f.tr.push(f.x,f.y);if(f.tr.length>600)f.tr.splice(0,2);if(Math.abs(f.x)>3.4||Math.abs(f.y)>3.4)f.out=true}}
function end(){setMood('happy',3);startScene('all');$('lessons').innerHTML=L.map(l=>`<li><b>${l.n}:</b> ${l.lesson}</li>`).join('');show('end');say('Thank you! Our dam is finished. My family is safe for winter!')}
function resize(){W=cv.clientWidth;if(!W)return;const r=Math.min(devicePixelRatio||1,2);cv.width=W*r;cv.height=W*r;ctx.setTransform(r,0,0,r,0,0);U=W/6.6}
const ro=new ResizeObserver(resize);ro.observe(pool);
const sx=x=>W/2+x*U,sy=y=>W/2-y*U;
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches};
function rr(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h)}
function arrow(x1,y1,x2,y2,col){const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy);if(l<5)return;const ux=dx/l,uy=dy/l,h=Math.min(11,l*.5);const path=()=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.moveTo(x2-ux*h-uy*h*.6,y2-uy*h+ux*h*.6);ctx.lineTo(x2,y2);ctx.lineTo(x2-ux*h+uy*h*.6,y2-uy*h-ux*h*.6)};ctx.lineCap='round';ctx.lineJoin='round';path();ctx.strokeStyle='rgba(0,20,30,.45)';ctx.lineWidth=6;ctx.stroke();path();ctx.strokeStyle=col;ctx.lineWidth=3;ctx.stroke()}
function log(x,y,th,len,al){const Lp=len*U,h=Math.max(10,.3*U);ctx.save();ctx.globalAlpha=al;ctx.translate(x,y);ctx.rotate(-th*D);rr(-Lp/2+3,-h/2+5,Lp,h,h/2);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fill();const g=ctx.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#c08043');g.addColorStop(1,'#6b3c15');rr(-Lp/2,-h/2,Lp,h,h/2);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#4a280c';ctx.lineWidth=1.5;ctx.stroke();ctx.strokeStyle='rgba(60,30,8,.55)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-Lp*.35,-h*.15);ctx.lineTo(Lp*.08,-h*.15);ctx.moveTo(-Lp*.1,h*.18);ctx.lineTo(Lp*.36,h*.18);ctx.stroke();ctx.beginPath();ctx.ellipse(Lp/2-h*.2,0,h*.24,h*.46,0,0,Math.PI*2);ctx.fillStyle='#e8c08c';ctx.fill();ctx.strokeStyle='#a8743f';ctx.stroke();ctx.beginPath();ctx.ellipse(Lp/2-h*.2,0,h*.1,h*.22,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
function pad(x,y,a){const X=sx(x),Y=sy(y),r=.32*U;ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.arc(X+3,Y+4,r,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(X,Y);ctx.arc(X,Y,r,a+.35,a+Math.PI*2-.35);ctx.closePath();ctx.fillStyle='#3f9b4f';ctx.fill();ctx.strokeStyle='#6cc479';ctx.lineWidth=1.5;ctx.stroke()}
function label(t,x,y,col){ctx.font='700 15px Nunito, system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,25,35,.75)';ctx.strokeText(t,x,y);ctx.fillStyle=col;ctx.fillText(t,x,y)}
function ell(x,y,rx,ry,rot,col){ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()}
function home(){const R=1.45*U,H=W;ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.arc(0,H,R+6,-Math.PI/2,0);ctx.lineTo(0,H);ctx.fill();ctx.fillStyle='#9a7446';ctx.beginPath();ctx.arc(0,H,R,-Math.PI/2,0);ctx.lineTo(0,H);ctx.fill();ctx.fillStyle='#5f9e46';ctx.beginPath();ctx.arc(0,H,R-7,-Math.PI/2,0);ctx.lineTo(0,H);ctx.fill();
const lx=.34*U,ly=H-.5*U;ell(lx,ly,.55*U,.44*U,0,'#5b3c1f');let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;ctx.lineCap='round';for(let i=0;i<14;i++){const a=rnd()*Math.PI,r=rnd()*.35*U,x=lx+Math.cos(a+1)*r*.9,y=ly-Math.sin(a)*r*.7,l=(.25+rnd()*.25)*U,t=(rnd()-.5)*1.6;ctx.strokeStyle=i%3?'#8c6238':'#3e2510';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x-Math.cos(t)*l/2,y-Math.sin(t)*l/2);ctx.lineTo(x+Math.cos(t)*l/2,y+Math.sin(t)*l/2);ctx.stroke()}
beaver(1.05*U,H-.24*U,.38*U)}
function beaver(bx,by,s){const k=mood.k,mv=!RM,hop=k==='happy'&&mv?Math.abs(Math.sin(mood.t*9))*.55*s:0,br=mv?1+.03*Math.sin(clock*2.2):1,sad=k==='sad';
ell(bx,by+.05*s,.95*s,.16*s,0,'rgba(0,0,0,.22)');by-=hop;
ell(bx+.8*s,by-.18*s,.72*s,.28*s,-.45,'#3d2410');ctx.strokeStyle='#5a3818';ctx.lineWidth=1;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(bx+(.55+i*.25)*s,by-.05*s);ctx.lineTo(bx+(.85+i*.25)*s,by-.38*s);ctx.stroke()}
ell(bx-.38*s,by,.3*s,.14*s,0,'#5e3412');ell(bx+.38*s,by,.3*s,.14*s,0,'#5e3412');
ell(bx,by-.85*s*br,.78*s,.9*s*br,0,'#8a5226');ell(bx,by-.72*s*br,.48*s,.6*s*br,0,'#c99a68');
const up=k==='happy',think=k==='think';for(const d of[-1,1]){if(think&&d===1)ell(bx+.38*s,by-1.35*s,.14*s,.36*s,-.85,'#73421c');else ell(bx+d*(up?.72:.56)*s,by-(up?1.5:1)*s,.16*s,.32*s,d*(up?.9:.4),'#73421c')}
const hy=by-(sad?1.85:1.95)*s*br;ell(bx-.47*s,hy-.5*s,.17*s,.17*s,0,'#5e3412');ell(bx+.47*s,hy-.5*s,.17*s,.17*s,0,'#5e3412');ell(bx-.47*s,hy-.5*s,.08*s,.08*s,0,'#c98b4e');ell(bx+.47*s,hy-.5*s,.08*s,.08*s,0,'#c98b4e');
ell(bx,hy,.62*s,.6*s,0,'#8a5226');ell(bx,hy+.2*s,.35*s,.26*s,0,'#d1a473');ell(bx,hy+.07*s,.13*s,.09*s,0,'#2a160a');
ctx.fillStyle='#fffdf6';ctx.fillRect(bx-.1*s,hy+.33*s,.09*s,.19*s);ctx.fillRect(bx+.01*s,hy+.33*s,.09*s,.19*s);if(think)ell(bx+.28*s,hy+.42*s,.12*s,.1*s,0,'#73421c');
ctx.strokeStyle='#1a1008';ctx.fillStyle='#1a1008';ctx.lineWidth=Math.max(1.5,.07*s);ctx.lineCap='round';const blink=mv&&clock%4.2<.12;
for(const d of[-1,1]){const ex=bx+d*.23*s+(think?.04*s:0),ey=hy-.15*s-(think?.05*s:0);ctx.beginPath();if(up){ctx.arc(ex,ey+.05*s,.09*s,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}else if(blink){ctx.moveTo(ex-.08*s,ey);ctx.lineTo(ex+.08*s,ey);ctx.stroke()}else{ctx.arc(ex,ey,.075*s,0,Math.PI*2);ctx.fill();if(sad){ctx.beginPath();ctx.moveTo(ex-d*.13*s,ey-.22*s);ctx.lineTo(ex+d*.05*s,ey-.15*s);ctx.stroke()}}}
if(sad){const ty=hy+(mv?(mood.t*.8%.6):.2)*s;ell(bx+.3*s,ty,.06*s,.1*s,0,'#7cc8f0')}
if(up){const a=Math.max(0,1-mood.t/Math.max(mood.d,.1));ctx.fillStyle=`rgba(255,207,51,${a.toFixed(3)})`;for(const[dx,dy]of[[-1,-2.6],[1.1,-2.4],[1.4,-1.5]]){const x=bx+dx*s,y=hy+(dy+2)*s,r=.16*s;ctx.beginPath();ctx.moveTo(x,y-r*2);ctx.lineTo(x+r*.5,y-r*.5);ctx.lineTo(x+r*2,y);ctx.lineTo(x+r*.5,y+r*.5);ctx.lineTo(x,y+r*2);ctx.lineTo(x-r*.5,y+r*.5);ctx.lineTo(x-r*2,y);ctx.lineTo(x-r*.5,y-r*.5);ctx.closePath();ctx.fill()}}}
const lcol=l=>l>.05?'#ffcf33':(l<-.05?'#ff6b4a':'#eef3ef');
let scene=null;
const POS=L.map(l=>eig(l.A).filter(e=>e.lam>.05).length),offL=li=>GR.slice(0,li).reduce((a,b)=>a+b,0),offR=li=>2*POS.slice(0,li).reduce((a,b)=>a+b,0);
const cl=v=>Math.max(0,Math.min(1,v)),ez=p=>p<.5?2*p*p:1-((2-2*p)**2)/2,eb=p=>{const c=1.4,u=p-1;return 1+(c+1)*u*u*u+c*u*u};
function startScene(m){const LG=[],RK=[],all=m==='all',gap=all?.42:.55;let k=0,q=0;
for(let li=0;li<5;li++)for(let j=0;j<S.built[li];j++){const nw=all||li===m;LG.push({s:offL(li)+j,t0:nw?.4+(k++)*gap:-1,snd:RM})}
const tr=.4+k*gap+.3;
for(let li=0;li<5;li++)if(GR[li]&&S.built[li]===GR[li])for(let j=0;j<2*POS[li];j++){const nw=all||li===m;RK.push({s:offR(li)+j,t0:nw?tr+(q++)*.3:-1,snd:RM})}
const have=S.built.reduce((a,b)=>a+b,0);scene={m,t:RM?99:0,L:LG,R:RK,f0:all?0:(have-k)/TOT,f1:have/TOT,te:tr+q*.3+.4,have,cheer:false};
cv.setAttribute('aria-label',`Side view of the beaver dam: ${have} of ${TOT} logs and ${RK.length} rocks`)}
function slotXY(i,r,xd,bed){const rows=[4,3,2,1];let k=0;while(k<rows.length-1&&i>=rows[k]){i-=rows[k];k++}return[xd+(i-(rows[k]-1)/2)*2*r,bed-r-k*1.73*r]}
const RP=[[-4.3,-.45],[-3.4,-.3],[4.3,-.45],[3.4,-.3],[-1,-3.25],[1,-3.25]];
function logEnd(x,y,r,rot){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle='#b67a43';ctx.fill();ctx.lineWidth=.16*r;ctx.strokeStyle='#5e3412';ctx.stroke();ctx.beginPath();ctx.arc(x,y,.66*r,0,Math.PI*2);ctx.fillStyle='#dcae78';ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='#b88a55';ctx.stroke();ctx.beginPath();ctx.arc(x,y,.36*r,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(rot)*.6*r,y+Math.sin(rot)*.6*r);ctx.strokeStyle='#8a5a2e';ctx.lineWidth=1.5;ctx.stroke();ctx.beginPath();ctx.arc(x,y,.08*r,0,Math.PI*2);ctx.fillStyle='#8a5a2e';ctx.fill()}
function rock(x,y,r){ell(x,y,.5*r,.4*r,0,'#6c7378');ell(x-.05*r,y-.06*r,.44*r,.32*r,0,'#8b9297');ell(x-.18*r,y-.16*r,.14*r,.08*r,-.4,'#b9c0c5')}
function backdrop(dk,bed){let g=ctx.createLinearGradient(0,0,0,bed);g.addColorStop(0,dk?'#0d2233':'#9fd4ec');g.addColorStop(1,dk?'#1d3d52':'#e2f3f8');ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
ctx.fillStyle=dk?'#21402c':'#8cc277';ctx.beginPath();ctx.moveTo(0,.5*W);ctx.quadraticCurveTo(.25*W,.38*W,.5*W,.47*W);ctx.quadraticCurveTo(.75*W,.55*W,W,.43*W);ctx.lineTo(W,bed);ctx.lineTo(0,bed);ctx.fill();
for(const[x,y,s]of[[.08,.45,1],[.34,.42,.8],[.86,.44,.9]]){ctx.fillStyle='#6b4423';ctx.fillRect(x*W-.01*W,y*W,.02*W,.06*W*s);ell(x*W,y*W-.01*W,.055*W*s,.06*W*s,0,dk?'#2c5a35':'#4f9a4a');ell(x*W-.03*W*s,y*W+.01*W,.035*W*s,.035*W*s,0,dk?'#24492c':'#3f8a3c')}}
function drawScene(){const sc=scene,t=sc.t,dk=dark(),r=.062*W,xd=.58*W,bed=.82*W;backdrop(dk,bed);
const lx=.18*W,rx=.12*W,ry=.27*W;ell(lx,bed,rx,ry,0,'#5b3c1f');let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;ctx.lineCap='round';for(let i=0;i<22;i++){const a=rnd()*Math.PI,q=rnd()*.85,px=lx+Math.cos(a)*rx*q,py=bed-Math.sin(a)*ry*q,l=(.04+rnd()*.04)*W,tt=(rnd()-.5)*2;ctx.strokeStyle=i%3?'#8c6238':'#3e2510';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px-Math.cos(tt)*l/2,py-Math.sin(tt)*l/2);ctx.lineTo(px+Math.cos(tt)*l/2,py+Math.sin(tt)*l/2);ctx.stroke()}
const f=sc.f0+(sc.f1-sc.f0)*ez(cl((t-.5)/Math.max(.1,sc.te-.5))),yL=bed-.35*r-f*2.9*r;
ctx.globalAlpha=.86;ctx.fillStyle=dk?'#1d5f78':'#3a9cc0';ctx.fillRect(0,yL,xd,bed-yL);ctx.fillRect(xd,bed-.35*r,W-xd,.35*r);ctx.globalAlpha=1;ctx.strokeStyle='#cdeefa';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,yL);ctx.lineTo(xd,yL);ctx.stroke();
ctx.fillStyle=dk?'#3e2d1d':'#7a5a3a';ctx.fillRect(0,bed,W,W-bed);ctx.fillStyle=dk?'#2f2216':'#5f4529';ctx.fillRect(0,bed,W,3);
ctx.fillStyle='#8a6a44';ctx.beginPath();ctx.moveTo(.82*W,bed);ctx.quadraticCurveTo(.9*W,bed-1.2*r,W,bed-1.4*r);ctx.lineTo(W,W);ctx.lineTo(.82*W,W);ctx.fill();ctx.strokeStyle=dk?'#2f5a36':'#6fae55';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(.83*W,bed-.1*r);ctx.quadraticCurveTo(.9*W,bed-1.2*r,W,bed-1.4*r);ctx.stroke();
const pl=sc.L.map(o=>{const p=o.t0<0?1:cl((t-o.t0)/.5),[x,y]=slotXY(o.s,r,xd,bed);return{p,x,y:y-(1-eb(p))*(y+2*r),rot:(1-p)*6+o.s}}).filter(o=>o.p>0);
for(const o of pl)if(o.p>=1){ctx.beginPath();ctx.arc(o.x,o.y,1.14*r,0,Math.PI*2);ctx.fillStyle='#4a3118';ctx.fill()}
for(const o of pl)logEnd(o.x,o.y,r,o.rot);
for(const o of sc.R){const p=o.t0<0?1:cl((t-o.t0)/.4);if(p<=0)continue;const[a,b]=RP[o.s%RP.length],tx=xd+a*r,ty=bed+b*r;rock(tx,ty-(1-eb(p))*(ty+r),r)}
beaver(.905*W,bed-.75*r,.8*r);
const done=sc.have>=TOT,tx=done?`Dam complete: ${TOT} logs, ${sc.R.length} rocks`:`Dam: ${sc.have} of ${TOT} logs`;ctx.font='700 15px Nunito, system-ui, sans-serif';const tw=ctx.measureText(tx).width+20;rr(10,10,tw,30,15);ctx.fillStyle='rgba(0,25,35,.62)';ctx.fill();ctx.fillStyle=done?'#ffd86b':'#ffffff';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(tx,20,25)}
function drawIntro(){const dk=dark(),mv=!RM,tt=mv?clock:0,gy=.86*W;
let g=ctx.createLinearGradient(0,0,0,gy);g.addColorStop(0,dk?'#1a1f3d':'#ffd29e');g.addColorStop(1,dk?'#3a2f4f':'#fff1d6');ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
if(dk){ctx.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<16;i++){ctx.beginPath();ctx.arc((i*97%100)/100*W,(i*53%45)/100*W,1.3,0,Math.PI*2);ctx.fill()}ell(.12*W,.12*W,.045*W,.045*W,0,'#f4efd8')}else ell(.12*W,.13*W,.06*W,.06*W,0,'#ffbf5e');
ctx.fillStyle=dk?'#2b3b3a':'#ecc98c';ctx.beginPath();ctx.moveTo(0,.62*W);ctx.quadraticCurveTo(.3*W,.52*W,.6*W,.6*W);ctx.quadraticCurveTo(.85*W,.66*W,W,.58*W);ctx.lineTo(W,gy);ctx.lineTo(0,gy);ctx.fill();
for(const[x,k,c]of[[.07,1,'#e07a3a'],[.92,1.15,'#f2b134'],[.79,.75,'#c9532b']]){const X=x*W;ctx.fillStyle='#6b4423';ctx.fillRect(X-.012*W*k,gy-.2*W*k,.024*W*k,.2*W*k);const cc=dk?'#7a4a2a':c;ell(X,gy-.24*W*k,.09*W*k,.1*W*k,0,cc);ell(X-.05*W*k,gy-.19*W*k,.06*W*k,.06*W*k,0,cc);ell(X+.05*W*k,gy-.2*W*k,.06*W*k,.06*W*k,0,cc)}
ctx.fillStyle=dk?'#2f4a33':'#7fb069';ctx.fillRect(0,gy,W,W-gy);ctx.fillStyle=dk?'#27402b':'#6a9c57';ctx.fillRect(0,gy,W,4);
const LC=['#e07a3a','#f2b134','#c9532b','#d9a13b'];for(let i=0;i<10;i++){const sp=.05+(i%4)*.012,y=((i*.11+tt*sp)%1.1-.05)*W,x=((i*.173)%1)*W+Math.sin(tt*1.2+i)*12;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(tt*2+i)*.8);ell(0,0,.018*W,.009*W,0,LC[i%4]);ctx.restore()}
beaver(.3*W,.93*W,.2*W);
const bob=mv?Math.sin(tt*1.4)*4:0,cx=.68*W,cy=.24*W+bob;
[[.44,.44,.014],[.49,.395,.021],[.54,.355,.028]].forEach(([x,y,q],i)=>{const a=mv?.5+.5*Math.max(0,Math.sin(tt*3-i*.9)):1;ctx.fillStyle=`rgba(255,255,255,${a.toFixed(2)})`;ctx.beginPath();ctx.arc(x*W,y*W+bob,q*W,0,Math.PI*2);ctx.fill()});
ctx.fillStyle='rgba(255,255,255,.96)';for(const[x,y,q]of[[-.14,.02,.075],[-.07,-.05,.085],[.03,-.07,.09],[.12,-.03,.08],[.15,.04,.065],[.05,.06,.085],[-.07,.06,.075]]){ctx.beginPath();ctx.arc(cx+x*W,cy+y*W,q*W,0,Math.PI*2);ctx.fill()}
const ph=(tt%1.6)/1.6,idx=mv?Math.floor(tt/1.6)%4:0,al=mv?Math.min(1,ph*6,(1-ph)*6):1,q=(x,y,sz)=>{ctx.font=`800 ${Math.round(sz*W)}px "Baloo 2", system-ui, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#7a4518';ctx.fillText('?',x,y)};
ctx.save();ctx.globalAlpha=al;
if(idx===0)q(cx,cy+.005*W,.15);
else if(idx===1){ctx.save();ctx.translate(cx-.03*W,cy);ctx.rotate(-.3);rr(-.08*W,-.02*W,.16*W,.04*W,.02*W);ctx.fillStyle='#a86b34';ctx.fill();ctx.strokeStyle='#5e3412';ctx.lineWidth=1.5;ctx.stroke();ell(.07*W,0,.012*W,.018*W,0,'#e8c08c');ctx.restore();q(cx+.1*W,cy,.08)}
else if(idx===2){ctx.strokeStyle='#3a9cc0';ctx.lineWidth=3;ctx.lineCap='round';for(let j=0;j<3;j++){ctx.beginPath();for(let x=-.1;x<=.06;x+=.01){const X=cx+x*W,Y=cy+(j-1)*.03*W+Math.sin(x*60+tt*4)*.008*W;x<=-.1?ctx.moveTo(X,Y):ctx.lineTo(X,Y)}ctx.stroke()}q(cx+.1*W,cy,.08)}
else{ctx.strokeStyle='#f2b134';ctx.lineWidth=2.5;ctx.lineCap='round';for(let j=0;j<7;j++){const a=-Math.PI+j*Math.PI/6;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*.065*W,cy-.01*W+Math.sin(a)*.065*W);ctx.lineTo(cx+Math.cos(a)*.085*W,cy-.01*W+Math.sin(a)*.085*W);ctx.stroke()}ell(cx,cy-.01*W,.045*W,.045*W,0,'#ffd23f');ctx.fillStyle='#9aa0a6';ctx.fillRect(cx-.018*W,cy+.03*W,.036*W,.025*W)}
ctx.restore()}
function draw(){if(!W)return;if(S.scr==='intro'){drawIntro();return}if(scene&&(S.scr==='done'||S.scr==='end')){drawScene();return}const dk=dark(),g=ctx.createLinearGradient(0,0,0,W);g.addColorStop(0,dk?'#16526a':'#2a8fae');g.addColorStop(1,dk?'#0c3446':'#17647f');ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
const K=.6/N;ctx.lineCap='round';
if(RM){for(let x=-2.5;x<=2.5;x++)for(let y=-2.5;y<=2.5;y++){const v=mul(A,x,y),s=.3/N;arrow(sx(x),sy(y),sx(x+v[0]*s),sy(y+v[1]*s),'rgba(255,255,255,.55)')}}
else{ctx.lineWidth=2;for(const p of P){const a=.4*Math.sin(Math.PI*p.age/p.life),v=mul(A,p.x,p.y);ctx.strokeStyle=`rgba(255,255,255,${Math.max(0,a).toFixed(3)})`;ctx.beginPath();ctx.moveTo(sx(p.x),sy(p.y));ctx.lineTo(sx(p.x-v[0]*K*.6),sy(p.y-v[1]*K*.6));ctx.stroke()}}
pad(-2.7,-1.2,.6);pad(1.3,2.75,2.2);pad(2.8,-1.0,4);
for(const i of S.found){const e=E[i],c=lcol(e.lam);ctx.lineCap='butt';ctx.lineWidth=8;ctx.strokeStyle='rgba(0,25,35,.35)';ctx.beginPath();ctx.moveTo(sx(-5*e.ux),sy(-5*e.uy));ctx.lineTo(sx(5*e.ux),sy(5*e.uy));ctx.stroke();ctx.lineWidth=4;ctx.strokeStyle=c;ctx.stroke();
if(placing&&placing.i===i)continue;const cx=sx(2*e.ux),cy=sy(2*e.uy);log(cx,cy,e.ang,1.5,1);
if(e.lam>.05){for(const s of[-1,1]){const rx=sx(2*e.ux+s*.8*e.ux-.28*e.uy),ry=sy(2*e.uy+s*.8*e.uy+.28*e.ux);ctx.fillStyle='#7f878c';ctx.beginPath();ctx.arc(rx,ry,.17*U,0,Math.PI*2);ctx.fill();ctx.fillStyle='#b9c0c5';ctx.beginPath();ctx.arc(rx-.05*U,ry-.05*U,.07*U,0,Math.PI*2);ctx.fill()}}
const lx=Math.min(W-36,Math.max(36,sx(-2.3*e.ux)-e.uy*42)),ly=Math.min(W-16,Math.max(16,sy(-2.3*e.uy)-e.ux*26));label('λ = '+fmt(e.lam),lx,ly,c)}
home();
if(leaves){const al=leaves.t>7.5?Math.max(0,(9-leaves.t)/1.5):1;ctx.save();ctx.globalAlpha=al;ctx.lineCap='round';ctx.lineJoin='round';for(const f of leaves.L){const t=f.tr;if(t.length>3){ctx.beginPath();ctx.moveTo(sx(t[0]),sy(t[1]));for(let j=2;j<t.length;j+=2)ctx.lineTo(sx(t[j]),sy(t[j+1]));ctx.strokeStyle='rgba(255,236,170,.8)';ctx.lineWidth=2.5;ctx.stroke()}if(!f.out){const l=.2*U;ctx.save();ctx.translate(sx(f.x),sy(f.y));ctx.rotate(-f.h);ctx.beginPath();ctx.ellipse(0,0,l,l*.45,0,0,Math.PI*2);ctx.fillStyle=f.c;ctx.fill();ctx.strokeStyle='rgba(60,40,10,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-l,0);ctx.lineTo(l*.8,0);ctx.stroke();ctx.restore()}}ctx.restore()}
if(placing){const e=E[placing.i],p=ez(cl(placing.t/.75));log(W/2+(sx(2*e.ux)-W/2)*p,W/2+(sy(2*e.uy)-W/2)*p,e.ang,2.2-.7*p,1)}
const live=['play','quiz'].includes(S.scr);
if(live&&!anim&&!placing){const th=S.ang,v=[Math.cos(th*D),Math.sin(th*D)],p=[1.1*v[0],1.1*v[1]],w=mul(A,p[0],p[1]),k=.85/(N*1.1),fa=ez(cl(fresh/.4));
ctx.save();ctx.globalAlpha=fa;log(W/2,W/2,th,2.2*(.6+.4*fa),1);
for(const s of[1,-1]){const o=[s*v[0],s*v[1]],b=[s*p[0]+.14*o[0],s*p[1]+.14*o[1]],q=[s*w[0]*k,s*w[1]*k],inw=q[0]*o[0]+q[1]*o[1]<0;if(inw)arrow(sx(b[0]-q[0]),sy(b[1]-q[1]),sx(b[0]),sy(b[1]),'#ffffff');else arrow(sx(b[0]),sy(b[1]),sx(b[0]+q[0]),sy(b[1]+q[1]),'#ffffff')}
ctx.restore();const t=twist(th);if(S.tw&&S.scr!=='quiz'){const ok=t.phi<=3,tx='Twist '+Math.round(t.phi)+'°';ctx.font='700 15px Nunito, system-ui, sans-serif';const tw=ctx.measureText(tx).width+20;rr(10,10,tw,30,15);ctx.fillStyle='rgba(0,25,35,.62)';ctx.fill();ctx.fillStyle=ok?'#7ef0b0':'#ffb199';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(tx,20,25)}if(S.tw&&S.scr!=='quiz'&&t.phi>3){const r=.8*U,s0=-th*D,sp=.4+.9*Math.min(t.phi,90)/90,ccw=t.cross>0,e0=ccw?s0-sp:s0+sp;ctx.lineCap='round';ctx.beginPath();ctx.arc(W/2,W/2,r,s0,e0,ccw);ctx.strokeStyle='rgba(0,20,30,.45)';ctx.lineWidth=6;ctx.stroke();ctx.beginPath();ctx.arc(W/2,W/2,r,s0,e0,ccw);ctx.strokeStyle='#ff8a65';ctx.lineWidth=3;ctx.stroke();const ex=W/2+r*Math.cos(e0),ey=W/2+r*Math.sin(e0),tx=ccw?Math.sin(e0):-Math.sin(e0),ty=ccw?-Math.cos(e0):Math.cos(e0);arrow(ex-tx*12,ey-ty*12,ex+tx*2,ey+ty*2,'#ff8a65')}}
if(anim){const a=Math.max(0,1-anim.t/1.3);log(W/2+anim.t*U*1.6,W/2+Math.sin(anim.t*5)*6,anim.th,2.2,a)}
if(pulse>0){ctx.strokeStyle=`rgba(255,207,51,${pulse.toFixed(3)})`;ctx.lineWidth=4;ctx.beginPath();ctx.arc(W/2,W/2,(1.8-pulse*1.1)*U,0,Math.PI*2);ctx.stroke()}}
function frame(ts){const dt=Math.min(.05,last?(ts-last)/1000:0);last=ts;const K=.6/N,R=1.8/N;
if(!RM)for(let i=0;i<P.length;i++){const p=P[i],v=mul(A,p.x,p.y);p.x+=v[0]*K*dt;p.y+=v[1]*K*dt;p.age+=dt;if(p.age>p.life||Math.abs(p.x)>3.4||Math.abs(p.y)>3.4)P[i]=newP(false)}
const spin=th=>{const v=[Math.cos(th*D),Math.sin(th*D)],w=mul(A,v[0],v[1]);return v[0]*w[1]-v[1]*w[0]};
if(leaves){leaves.t+=dt;if(!RM)stepLeaves(dt);if(leaves.t>9)leaves=null}
if(anim){anim.t+=dt;anim.th+=spin(anim.th)*R*3*dt/D+(RM?0:0);if(anim.t>1.3)anim=null}
if(pulse>0)pulse=Math.max(0,pulse-dt*1.3);
if(placing){placing.t+=RM?1:dt;if(placing.t>=.75)placed()}else if(fresh<1)fresh=Math.min(1,fresh+(RM?1:dt));
if(scene){scene.t+=dt;for(const o of scene.L)if(!o.snd&&o.t0>=0&&scene.t>=o.t0+.35){o.snd=true;sfx('thunk')}for(const o of scene.R)if(!o.snd&&o.t0>=0&&scene.t>=o.t0+.28){o.snd=true;sfx('rock')}if(!scene.cheer&&scene.t>scene.te){scene.cheer=true;setMood('happy',scene.f1>=1?3:1.6);sfx(scene.f1>=1?'fanfare':'right')}}
clock+=dt;mood.t+=dt;if(mood.k!=='idle'&&mood.t>mood.d)setMood('idle',0);
draw();requestAnimationFrame(frame)}
let drag=false;
function pt(e){const r=cv.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=-(e.clientY-r.top-r.height/2);if(Math.hypot(x,y)>8)setAngle(Math.atan2(y,x)/D)}
cv.addEventListener('pointerdown',e=>{if(S.scr!=='play'||anim||placing)return;drag=true;cv.setPointerCapture(e.pointerId);pt(e)});
cv.addEventListener('pointermove',e=>{if(drag)pt(e)});
cv.addEventListener('pointerup',()=>{drag=false});cv.addEventListener('pointercancel',()=>{drag=false});
$('ang').addEventListener('input',e=>setAngle(+e.target.value));
$('bMinus').onclick=()=>setAngle(S.ang-1);$('bPlus').onclick=()=>setAngle(S.ang+1);
$('bDrop').onclick=drop;$('bLeaf').onclick=hint;$('bTw').onclick=()=>{if(S.scr!=='play')return;showTw(!S.tw);if(S.tw)say('This shows how much the water turns your log. Make it 0°.')};$('bDone').onclick=noMore;
$('opts').addEventListener('click',e=>{const b=e.target.closest('button');if(b)answer(+b.dataset.k,b)});
$('bCont').onclick=cont;$('bStart').onclick=()=>startLevel(0);
const sndLbl=()=>{const b=$('bSnd'),o=SX.on!==false,l=o?'Sound on':'Sound off';b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${o?'<path d="M16.5 9a4 4 0 0 1 0 6"/><path d="M19 6.5a7.5 7.5 0 0 1 0 11"/>':'<path d="M16 9l5 6M21 9l-5 6"/>'}</svg>`;b.setAttribute('aria-pressed',String(o));b.setAttribute('aria-label',l);b.title=l};sndLbl();
$('bSnd').onclick=()=>{if(SX.toggle)SX.toggle();sndLbl()};
const unlock=()=>{if(SX.unlock)SX.unlock()};document.addEventListener('pointerdown',unlock,{once:true});document.addEventListener('keydown',unlock,{once:true});
function rsReset(){clearTimeout(rsT);const b=$('bRestart');if(b){b.textContent='Restart game';b.dataset.armed=''}}
function goIntro(){setLevel(0);S.found=[];S.miss=0;S.quiz=null;leaves=null;anim=null;scene=null;placing=null;fresh=1;showTw(false);setAngle(30);upd();show('intro');setMood('think',1e9);say('Hmm… how can I build a dam in this river? Will you help me?');window.scrollTo?.({top:0,behavior:'smooth'})}
function restart(){S.stars=[0,0,0,0,0];S.built=[0,0,0,0,0];goIntro()}
$('bRestart').onclick=()=>{const b=$('bRestart');if(b.dataset.armed){restart();return}b.dataset.armed='1';b.textContent='Tap again to restart';clearTimeout(rsT);rsT=setTimeout(rsReset,3000)};
$('bNext').onclick=()=>S.lv<4?startLevel(S.lv+1):end();$('bAgain').onclick=restart;
window.claude?.hot?.snapshot?.(()=>({scr:S.scr==='quiz'?'play':S.scr,lv:S.lv,found:S.found,miss:S.miss,ang:S.ang,stars:S.stars,built:S.built}));
function start(d){d=d||{};if(typeof d.lv==='number'&&d.scr&&d.scr!=='intro'){setLevel(d.lv);S.found=d.found||[];S.miss=d.miss||0;S.stars=d.stars||S.stars;S.built=d.built||S.built;setAngle(d.ang??L[d.lv].a0);upd();if(d.scr==='end')end();else{show('play');say(L[d.lv].intro)}}
else goIntro();
resize();requestAnimationFrame(frame)}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
