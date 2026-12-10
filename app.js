/* ---------- approach details ---------- */
const A=[
 {id:'brute',name:'Brute force',fn:brute,time:'O(n²)',space:'O(1)',steps:[
  'Take one point on the street.',
  'Scan every point to its left and remember the tallest ground.',
  'Scan every point to its right and remember the tallest ground.',
  'Water at this point is the lower of the two walls minus the ground height (never below zero).',
  'Repeat for every point and add it all up.']},
 {id:'divide',name:'Divide and conquer',fn:divide,time:'O(n log n) average, O(n²) worst',space:'O(n)',steps:[
  'Find the tallest point in the range. It acts as a wall that splits the street in two.',
  'On the left, find the tallest ground. Water between it and the wall is that height minus each point.',
  'Do the same on the right side.',
  'Solve the left piece and the right piece again with the same method.',
  'Stop when a piece has fewer than three points.']},
 {id:'dp',name:'Dynamic programming',fn:dp,time:'O(n)',space:'O(n)',steps:[
  'Walk left to right and store the tallest ground seen so far at each point.',
  'Walk right to left and store the tallest ground seen so far at each point.',
  'Walk once more: water is the lower of the two stored values minus the ground.',
  'Each answer is reused instead of rescanned, so no work is repeated.']},
 {id:'greedy',name:'Greedy two pointers',fn:greedy,time:'O(n)',space:'O(1)',steps:[
  'Put one pointer at each end of the street.',
  'The lower end is the limiting wall, because water can never rise above it.',
  'Update that side\'s tallest ground and decide the water there right away.',
  'Move that pointer inward and repeat until the pointers meet.']}
];
const EX={'Classic':'3, 0, 2, 0, 4, 1, 3','Valley':'5, 4, 1, 0, 1, 4, 5','Staircase':'1, 2, 3, 4, 5','Rough road':'4, 1, 3, 0, 2, 5, 0, 3, 1, 6, 2, 4','Random 30':null};
let H=[],R={},cur='brute',SP=1;
const $=id=>document.getElementById(id), r2=x=>Math.round(x*100)/100;

/* ---------- input ---------- */
function parse(t){
  const tk=t.trim().split(/[\s,;]+/).filter(Boolean);
  if(!tk.length) return {e:'Enter some ground heights, for example 3, 0, 2, 0, 4, 1, 3.'};
  for(const x of tk){ if(isNaN(Number(x))) return {e:'"'+x+'" is not a number. Use only digits, separated by commas or spaces.'} }
  const v=tk.map(Number);
  if(v.length<3) return {e:'Enter at least 3 heights. A dip needs higher ground on both sides.'};
  if(v.length>60) return {e:'You entered '+v.length+' heights. Please use 60 or fewer.'};
  if(v.some(x=>x<0)) return {e:'Heights cannot be negative. Enter 0 for the lowest ground.'};
  if(v.some(x=>x>100000)) return {e:'Heights must be 100000 cm or less.'};
  return {v};
}
function run(){
  const p=parse($('inp').value), er=$('err');
  const wd=Number($('wid').value), pm=Number($('pmp').value);
  if(p.e){er.textContent=p.e;er.style.display='block';return}
  if(!(wd>0&&wd<=100)){er.textContent='Road width must be a number between 0 and 100 metres.';er.style.display='block';return}
  if(!(pm>0)){er.textContent='Pump capacity must be more than 0 litres per minute.';er.style.display='block';return}
  er.style.display='none'; H=p.v; R={};
  A.forEach(a=>{const o=a.fn(H); o.total=r2(o.per.reduce((x,y)=>x+y,0)); R[a.id]=o});
  const t=R.brute.total, ok=A.every(a=>R[a.id].total===t&&R[a.id].per.every((x,i)=>Math.abs(x-R.brute.per[i])<1e-9));
  count($('sCm'),t); count($('sL'),r2(t*10*SP));
  document.querySelectorAll('.stats .stat').forEach(e=>{e.classList.remove('fl');void e.offsetWidth;e.classList.add('fl')});
  $('sA').textContent=ok?'4 of 4':'Mismatch'; $('sAt').textContent=ok?'algorithms agree':'check the code';
  panel(); table(); replay();
  const lit=r2(t*10*SP*wd), mins=r2(lit/pm);
  $('pumpOut').innerHTML=lit?'On a road '+wd+' m wide, <b>'+lit+' litres</b> collect. A '+pm+' L/min pump needs about <b>'+mins+' minutes</b> to clear it.'+(SP!==1?' Points are '+SP+' m apart.':''):'No water collects on this street, so no pump is needed.';
}

