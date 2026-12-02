const initialItems = [
  {name:"Rice", price:300, value:60},
  {name:"Milk", price:100, value:20},
  {name:"Fruits", price:200, value:50},
  {name:"Bread", price:100, value:30},
  {name:"Oil", price:250, value:40},
  {name:"Eggs", price:150, value:45}
];
let items = initialItems.map(x => ({...x}));
const $ = id => document.getElementById(id);
const money = n => "₹" + n.toLocaleString("en-IN");

function renderItems(){
  $("itemsBody").innerHTML = "";
  items.forEach((item,i)=>{
    const tr=document.createElement("tr");
    tr.innerHTML=`<td><input aria-label="Item name" value="${escapeHtml(item.name)}" data-i="${i}" data-k="name"></td>
      <td><input aria-label="Price" type="number" min="1" value="${item.price}" data-i="${i}" data-k="price"></td>
      <td><input aria-label="Value" type="number" min="0" value="${item.value}" data-i="${i}" data-k="value"></td>
      <td><button class="remove" data-remove="${i}" aria-label="Remove ${escapeHtml(item.name)}">Remove</button></td>`;
    $("itemsBody").appendChild(tr);
  });
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("itemsBody").addEventListener("change",e=>{
  const i=Number(e.target.dataset.i), k=e.target.dataset.k;
  if(k && items[i]){
    if(k==="name") items[i][k]=e.target.value.trim() || "Item";
    else items[i][k]=Math.max(k==="price"?1:0,Number(e.target.value)||0);
  }
});
$("itemsBody").addEventListener("click",e=>{
  if(e.target.dataset.remove!==undefined){items.splice(Number(e.target.dataset.remove),1);renderItems();}
});
$("addForm").addEventListener("submit",e=>{
  e.preventDefault();
  items.push({name:$("itemName").value.trim(),price:Number($("itemPrice").value),value:Number($("itemValue").value)});
  e.target.reset();renderItems();
});
$("reset").addEventListener("click",()=>{items=initialItems.map(x=>({...x}));$("budget").value=1000;renderItems();$("resultsGrid").innerHTML='<div class="empty panel">Click <strong>Compare all algorithms</strong> to see the results.</div>';});
$("runAll").addEventListener("click",()=>{
  const budget=Math.floor(Number($("budget").value));
  if(!Number.isFinite(budget)||budget<0){alert("Please enter a valid budget.");return;}
  if(items.length>22){alert("For this classroom demo, use 22 items or fewer so Brute Force stays responsive.");return;}
  if(items.some(x=>!x.name||x.price<=0||x.value<0)){alert("Please check that every item has a name, positive price and non-negative value.");return;}
  const results=[
    bruteForce(items,budget),
    meetInMiddle(items,budget),
    dynamicProgramming(items,budget),
    greedy(items,budget)
  ];
  const exactBest=Math.max(...results.slice(0,3).map(x=>x.value));
  $("resultsGrid").innerHTML="";
  results.forEach(r=>$("resultsGrid").appendChild(makeCard(r,r.value===exactBest && r.name!=="Greedy")));
});
function pack(chosen, name, time){
  const cost=chosen.reduce((s,i)=>s+i.price,0), value=chosen.reduce((s,i)=>s+i.value,0);
  return {name,chosen,cost,value,time};
}
function bruteForce(a,B){
  const start=performance.now();let best=[];
  for(let mask=0;mask<(1<<a.length);mask++){
    let chosen=[],cost=0,value=0;
    for(let i=0;i<a.length;i++)if(mask&(1<<i)){chosen.push(a[i]);cost+=a[i].price;value+=a[i].value;}
    if(cost<=B && value>best.reduce((s,x)=>s+x.value,0))best=chosen;
  }
  return pack(best,"Brute Force",performance.now()-start);
}
// Meet-in-the-middle: enumerate each half, then combine compatible subsets.
function meetInMiddle(a,B){
  const start=performance.now(), mid=Math.floor(a.length/2);
  function subsets(arr){
    const out=[];
    for(let mask=0;mask<(1<<arr.length);mask++){
      let cost=0,value=0,chosen=[];
      for(let j=0;j<arr.length;j++)if(mask&(1<<j)){cost+=arr[j].price;value+=arr[j].value;chosen.push(arr[j]);}
      if(cost<=B)out.push({cost,value,chosen});
    }
    return out;
  }
  const left=subsets(a.slice(0,mid)), right=subsets(a.slice(mid)).sort((x,y)=>x.cost-y.cost);
  const prefix=[];let best=null;
  for(const r of right){if(!best||r.value>best.value)best=r;prefix.push(best);}
  let answer={cost:0,value:0,chosen:[]};
  for(const l of left){
    let lo=0,hi=right.length-1,idx=-1,remaining=B-l.cost;
    while(lo<=hi){const m=(lo+hi)>>1;if(right[m].cost<=remaining){idx=m;lo=m+1;}else hi=m-1;}
    if(idx>=0){const r=prefix[idx];if(l.value+r.value>answer.value)answer={cost:l.cost+r.cost,value:l.value+r.value,chosen:l.chosen.concat(r.chosen)};}
    else if(l.value>answer.value)answer={...l};
  }
  return pack(answer.chosen,"Divide and Conquer",performance.now()-start);
}
function dynamicProgramming(a,B){
  const start=performance.now(), n=a.length;
  const dp=Array.from({length:n+1},()=>Array(B+1).fill(0));
  for(let i=1;i<=n;i++)for(let c=0;c<=B;c++){
    dp[i][c]=dp[i-1][c];
    if(a[i-1].price<=c)dp[i][c]=Math.max(dp[i][c],a[i-1].value+dp[i-1][c-a[i-1].price]);
  }
  let chosen=[],c=B;
  for(let i=n;i>0;i--)if(dp[i][c]!==dp[i-1][c]){chosen.push(a[i-1]);c-=a[i-1].price;}
  return pack(chosen.reverse(),"Dynamic Programming",performance.now()-start);
}
function greedy(a,B){
  const start=performance.now(), sorted=a.map((x,i)=>({...x,originalIndex:i,ratio:x.value/x.price})).sort((x,y)=>y.ratio-x.ratio);
  let chosen=[],cost=0;
  for(const x of sorted)if(cost+x.price<=B){chosen.push(a[x.originalIndex]);cost+=x.price;}
  return pack(chosen,"Greedy",performance.now()-start);
}
function makeCard(r,isBest){
  const div=document.createElement("article");div.className="result-card"+(isBest?" best":"");
  const names=r.chosen.length?r.chosen.map(x=>escapeHtml(x.name)).join(", "):"No items selected";
  div.innerHTML=`<span class="tag">${isBest?"Best exact result":r.name==="Greedy"?"Fast heuristic":"Exact method"}</span>
    <h3>${r.name}</h3><div class="metrics">
    <div class="metric"><small>Total price</small><strong>${money(r.cost)}</strong></div>
    <div class="metric"><small>Total value</small><strong>${r.value}</strong></div>
    <div class="metric"><small>Time</small><strong>${r.time.toFixed(3)} ms</strong></div></div>
    <p class="picked"><strong>Selected:</strong> ${names}</p>`;
  return div;
}
renderItems();