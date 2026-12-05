// RouteWise — Smart Delivery Route Optimizer
// Distances are straight-line Euclidean distances between illustrative coordinates.
const DEPOT = { id: "D", name: "Central Depot", x: 0, y: 0 };
const sampleStops = [
  {id:"A",name:"Market Street",x:3,y:7},
  {id:"B",name:"Lake View",x:8,y:6},
  {id:"C",name:"City Hospital",x:10,y:1},
  {id:"E",name:"Green Park",x:5,y:-3},
  {id:"F",name:"North Avenue",x:-2,y:5},
  {id:"G",name:"River Side",x:-5,y:-2}
];
let stops = sampleStops.map(s => ({...s}));
let results = null;
const $ = id => document.getElementById(id);
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const routeDistance = route => route.slice(1).reduce((sum,p,i)=>sum+distance(route[i],p),0);
const fullRoute = order => [DEPOT, ...order, DEPOT];

function bruteForce(points) {
  let best = Infinity, bestOrder = null;
  const used = Array(points.length).fill(false), order = [];
  function visit(current, cost) {
    if (cost >= best) return; // safe branch-and-bound pruning: remaining edges cannot be negative
    if (order.length === points.length) {
      const total = cost + distance(current, DEPOT);
      if (total < best) { best = total; bestOrder = order.slice(); }
      return;
    }
    for (let i=0;i<points.length;i++) if (!used[i]) {
      used[i]=true; order.push(points[i]);
      visit(points[i], cost + distance(current, points[i]));
      order.pop(); used[i]=false;
    }
  }
  visit(DEPOT,0);
  return {order:bestOrder||[], distance:best};
}

function greedy(points) {
  const remaining = points.slice(), order=[];
  let current=DEPOT;
  while(remaining.length) {
    let bestIndex=0, bestDist=Infinity;
    for(let i=0;i<remaining.length;i++){
      const d=distance(current,remaining[i]);
      if(d<bestDist){bestDist=d;bestIndex=i;}
    }
    current=remaining.splice(bestIndex,1)[0]; order.push(current);
  }
  return {order,distance:routeDistance(fullRoute(order))};
}

// Divide-and-conquer heuristic: recursively split by X-coordinate into geographic
// clusters. Solve each small leaf cluster with nearest-neighbour, then concatenate
// the cluster tours in left-to-right order. This is intentionally a heuristic,
// not an exact TSP divide-and-conquer algorithm.
function divideAndConquer(points) {
  function splitCluster(group) {
    if(group.length<=2) return [group.slice().sort((a,b)=>a.x-b.x)];
    const sorted=group.slice().sort((a,b)=>a.x-b.x);
    const mid=Math.floor(sorted.length/2);
    return [...splitCluster(sorted.slice(0,mid)), ...splitCluster(sorted.slice(mid))];
  }
  const clusters=splitCluster(points);
  const order=[];
  let current=DEPOT;
  for(const cluster of clusters){
    const pending=cluster.slice();
    while(pending.length){
      let bi=0,bd=Infinity;
      pending.forEach((p,i)=>{const d=distance(current,p);if(d<bd){bd=d;bi=i;}});
      current=pending.splice(bi,1)[0];order.push(current);
    }
  }
  return {order,distance:routeDistance(fullRoute(order))};
}

// Held–Karp exact TSP dynamic programming.
// dp[mask][j] = minimum cost from depot through mask, ending at stop j.
function dynamicProgramming(points) {
  const n=points.length, size=1<<n;
  const dp=Array.from({length:size},()=>Array(n).fill(Infinity));
  const parent=Array.from({length:size},()=>Array(n).fill(-1));
  for(let j=0;j<n;j++) dp[1<<j][j]=distance(DEPOT,points[j]);
  for(let mask=1;mask<size;mask++){
    for(let j=0;j<n;j++){
      if(!(mask&(1<<j))) continue;
      const prevMask=mask^(1<<j);
      if(prevMask===0) continue;
      for(let i=0;i<n;i++){
        if(prevMask&(1<<i)){
          const candidate=dp[prevMask][i]+distance(points[i],points[j]);
          if(candidate<dp[mask][j]){
            dp[mask][j]=candidate;
            parent[mask][j]=i;
          }
        }
      }
    }
  }
  const full=size-1;
  let best=Infinity,last=-1;
  for(let j=0;j<n;j++){
    const candidate=dp[full][j]+distance(points[j],DEPOT);
    if(candidate<best){best=candidate;last=j;}
  }
  const order=[];
  let mask=full;
  while(last!==-1){
    order.push(points[last]);
    const previous=parent[mask][last];
    mask^=(1<<last);
    last=previous;
  }
  order.reverse();
  return {order,distance:best};
}