/* ---------- chart ---------- */
function frames(id,h){
  const n=h.length,w=new Array(n).fill(0),F=[],C1='#fbbf24',C2='#a78bfa';
  const push=o=>{o.w=w.slice();F.push(o)};
  push({note:'Start: no water yet. Press Play steps, or Step to move one move at a time.'});
  if(id==='brute'){
    for(let i=0;i<n;i++){
      const l=Math.max(...h.slice(0,i+1)),r=Math.max(...h.slice(i));
      w[i]=Math.min(l,r)-h[i];
      push({act:[i],lines:[{a:0,b:i,v:l,c:C1},{a:i,b:n-1,v:r,c:C2}],note:'Point '+i+' (ground '+h[i]+'): scan left, tallest is '+l+'. Scan right, tallest is '+r+'. Water = lower wall '+Math.min(l,r)+' minus ground '+h[i]+' = '+r2(w[i])+' cm.'});
    }
  }else if(id==='dp'){
    const Lm=[],Rm=[];
    for(let i=0;i<n;i++){
      Lm[i]=Math.max(i?Lm[i-1]:0,h[i]);
      const ln=[];for(let j=0;j<=i;j++)ln.push({a:j,b:j,v:Lm[j],c:C1});
      push({act:[i],lines:ln,note:'Pass 1, left to right: the tallest ground seen so far at point '+i+' is '+Lm[i]+'. It is stored, so it never has to be rescanned.'});
    }
    for(let i=n-1;i>=0;i--){
      Rm[i]=Math.max(i<n-1?Rm[i+1]:0,h[i]);
      const ln=[];for(let j=i;j<n;j++)ln.push({a:j,b:j,v:Rm[j],c:C2});
      push({act:[i],lines:ln,note:'Pass 2, right to left: the tallest ground seen so far at point '+i+' is '+Rm[i]+'. Also stored.'});
    }
    for(let i=0;i<n;i++){
      w[i]=Math.min(Lm[i],Rm[i])-h[i];
      push({act:[i],lines:[{a:i,b:i,v:Lm[i],c:C1},{a:i,b:i,v:Rm[i],c:C2}],note:'Pass 3: point '+i+' has stored walls '+Lm[i]+' and '+Rm[i]+'. Water = '+Math.min(Lm[i],Rm[i])+' minus ground '+h[i]+' = '+r2(w[i])+' cm.'});
    }
  }else if(id==='greedy'){
    let l=0,r=n-1,lm=0,rm=0;
    while(l<r){
      const lf=h[l]<h[r];let note;
      if(lf){lm=Math.max(lm,h[l]);w[l]=lm-h[l];note='Left ground ('+h[l]+') is lower than right ground ('+h[r]+'), so the left side is the limiting wall. Left wall so far is '+lm+', so water at point '+l+' = '+r2(w[l])+' cm. Move the left pointer in.'}
      else{rm=Math.max(rm,h[r]);w[r]=rm-h[r];note='Right ground ('+h[r]+') is not higher than left ground ('+h[l]+'), so the right side is the limiting wall. Right wall so far is '+rm+', so water at point '+r+' = '+r2(w[r])+' cm. Move the right pointer in.'}
      const ln=[];if(lm>0)ln.push({a:0,b:l,v:lm,c:C1});if(rm>0)ln.push({a:r,b:n-1,v:rm,c:C2});
      push({act:[l,r],lines:ln,note});
      if(lf)l++;else r--;
    }
  }else{
    (function solve(l,r){
      if(r-l<2)return;
      let m=l;for(let i=l;i<=r;i++)if(h[i]>h[m])m=i;
      push({range:[l,r],wall:m,note:'Look at points '+l+' to '+r+'. The tallest is point '+m+' (height '+h[m]+'). It acts as a wall and splits the street in two.'});
      if(m>l){
        let a=l;for(let i=l;i<m;i++)if(h[i]>h[a])a=i;
        for(let i=a+1;i<m;i++)w[i]=h[a]-h[i];
        push({range:[l,r],wall:m,act:[a],lines:[{a:a,b:m,v:h[a],c:C1}],note:'Left of the wall, the tallest ground is point '+a+' (height '+h[a]+'). Water between them fills up to '+h[a]+'. Then solve the left piece again.'});
        solve(l,a);
      }
      if(m<r){
        let b=m+1;for(let i=m+1;i<=r;i++)if(h[i]>h[b])b=i;
        for(let i=m+1;i<b;i++)w[i]=h[b]-h[i];
        push({range:[l,r],wall:m,act:[b],lines:[{a:m,b:b,v:h[b],c:C2}],note:'Right of the wall, the tallest ground is point '+b+' (height '+h[b]+'). Water between them fills up to '+h[b]+'. Then solve the right piece again.'});
        solve(b,r);
      }
    })(0,n-1);
  }
  const tot=r2(w.reduce((x,y)=>x+y,0));
  push({note:'Done. Total water = '+tot+' cm, which is '+r2(tot*10*SP)+' litres for each metre of road width.'});
  return F;
}
function chart(per,fr,anim){
  const n=H.length,fin=R.brute?R.brute.per:[],mx=Math.max(...H.map((x,i)=>x+(fin[i]||0)),1),x0=44,Wd=636,bw=Wd/n,sc=190/mx,base=240;
  let s='<svg viewBox="0 0 690 300" role="img" aria-label="Street profile: rust ground, blue trapped water"><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08a4b"/><stop offset="1" stop-color="#7c2d12"/></linearGradient><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs>';
  [0,.5,1].forEach(f=>{const y=base-mx*f*sc;s+='<line x1="'+x0+'" x2="684" y1="'+y+'" y2="'+y+'" stroke="rgba(255,200,160,.14)"/><text x="'+(x0-6)+'" y="'+(y+4)+'" fill="#d2ad98" font-size="11" text-anchor="end">'+r2(mx*f)+'</text>'});
  s+='<text x="10" y="145" fill="#d2ad98" font-size="11" transform="rotate(-90 10 145)" text-anchor="middle">height (cm)</text>';
  if(n<=24)s+='<text x="'+(x0-6)+'" y="'+(base+15)+'" fill="#d2ad98" font-size="11" text-anchor="end">cm</text><text x="'+(x0-6)+'" y="'+(base+29)+'" fill="#8b6d5e" font-size="10" text-anchor="end">point</text>';
  H.forEach((h,i)=>{
    const x=x0+i*bw,w=Math.max(bw*.82,2),gh=h*sc,wh=(per[i]||0)*sc,cx=x+w/2;
    const dim=fr&&fr.range&&(i<fr.range[0]||i>fr.range[1]);
    const hot=fr&&((fr.act&&fr.act.includes(i))||fr.wall===i);
    s+='<g opacity="'+(dim?.3:1)+'"><title>Point '+i+': ground '+h+' cm, water '+r2(per[i]||0)+' cm</title>';
    s+='<rect x="'+x+'" y="'+(base-gh)+'" width="'+w+'" height="'+Math.max(gh,1)+'" rx="3" fill="url(#gg)"'+(hot?' stroke="#fff" stroke-width="2"':'')+(anim?' class="gro" style="animation-delay:'+(i*40)+'ms"':'')+'/>';
    if(wh>0)s+='<rect'+(anim?' class="wat" style="animation-delay:'+(.5+i*.04)+'s"':'')+' x="'+x+'" y="'+(base-gh-wh)+'" width="'+w+'" height="'+wh+'" rx="3" fill="url(#wg)" opacity=".92"/>';
    if(wh>16&&w>14)s+='<text x="'+cx+'" y="'+(base-gh-wh/2+4)+'" fill="#06293d" font-size="12" font-weight="600" text-anchor="middle">'+r2(per[i])+'</text>';
    s+='</g>';
    if(n<=24)s+='<text x="'+cx+'" y="'+(base+15)+'" fill="#f5e2d6" font-size="12" text-anchor="middle">'+h+'</text><text x="'+cx+'" y="'+(base+29)+'" fill="#8b6d5e" font-size="10" text-anchor="middle">'+i+'</text>';
  });
  ((fr&&fr.lines)||[]).forEach(l=>{const y=base-l.v*sc;s+='<line x1="'+(x0+l.a*bw)+'" x2="'+(x0+(l.b+1)*bw-bw*.18)+'" y1="'+y+'" y2="'+y+'" stroke="'+l.c+'" stroke-width="2.5" stroke-dasharray="6 4"/>'});
  ((fr&&fr.act)||[]).forEach(i=>{const cx=x0+i*bw+Math.max(bw*.82,2)/2;s+='<path d="M'+(cx-7)+' 292 L'+(cx+7)+' 292 L'+cx+' 279Z" fill="#fff"/>'});
  $('chart').innerHTML=s+'</svg>';
LG={x0,bw,sc,base};
}
let FR=[],fi=0,timer=null,LG=null,DRAW=false,DIRTY=false;
function show(anim){
  const f=FR[fi]; if(!f) return;
  chart(f.w,f,!!anim);
  $('note').textContent=f.note;
  $('pg').style.width=(FR.length>1?fi/(FR.length-1)*100:100)+'%';
  $('shown').textContent=A.find(a=>a.id===cur).name+', frame '+(fi+1)+' of '+FR.length;
}
function stop(){clearInterval(timer);timer=null;$('play').textContent='Play steps'}
function go(){
  clearInterval(timer);$('play').textContent='Pause';
  const d=[1700,1150,780,450,220][$('spd').value-1];
  timer=setInterval(()=>{if(fi>=FR.length-1){stop();return}fi++;show()},d);
}
function replay(){
  stop();FR=frames(cur,H);fi=0;show(true);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){fi=FR.length-1;show()}else go();
}
/* ---------- tabs and panel ---------- */
function tabs(){
  $('tabs').innerHTML=A.map(a=>'<button class="tab" role="tab" data-id="'+a.id+'" aria-selected="'+(a.id===cur)+'">'+a.name+'</button>').join('');
  document.querySelectorAll('#tabs .tab').forEach(b=>b.onclick=()=>{cur=b.dataset.id;tabs();panel();markAct();replay()});
}
function panel(){
  const a=A.find(x=>x.id===cur), o=R[cur]; if(!o) return;
  $('panel').innerHTML='<div><h3>'+a.name+': how it works</h3><ol>'+a.steps.map(s=>'<li>'+s+'</li>').join('')+'</ol></div>'+
  '<div class="kv"><div class="stat"><small>Time</small><br><code>'+a.time+'</code></div><div class="stat"><small>Space</small><br><code>'+a.space+'</code></div>'+
  '<div class="stat"><small>Steps on your input</small><b>'+o.s+'</b></div><div class="stat"><small>Result</small><b>'+r2(o.total*10*SP)+' L</b></div>'+
  '<div class="stat full"><small>Water at each point (cm)</small><br><code style="font-size:14px">'+o.per.map(r2).join(', ')+'</code></div></div>'+pc(a);
}
function hl(src){
  const e=src.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  return e.replace(/(\/\/.*)|\b(function|const|let|for|while|if|else|return)\b|\b(\d+)\b|(Math\.\w+)/g,(m,c,k,n,mm)=>c?'<span class="c">'+c+'</span>':k?'<span class="k">'+k+'</span>':n?'<span class="n">'+n+'</span>':'<span class="m">'+mm+'</span>');
}
function lines(src){return hl(src).split('\n').map((l,i)=>'<span class="ln" style="--i:'+i+'">'+l+'</span>').join('')}
function pc(a){return '<div class="pcode"><div class="chead"><b>Code that ran for this tab</b><small>'+a.name+'</small></div><pre>'+lines(a.fn.toString())+'</pre></div>'}
function markAct(){document.querySelectorAll('.cbox').forEach(b=>b.classList.toggle('act',b.dataset.id===cur))}
function codes(){
  $('codes').innerHTML=A.map(a=>'<div class="glass cbox" data-id="'+a.id+'"><div class="chead"><div><b>'+a.name+'</b><small>'+a.time+' time, '+a.space+' space</small></div><button class="cp" data-id="'+a.id+'">Copy</button></div><pre>'+lines(a.fn.toString())+'</pre></div>').join('');
  document.querySelectorAll('.cbox').forEach(b=>b.onclick=()=>{cur=b.dataset.id;tabs();panel();markAct();replay()});
  document.querySelectorAll('.cp').forEach(b=>b.onclick=e=>{e.stopPropagation();const a=A.find(x=>x.id===b.dataset.id);
    (navigator.clipboard?navigator.clipboard.writeText(a.fn.toString()):Promise.reject()).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1200)}).catch(()=>{b.textContent='Select and copy'})});
  markAct();
}
function table(){
  const mx=Math.max(...A.map(a=>R[a.id].s));
  $('tbl').innerHTML='<tr><th>Approach</th><th>Time</th><th>Space</th><th>Steps on your input</th><th>Litres</th></tr>'+
  A.map(a=>'<tr><td>'+a.name+'</td><td>'+a.time+'</td><td>'+a.space+'</td><td style="min-width:170px">'+R[a.id].s+'<div class="bar" style="width:'+Math.max(R[a.id].s/mx*100,3)+'%"></div></td><td>'+r2(R[a.id].total*10*SP)+'</td></tr>').join('');
}


