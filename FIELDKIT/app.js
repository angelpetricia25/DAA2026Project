const sample=[
 {name:"Trauma medical kit",weight:3.2,value:10},{name:"Portable radio",weight:1.4,value:8},
 {name:"Water purification set",weight:1.1,value:7},{name:"Emergency food pack",weight:2.5,value:9},
 {name:"Power bank",weight:0.8,value:5},{name:"Thermal blanket",weight:0.6,value:4},
 {name:"First-aid refill",weight:1.7,value:6},{name:"Navigation device",weight:0.9,value:7}
];
let items=sample.map(x=>({...x})),results={},active="brute";
const el=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function renderItems(){
 el("count").textContent=items.length;
 el("items").innerHTML=items.map((x,i)=>"<tr><td><input class='name' data-i='"+i+"' data-k='name' value='"+esc(x.name)+"' maxlength='45'></td><td><input type='number' min='.1' max='100' step='.1' data-i='"+i+"' data-k='weight' value='"+x.weight+"'></td><td><input type='number' min='1' max='1000' step='1' data-i='"+i+"' data-k='value' value='"+x.value+"'></td><td><button data-del='"+i+"' aria-label='Remove item'>×</button></td></tr>").join("");
}
el("items").addEventListener("change",e=>{let i=Number(e.target.dataset.i),k=e.target.dataset.k;if(k&&items[i])items[i][k]=k==="name"?e.target.value:Number(e.target.value);});
el("items").addEventListener("click",e=>{if(e.target.dataset.del!==undefined){items.splice(Number(e.target.dataset.del),1);renderItems();}});
el("add").onclick=()=>{if(items.length>=22){el("error").textContent="Maximum 22 items for responsive exhaustive search.";return;}items.push({name:"New supply",weight:1,value:1});renderItems();};
el("reset").onclick=()=>{items=sample.map(x=>({...x}));el("cap").value=8;el("error").textContent="";renderItems();};
function validate(){
 const c=Number(el("cap").value);
 if(!Number.isFinite(c)||c<=0||c>100)return "Capacity must be between 0.1 and 100 kg.";if(Math.abs(c*10-Math.round(c*10))>1e-8)return "Use at most one decimal place for capacity.";
 if(!items.length)return "Add at least one supply item.";
 if(items.length>22)return "Use 22 items or fewer.";
 for(let i=0;i<items.length;i++){const x=items[i];if(!x.name.trim())return "Item "+(i+1)+": enter a name.";if(!Number.isFinite(Number(x.weight))||x.weight<=0||x.weight>100)return "Item "+(i+1)+": invalid weight.";if(Math.abs(Number(x.weight)*10-Math.round(Number(x.weight)*10))>1e-8)return "Item "+(i+1)+": use at most one decimal place for weight.";if(!Number.isInteger(Number(x.value))||x.value<=0||x.value>1000)return "Item "+(i+1)+": priority must be a whole number from 1 to 1000.";}
 return "";
}
const score=a=>({chosen:a,totalWeight:a.reduce((s,x)=>s+x.weight,0),totalValue:a.reduce((s,x)=>s+x.value,0)});
function brute(d,c){
 let bestValue=0,bestMask=0,checks=0;
 function visit(i,w,v,mask){if(i===d.length){checks++;if(w<=c+1e-9&&v>bestValue){bestValue=v;bestMask=mask;}return;}visit(i+1,w+d[i].weight,v+d[i].value,mask|(1<<i));visit(i+1,w,v,mask);}
 visit(0,0,0,0);const chosen=d.filter((x,i)=>bestMask&(1<<i));
 return {...score(chosen),checks,steps:["Generate all 2ⁿ possible include/exclude combinations.","At each leaf, evaluate the total weight and priority.","Reject combinations exceeding backpack capacity.","Keep the valid combination with the highest total priority."]};
}
function greedy(d,c){
 const sorted=[...d].sort((a,b)=>b.value/b.weight-a.value/a.weight);let a=[],w=0,checks=0;
 for(const x of sorted){checks++;if(w+x.weight<=c+1e-9){a.push(x);w+=x.weight;}}
 return {...score(a),checks,steps:["Calculate each item's priority-to-weight ratio.","Sort items from highest ratio to lowest.","Scan the sorted list and take each item if it fits.","Finish after every item has been considered."]};
}
function dp(d,c){
 const W=Math.round(c*10),weights=d.map(x=>Math.round(x.weight*10)),n=d.length;
 const table=Array.from({length:n+1},()=>Array(W+1).fill(0));
 for(let i=1;i<=n;i++)for(let w=0;w<=W;w++){table[i][w]=table[i-1][w];if(weights[i-1]<=w)table[i][w]=Math.max(table[i][w],d[i-1].value+table[i-1][w-weights[i-1]]);}
 let w=W,a=[];for(let i=n;i>0;i--)if(table[i][w]!==table[i-1][w]){a.push(d[i-1]);w-=weights[i-1];}a.reverse();
 return {...score(a),checks:n*(W+1),table,W,steps:["Create dp[i][w], the best priority using the first i items and capacity w.","Initialize row zero and capacity zero to zero.","For each item, compare skipping it with taking it if it fits.","Trace backward through the table to recover selected supplies."]};
}
function backtrack(d,c){
 let bestValue=0,bestMask=0,checks=0,pruned=0;
 function visit(i,w,v,mask){checks++;if(w>c+1e-9){pruned++;return;}if(i===d.length){if(v>bestValue){bestValue=v;bestMask=mask;}return;}visit(i+1,w+d[i].weight,v+d[i].value,mask|(1<<i));visit(i+1,w,v,mask);}
 visit(0,0,0,0);const chosen=d.filter((x,i)=>bestMask&(1<<i));
 return {...score(chosen),checks,pruned,steps:["Start at the root with no supplies selected.","For each item, branch into include and exclude choices.","Prune a branch immediately when its weight exceeds capacity.","At each complete valid selection, update the best priority."]};
}
const meta={brute:["Brute Force","O(2ⁿ)","O(n) auxiliary"],greedy:["Greedy","O(n log n)","O(n)"],dp:["Dynamic Programming","O(nW)","O(nW)"],back:["Backtracking","O(2ⁿ) worst case","O(n) recursion"]};
function run(){
 const error=validate();el("error").textContent=error;if(error){el("status").textContent="INPUT ERROR";return;}
 const data=items.map((x,i)=>({...x,weight:Number(x.weight),value:Number(x.value),id:i})),capacity=Number(el("cap").value);
 results={};const methods={brute,greedy,dp,back:backtrack};
 for(const key of ["brute","greedy","dp","back"]){const start=performance.now();results[key]=methods[key](data,capacity);results[key].ms=performance.now()-start;}
 el("status").textContent="COMPUTED · "+data.length+" ITEMS";show(active);el("lab").scrollIntoView({behavior:"smooth"});
}
function show(key){
 active=key;document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("active",b.dataset.a===key));
 const r=results[key];if(!r){el("result").innerHTML="<div class='empty'><strong>⌁</strong><h3>Ready when you are.</h3><p>Enter supplies and capacity, then run all four algorithms.</p></div>";return;}
 const m=meta[key],picked=r.chosen.length?r.chosen.map(x=>"<div><span>"+esc(x.name)+"</span><span>"+x.weight.toFixed(1)+" kg · "+x.value+" pts</span></div>").join(""):"<p>No supplies selected for this capacity.</p>";
 const steps=r.steps.map(x=>"<li>"+esc(x)+"</li>").join("");
 let note=key==="greedy"?"Greedy is fast but is not guaranteed optimal for 0/1 knapsack. A locally best ratio can block a better overall combination.":key==="back"?"Pruned "+r.pruned+" overweight branches. Pruning helps in practice, but worst-case time remains exponential.":key==="brute"?"Exact method: checks every subset. The 22-item limit keeps the browser demonstration responsive.":"Weights are scaled to tenths of a kilogram. W is the capacity measured in 0.1 kg units.";
 let extra="";
 if(key==="dp"){
  const stride=Math.max(1,Math.ceil((r.W+1)/22));let table="<div class='dpwrap'><table class='dp'><thead><tr><th>ITEM / KG</th>";
  for(let w=0;w<=r.W;w+=stride)table+="<th>"+(w/10).toFixed(1)+"</th>";
  table+="</tr></thead><tbody>";
  for(let i=0;i<r.table.length;i++){table+="<tr><th>"+(i===0?"NONE":esc(items[i-1].name))+"</th>";for(let w=0;w<=r.W;w+=stride)table+="<td class='"+(i===r.table.length-1&&w===r.W?"hit":"")+"'>"+r.table[i][w]+"</td>";table+="</tr>";}
  extra="<h4 style='margin-top:22px'>DP TABLE · SAMPLED CAPACITY COLUMNS</h4>"+table+"</tbody></table></div><p class='hint'>Columns show capacity in kg. Up to 23 columns are shown for readability.</p>";
 }
 el("result").innerHTML="<div class='resulthead'><div><div class='kicker'>APPROACH 0"+(["brute","greedy","dp","back"].indexOf(key)+1)+" / "+m[1]+"</div><h3>"+m[0]+"</h3><p class='hint'>Computed for the current inventory and backpack capacity.</p></div><div class='metrics'><div class='metric'><span>MAX PRIORITY</span><b>"+r.totalValue+"</b></div><div class='metric'><span>TOTAL WEIGHT</span><b>"+r.totalWeight.toFixed(1)+" kg</b></div><div class='metric'><span>EXECUTION</span><b>"+r.ms.toFixed(3)+" ms</b></div></div></div><div class='metrics' style='margin-top:14px'><div class='metric'><span>TIME COMPLEXITY</span><b>"+m[1]+"</b></div><div class='metric'><span>SPACE COMPLEXITY</span><b>"+m[2]+"</b></div><div class='metric'><span>STATES / ITERATIONS</span><b>"+r.checks.toLocaleString()+"</b></div></div><div class='cols'><div><h4>SELECTED SUPPLIES · "+r.chosen.length+"</h4><div class='picked'>"+picked+"</div></div><div><h4>HOW IT WORKS</h4><ol class='steps'>"+steps+"</ol></div></div><div class='note'>"+note+"</div>"+extra;
}
document.querySelectorAll("#tabs button").forEach(b=>b.onclick=()=>show(b.dataset.a));
el("solve").onclick=run;renderItems();