function timed(fn, points) {
  const start=performance.now();
  const result=fn(points);
  result.ms=performance.now()-start;
  return result;
}

function drawMap(canvas, route=null) {
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle='#f8faf6';ctx.fillRect(0,0,w,h);
  const all=[DEPOT,...stops],xs=all.map(p=>p.x),ys=all.map(p=>p.y);
  const minX=Math.min(...xs,-1)-2,maxX=Math.max(...xs,1)+2;
  const minY=Math.min(...ys,-1)-2,maxY=Math.max(...ys,1)+2;
  const pad=52,scale=Math.min((w-2*pad)/(maxX-minX),(h-2*pad)/(maxY-minY));
  const ox=(w-(maxX-minX)*scale)/2-minX*scale;
  const oy=(h-(maxY-minY)*scale)/2+maxY*scale;
  const pt=p=>({x:ox+p.x*scale,y:oy-p.y*scale});
  ctx.strokeStyle='#e7ece5';ctx.lineWidth=1;
  for(let x=Math.ceil(minX);x<=Math.floor(maxX);x++){
    const a=pt({x,y:0});ctx.beginPath();ctx.moveTo(a.x,pad/2);ctx.lineTo(a.x,h-pad/2);ctx.stroke();
  }
  for(let y=Math.ceil(minY);y<=Math.floor(maxY);y++){
    const a=pt({x:0,y});ctx.beginPath();ctx.moveTo(pad/2,a.y);ctx.lineTo(w-pad/2,a.y);ctx.stroke();
  }
  if(route && route.length>1){
    ctx.beginPath();route.forEach((p,i)=>{const q=pt(p);if(i===0)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);});
    ctx.strokeStyle='#176b50';ctx.lineWidth=4;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
    route.slice(1,-1).forEach((p,i)=>{const q=pt(p);ctx.beginPath();ctx.arc(q.x,q.y,3.5,0,Math.PI*2);ctx.fillStyle='#ffffff';ctx.fill();ctx.strokeStyle='#176b50';ctx.lineWidth=2;ctx.stroke();});
  }
  all.forEach(p=>{
    const q=pt(p),isDepot=p.id==='D';
    ctx.beginPath();ctx.arc(q.x,q.y,isDepot?15:12,0,Math.PI*2);
    ctx.fillStyle=isDepot?'#176b50':'#df9b55';ctx.fill();
    ctx.strokeStyle='#ffffff';ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle='#ffffff';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.id,q.x,q.y);
    ctx.fillStyle='#26382f';ctx.font='12px Arial';ctx.textAlign='left';ctx.fillText(p.name,q.x+17,q.y-13);
  });
}