function growth(){
  const ns=[],C={brute:'#fb923c',divide:'#fcd34d',dp:'#38bdf8',greedy:'#a78bfa'};
  for(let n=5;n<=60;n+=5) ns.push(n);
  const M={}; A.forEach(a=>M[a.id]=[]);
  ns.forEach(n=>{const t={};A.forEach(a=>t[a.id]=0);
    for(let k=0;k<6;k++){const h=Array.from({length:n},()=>Math.floor(Math.random()*10));A.forEach(a=>t[a.id]+=a.fn(h).s/6)}
    A.forEach(a=>M[a.id].push(t[a.id]))});
  const mx=Math.max(...M.brute), X=i=>50+i*(570/(ns.length-1)), Y=v=>250-v/mx*215;
  let s='<svg viewBox="0 0 640 290" role="img" aria-label="Steps taken as street length grows">';
  [0,.5,1].forEach(f=>{const y=Y(mx*f);s+='<line x1="50" x2="625" y1="'+y+'" y2="'+y+'" stroke="rgba(255,200,160,.15)"/><text x="44" y="'+(y+4)+'" fill="#d2ad98" font-size="11" text-anchor="end">'+Math.round(mx*f)+'</text>'});
  ns.forEach((n,i)=>{if(i%2===0)s+='<text x="'+X(i)+'" y="272" fill="#d2ad98" font-size="11" text-anchor="middle">'+n+'</text>'});
  A.forEach(a=>{s+='<polyline fill="none" stroke="'+C[a.id]+'" stroke-width="2.5" stroke-linejoin="round" pathLength="1" class="gline" points="'+M[a.id].map((v,i)=>X(i)+','+Y(v)).join(' ')+'"/>'});
  const off={brute:-8,divide:-8,dp:-14,greedy:16};
  A.forEach(a=>{const v=M[a.id][ns.length-1];s+='<circle cx="'+X(ns.length-1)+'" cy="'+Y(v)+'" r="4" fill="'+C[a.id]+'"/><text x="'+(X(ns.length-1)-8)+'" y="'+(Y(v)+off[a.id])+'" fill="'+C[a.id]+'" font-size="12" font-weight="600" text-anchor="end">'+a.time.split(' ')[0]+'</text>'});
  $('gchart').innerHTML=s+'</svg>';
  $('gleg').innerHTML=A.map(a=>'<span><b style="background:'+C[a.id]+'"></b>'+a.name+'</span>').join('')+'<span>x axis: number of points, y axis: steps</span>';
}

(function(){let s='';for(let k=0;k<14;k++){const a=k/14*Math.PI*2;for(let j=0;j<3;j++){const r=14+j*10,x=Math.cos(a)*r,y=Math.sin(a)*r;s+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(4.2-j*1.1)+'" fill="#fff" opacity="'+(1-j*.2)+'"/>'}}
document.getElementById('burst').innerHTML=s+'<circle r="4.5" fill="#fff"/>'})();
/* ---------- start ---------- */
$('chips').innerHTML=Object.keys(EX).map(k=>'<button class="chip">'+k+'</button>').join('');
document.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{
  $('inp').value=EX[b.textContent]||Array.from({length:30},()=>Math.floor(Math.random()*9)).join(', ');run();
});
$('go').onclick=run;
$('inp').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))run()});
codes();tabs();run();growth();$('wid').oninput=$('pmp').oninput=run;

function count(el,to){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){el.textContent=to;return}
  const t0=performance.now();
  (function f(t){const p=Math.max(0,Math.min((t-t0)/800,1));
    el.textContent=p<1?r2(to*(1-Math.pow(1-p,3))):to;
    if(p<1)requestAnimationFrame(f)})(t0);
}
(function(){
  const c=document.getElementById('rain');
  if(!c||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const x=c.getContext('2d');let W,H,D=[],S=[];
  function rs(){W=c.width=c.offsetWidth;H=c.height=c.offsetHeight;
    D=Array.from({length:Math.min(90,W/12|0)},()=>({x:Math.random()*W,y:Math.random()*H,l:10+Math.random()*18,v:5+Math.random()*6}))}
  rs();addEventListener('resize',rs);
  (function f(){
    requestAnimationFrame(f);
    if(scrollY>H)return;
    x.clearRect(0,0,W,H);x.strokeStyle='rgba(255,220,190,.35)';x.lineWidth=1.2;x.beginPath();
    D.forEach(d=>{x.moveTo(d.x,d.y);x.lineTo(d.x-d.l*.35,d.y+d.l);d.y+=d.v;d.x-=d.v*.35;
      if(d.y>H-30||d.x<0){if(d.y>H-30)S.push({x:d.x,y:H-30,r:1,a:.6});d.y=-20;d.x=Math.random()*W*1.3}});
    x.stroke();
    S=S.filter(p=>p.a>.03);S.forEach(p=>{p.r+=.8;p.a*=.93;x.strokeStyle='rgba(180,225,255,'+p.a+')';x.beginPath();x.ellipse(p.x,p.y,p.r*2,p.r*.7,0,0,6.283);x.stroke()});
  })();
})();
document.documentElement.classList.add('js');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));