function renderLocations(){
  $('stopCount').textContent=`${stops.length} STOPS`;
  $('locationList').innerHTML=stops.map(p=>`<div class="location-item"><span class="pin">${p.id}</span><div><b>${escapeHtml(p.name)}</b><small>(${p.x}, ${p.y})</small></div><button class="remove-btn" data-id="${p.id}" aria-label="Remove ${escapeHtml(p.name)}">×</button></div>`).join('');
  $('locationList').querySelectorAll('.remove-btn').forEach(btn=>btn.addEventListener('click',()=>{stops=stops.filter(p=>p.id!==btn.dataset.id);clearResults();renderAll();}));
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderAll(){renderLocations();drawMap($('mapCanvas'));}
function clearResults(){
  results=null;
  $('resultCards').innerHTML=['Brute Force','Divide & Conquer','Dynamic Programming','Greedy'].map((n,i)=>`<article class="empty-result"><span>0${i+1}</span><b>${n}</b><p>Run the algorithms to see its route and distance.</p></article>`).join('');
  $('bestBanner').hidden=true;$('runStatus').textContent='AWAITING RUN';
  $('routeSequence').textContent='Run the algorithms to display the route sequence.';
  $('routeCaption').textContent='The best route found will be highlighted here.';
  drawMap($('routeCanvas'));
}
function renderResults(){
  const labels=['Brute Force','Divide & Conquer','Dynamic Programming','Greedy'];
  const best=Math.min(...results.map(r=>r.distance));
  $('resultCards').innerHTML=results.map((r,i)=>`<article class="result-card ${Math.abs(r.distance-best)<1e-8?'best':''}">
    <div class="card-head"><span>0${i+1} / ${['EXHAUSTIVE','CLUSTER HEURISTIC','HELD–KARP DP','NEAREST NEIGHBOUR'][i]}</span>${Math.abs(r.distance-best)<1e-8?'<span class="badge">SHORTEST</span>':''}</div>
    <h3>${labels[i]}</h3><div class="distance">${r.distance.toFixed(2)} <small>units</small></div>
    <p>${['Checks every possible destination order.','Splits stops into X-coordinate clusters and joins cluster routes.','Finds an exact route by reusing subset results.','Chooses the closest unvisited destination each step.'][i]}</p>
    <div class="metric-row"><span>Execution time</span><b>${r.ms.toFixed(3)} ms</b></div>
    <div class="metric-row"><span>Optimality</span><b>${i===0||i===2?'Guaranteed':'Not guaranteed'}</b></div>
  </article>`).join('');
  const winner=results.findIndex(r=>Math.abs(r.distance-best)<1e-8);
  $('bestBanner').hidden=false;
  $('bestBanner').innerHTML=`<b>Shortest route found:</b> ${labels[winner]} produced the minimum tour distance of <b>${best.toFixed(2)} units</b> for the current locations.`;
  $('runStatus').textContent=`${stops.length} DESTINATIONS ANALYSED`;
  $('routeSelect').value=String(winner);
  showSelectedRoute();
}
function showSelectedRoute(){
  if(!results)return;
  const i=Number($('routeSelect').value),r=results[i],route=fullRoute(r.order);
  drawMap($('routeCanvas'),route);
  $('routeCaption').textContent=`${['Brute Force','Divide & Conquer','Dynamic Programming','Greedy'][i]} · ${r.distance.toFixed(2)} distance units`;
  $('routeSequence').innerHTML='<b>Route sequence:</b> '+route.map(p=>escapeHtml(p.name)).join(' <span aria-hidden="true">→</span> ');
}
function runAll(){
  $('error').textContent='';
  const n=stops.length;
  if(n<1){$('error').textContent='Add at least one destination before running the algorithms.';return;}
  if(n>10){$('error').textContent='Please use 10 or fewer destinations. Brute force grows factorially and exact DP grows exponentially.';return;}
  $('runBtn').disabled=true;$('runBtn').textContent='Calculating…';
  setTimeout(()=>{
    try{
      const points=stops.slice();
      results=[
        timed(bruteForce,points),
        timed(divideAndConquer,points),
        timed(dynamicProgramming,points),
        timed(greedy,points)
      ];
      renderResults();
    }catch(e){$('error').textContent='Could not calculate the routes: '+e.message;}
    finally{$('runBtn').disabled=false;$('runBtn').innerHTML='Run all algorithms <span>→</span>';}
  },20);
}

$('addBtn').addEventListener('click',()=>{
  const name=$('newName').value.trim(),x=Number($('newX').value),y=Number($('newY').value);
  if(!name){$('error').textContent='Enter a name for the destination.';return;}
  if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>50||Math.abs(y)>50){$('error').textContent='Coordinates must be between -50 and 50.';return;}
  if(stops.length>=10){$('error').textContent='The demo supports up to 10 destinations.';return;}
  const id=['A','B','C','E','F','G','H','I','J','K'].find(v=>!stops.some(p=>p.id===v));
  stops.push({id,name,x,y});$('newName').value='';clearResults();renderAll();$('error').textContent='';
});
$('resetBtn').addEventListener('click',()=>{stops=sampleStops.map(p=>({...p}));clearResults();renderAll();$('error').textContent='';});
$('runBtn').addEventListener('click',runAll);
$('routeSelect').addEventListener('change',showSelectedRoute);
renderAll();
drawMap($('routeCanvas'));