$('tk').innerHTML+=$('tk').innerHTML;
$('l4').onclick=()=>{$('codes').classList.remove('two');$('l4').setAttribute('aria-selected',true);$('l2').setAttribute('aria-selected',false)};
$('l2').onclick=()=>{$('codes').classList.add('two');$('l2').setAttribute('aria-selected',true);$('l4').setAttribute('aria-selected',false)};
(function(){
  if(!matchMedia('(pointer:fine)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const cur=document.createElement('div'),dot=document.createElement('div'),fx=document.createElement('canvas');
  cur.className='cur';dot.className='dot';fx.id='fx';document.body.append(fx,cur,dot);
  const g=fx.getContext('2d'),hero=document.querySelector('.hero');
  let W,H,mx=innerWidth/2,my=innerHeight/2,cx=mx,cy=my,P=[],Rg=[];
  function rs(){W=fx.width=innerWidth;H=fx.height=innerHeight}rs();addEventListener('resize',rs);
  addEventListener('mousemove',e=>{
    mx=e.clientX;my=e.clientY;dot.style.transform='translate('+mx+'px,'+my+'px)';
    for(let k=0;k<2;k++)P.push({x:mx,y:my,vx:(Math.random()-.5)*1.6,vy:Math.random()*1.5+.4,r:2+Math.random()*3,a:1,c:Math.random()<.5?'249,115,22':'56,189,248'});
    const t=e.target.closest&&e.target.closest('a,button,.cbox,textarea,input');cur.classList.toggle('h',!!t);
    const gl=e.target.closest&&e.target.closest('.glass');
    if(gl){const r=gl.getBoundingClientRect();gl.style.setProperty('--mx',(e.clientX-r.left)+'px');gl.style.setProperty('--my',(e.clientY-r.top)+'px')}
    hero.style.setProperty('--px',(e.clientX/innerWidth-.5).toFixed(3));hero.style.setProperty('--py',(e.clientY/innerHeight-.5).toFixed(3));
  });
  addEventListener('click',e=>{Rg.push({x:e.clientX,y:e.clientY,r:4,a:.9,d:0},{x:e.clientX,y:e.clientY,r:0,a:.7,d:1})});
  document.querySelectorAll('.btn,.navbtn').forEach(b=>{
    b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.25)+'px '+((e.clientY-r.top-r.height/2)*.35)+'px'});
    b.addEventListener('mouseleave',()=>{b.style.translate=''});
  });
  (function f(){
    requestAnimationFrame(f);
    cx+=(mx-cx)*.16;cy+=(my-cy)*.16;cur.style.transform='translate('+cx+'px,'+cy+'px)';
    g.clearRect(0,0,W,H);
    P=P.filter(p=>p.a>.02);
    P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.06;p.a*=.94;g.fillStyle='rgba('+p.c+','+p.a+')';g.beginPath();g.arc(p.x,p.y,p.r*p.a+.5,0,6.283);g.fill()});
    Rg=Rg.filter(r=>r.a>.02);
    Rg.forEach(r=>{r.r+=r.d?2.4:3.2;r.a*=.95;g.strokeStyle='rgba(125,211,252,'+r.a+')';g.lineWidth=2;g.beginPath();g.ellipse(r.x,r.y,r.r,r.r*.55,0,0,6.283);g.stroke()});
  })();
})();

$('play').onclick=()=>{if(timer){stop();return}if(fi>=FR.length-1)fi=0;show();go()};
$('stp').onclick=()=>{stop();fi=fi<FR.length-1?fi+1:0;show()};
$('rst').onclick=()=>{stop();fi=0;show()};
$('fin').onclick=()=>{stop();fi=FR.length-1;show()};
$('spd').oninput=()=>{if(timer)go()};
addEventListener('scroll',()=>{const d=document.documentElement;$('prog').style.width=(scrollY/(d.scrollHeight-innerHeight)*100)+'%'},{passive:true});

$('inp').addEventListener('input',()=>{SP=1});

/* ---------- presenting helpers ---------- */
const SAY={
 brute:'Brute force: for every point, look all the way left and all the way right. Simple, but it rechecks the same ground again and again.',
 divide:'Divide and conquer: find the tallest point, treat it as a wall, and solve each side the same way.',
 dp:'Dynamic programming: walk the street twice and write down the walls once, then add up. Nothing is rechecked.',
 greedy:'Greedy two pointers: start at both ends and always deal with the lower side first. The pointers meet in the middle.'
};
const _replay=replay;
replay=function(){_replay();$('say').textContent=SAY[cur]||''};
$('prev').onclick=()=>{stop();fi=Math.max(0,fi-1);show()};
$('pres').onclick=()=>{
  const on=document.querySelector('#explore .explorer').classList.toggle('present');
  $('pres').textContent=on?'Exit presenting':'Present';
  $('pres').setAttribute('aria-pressed',on);
};
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,button'))return;
  const r=document.getElementById('explore').getBoundingClientRect();
  if(!(r.top<innerHeight*.6&&r.bottom>innerHeight*.2))return;
  if(e.key==='ArrowRight'){e.preventDefault();stop();fi=Math.min(FR.length-1,fi+1);show()}
  else if(e.key==='ArrowLeft'){e.preventDefault();stop();fi=Math.max(0,fi-1);show()}
  else if(e.key===' '){e.preventDefault();$('play').click()}
  else if(e.key==='r'||e.key==='R'){$('rst').click()}
});

/* ---------- draw ground heights with the mouse or finger ---------- */
function drawNow(){
  R={};A.forEach(a=>{const o=a.fn(H);o.total=r2(o.per.reduce((x,y)=>x+y,0));R[a.id]=o});
  chart(R.brute.per,null,false);
}
function setAt(e){
  if(!LG)return;
  const svg=$('chart').querySelector('svg'); if(!svg)return;
  const r=svg.getBoundingClientRect();
  const vx=(e.clientX-r.left)/r.width*690, vy=(e.clientY-r.top)/r.height*300;
  const i=Math.floor((vx-LG.x0)/LG.bw); if(i<0||i>=H.length)return;
  const h=Math.max(0,Math.min(100000,Math.round((LG.base-vy)/LG.sc)));
  if(H[i]===h)return;
  H[i]=h; DIRTY=true; drawNow();
}
let DRAGGING=false;
$('chart').addEventListener('pointerdown',e=>{
  if(!DRAW)return; stop(); DRAGGING=true; DIRTY=false;
  try{e.target.setPointerCapture&&e.target.setPointerCapture(e.pointerId)}catch(_){}
  setAt(e); e.preventDefault();
});
$('chart').addEventListener('pointermove',e=>{if(DRAGGING)setAt(e)});
function endDrag(){
  if(!DRAGGING)return; DRAGGING=false;
  if(DIRTY){$('inp').value=H.join(', ');DIRTY=false;run()}
}
$('chart').addEventListener('pointerup',endDrag);
$('chart').addEventListener('pointercancel',endDrag);
$('draw').onclick=()=>{
  DRAW=!DRAW;
  $('draw').setAttribute('aria-pressed',DRAW);
  $('draw').textContent=DRAW?'Stop drawing':'Draw heights';
  $('chart').classList.toggle('drawing',DRAW);
  $('drawhint').textContent=DRAW?'Drag up to raise a point, down to lower it. Press Stop drawing when done.':'Click Draw heights, then drag up or down on the street to set each point\'s ground height.';
};
