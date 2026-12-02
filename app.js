const $ = (id) => document.getElementById(id);
const sampleItems = [{weight:2,value:12},{weight:1,value:10},{weight:3,value:20},{weight:2,value:15},{weight:5,value:25}];
let activeAlgorithm = "brute";
let results = null;
const names = {brute:"Brute force",greedy:"Greedy",dp:"Dynamic programming",backtrack:"Backtracking"};
const descriptions = {
 brute:"Try every possible subset and keep the best valid one.",
 greedy:"Sort items by value per unit of weight, then take the best ratio items that fit.",
 dp:"Build answers for smaller capacities and use them to solve larger capacities.",
 backtrack:"Explore include/exclude choices recursively, pruning branches that exceed capacity."
};
const complexities = {
 brute:{time:"O(n · 2ⁿ)",space:"O(n)",kicker:"APPROACH 01 / EXHAUSTIVE SEARCH",note:"Brute force checks every subset. It guarantees an optimal answer, but its work doubles with every extra item."},
 greedy:{time:"O(n log n)",space:"O(n)",kicker:"APPROACH 02 / LOCAL BEST CHOICE",note:"Greedy is fast, but it is not guaranteed to be optimal for 0/1 knapsack because an early high-ratio choice can block a better combination."},
 dp:{time:"O(nW)",space:"O(nW)",kicker:"APPROACH 03 / OPTIMAL SUBPROBLEMS",note:"Dynamic programming guarantees an optimal answer. W is the integer capacity; memory and runtime grow with both item count and capacity."},
 backtrack:{time:"O(2ⁿ) worst case",space:"O(n)",kicker:"APPROACH 04 / SEARCH WITH PRUNING",note:"Backtracking can skip overweight branches. Its worst case is still exponential, but pruning may reduce the work on particular inputs."}
};

function renderItems(items=sampleItems){
 const body=$("itemsBody"); body.innerHTML="";
 items.forEach((item,i)=>{
  const tr=document.createElement("tr");
  tr.innerHTML=`<td>ITEM ${String(i+1).padStart(2,"0")}</td><td><input aria-label="Weight of item ${i+1}" type="number" min="1" max="2000" step="1" value="${item.weight}" data-field="weight" data-index="${i}"></td><td><input aria-label="Value of item ${i+1}" type="number" min="1" max="100000" step="1" value="${item.value}" data-field="value" data-index="${i}"></td><td><button class="remove-btn" aria-label="Remove item ${i+1}" data-remove="${i}">×</button></td>`;
  body.appendChild(tr);
 });
 $("itemCount").textContent=`${items.length} ITEMS`;
 $("previewCount").textContent=items.length;
}
function readInput(){
 const capacity=Number($("capacity").value);
 const rows=[...$("itemsBody").querySelectorAll("tr")];
 const items=rows.map((row)=>({weight:Number(row.querySelector('[data-field="weight"]').value),value:Number(row.querySelector('[data-field="value"]').value)}));
 if(!Number.isInteger(capacity)||capacity<1||capacity>2000) return {error:"Capacity must be a whole number between 1 and 2,000."};
 if(items.length<1||items.length>12) return {error:"Please enter between 1 and 12 items."};
 for(let i=0;i<items.length;i++){
  if(!Number.isInteger(items[i].weight)||items[i].weight<1||items[i].weight>2000) return {error:`Item ${i+1}: weight must be a whole number between 1 and 2,000.`};
  if(!Number.isInteger(items[i].value)||items[i].value<1||items[i].value>100000) return {error:`Item ${i+1}: value must be a whole number between 1 and 100,000.`};
 }
 return {capacity,items};
}
function better(candidate,best){return candidate.value>best.value||(candidate.value===best.value&&candidate.weight<best.weight);}
function bruteForce(items,capacity){
 let best={value:0,weight:0,indices:[]},checks=0;const n=items.length;
 for(let mask=0;mask<(1<<n);mask++){
  checks++;let weight=0,value=0,indices=[];
  for(let i=0;i<n;i++)if(mask&(1<<i)){weight+=items[i].weight;value+=items[i].value;indices.push(i);}
  if(weight<=capacity&&better({value,weight},best))best={value,weight,indices};
 }
 return {...best,work:checks};
}
function greedy(items,capacity){
 const sorted=items.map((x,i)=>({...x,index:i,ratio:x.value/x.weight})).sort((a,b)=>b.ratio-a.ratio||a.index-b.index);
 let weight=0,value=0,indices=[],work=0;
 for(const item of sorted){work++;if(weight+item.weight<=capacity){weight+=item.weight;value+=item.value;indices.push(item.index);}}
 indices.sort((a,b)=>a-b);return {weight,value,indices,work};
}
function dynamicProgramming(items,capacity){
 const n=items.length,dp=Array.from({length:n+1},()=>Array(capacity+1).fill(0));
 for(let i=1;i<=n;i++)for(let w=0;w<=capacity;w++){
  dp[i][w]=dp[i-1][w];
  if(items[i-1].weight<=w)dp[i][w]=Math.max(dp[i][w],items[i-1].value+dp[i-1][w-items[i-1].weight]);
 }
 let w=capacity,indices=[];
 for(let i=n;i>0;i--)if(dp[i][w]!==dp[i-1][w]){indices.push(i-1);w-=items[i-1].weight;}
 indices.reverse();const weight=indices.reduce((s,i)=>s+items[i].weight,0);
 return {value:dp[n][capacity],weight,indices,work:n*(capacity+1)};
}
function backtracking(items,capacity){
 let best={value:0,weight:0,indices:[]},nodes=0;
 function visit(i,weight,value,chosen){
  nodes++;
  if(weight>capacity)return;
  if(i===items.length){const candidate={weight,value};if(better(candidate,best))best={...candidate,indices:[...chosen]};return;}
  visit(i+1,weight+items[i].weight,value+items[i].value,[...chosen,i]);
  visit(i+1,weight,value,chosen);
 }
 visit(0,0,0,[]);return {...best,work:nodes};
}
function runAll(input){
 const {items,capacity}=input;
 return {brute:bruteForce(items,capacity),greedy:greedy(items,capacity),dp:dynamicProgramming(items,capacity),backtrack:backtracking(items,capacity),items,capacity};
}
function stepsFor(key,items,capacity){
 const n=items.length;
 const content={
 brute:[`Start with an empty best solution (value 0, weight 0).`,`Generate all 2ⁿ = ${2**n} possible include/exclude combinations.`,`For each combination, add the selected items' weights and values.`,`Discard combinations heavier than capacity (${capacity}).`,`Keep the valid combination with the greatest value.`],
 greedy:[`Calculate value ÷ weight for every item.`,`Sort items from highest ratio to lowest ratio.`,`Visit items in that order, taking an item if it still fits.`,`Stop after every item has been considered.`,`This is a quick heuristic; it does not test all combinations.`],
 dp:[`Create a table with ${n+1} rows (items considered) and ${capacity+1} columns (capacities).`,`For each item and capacity, first copy the value from the row above (exclude it).`,`If the item fits, compare that value with item value + the best value at the remaining capacity (include it).`,`The bottom-right table cell gives the optimal value.`,`Trace upward through the table to recover the chosen items.`],
 backtrack:[`Start at item 1 with current weight and value equal to zero.`,`At each item, branch into two choices: include it or exclude it.`,`If a branch exceeds capacity (${capacity}), stop exploring that branch.`,`At a leaf (all items decided), compare its value with the best valid solution.`,`Return the best solution found after exploring the search tree.`]
 };
 return content[key];
}
function renderResult(key){
 if(!results)return;activeAlgorithm=key;const r=results[key],c=complexities[key],items=results.items;
 document.querySelectorAll(".algorithm-tab").forEach(btn=>{const active=btn.dataset.algo===key;btn.classList.toggle("active",active);btn.setAttribute("aria-selected",String(active));});
 $("algorithmKicker").textContent=c.kicker;$("algorithmTitle").textContent=names[key];$("algorithmSubtitle").textContent=descriptions[key];
 $("bestValue").textContent=r.value;$("totalWeight").textContent=`${r.weight} / ${results.capacity}`;$("selectedCount").textContent=r.indices.length;
 $("timeComplexity").textContent=c.time;$("spaceComplexity").textContent=c.space;$("selectedLabel").textContent=`(${r.indices.length})`;
 const selected=$("selectedItems");selected.innerHTML="";
 if(!r.indices.length)selected.innerHTML='<span class="muted">No items selected.</span>';
 r.indices.forEach(i=>{const chip=document.createElement("span");chip.className="item-chip";chip.textContent=`Item ${i+1} · W ${items[i].weight} · V ${items[i].value}`;selected.appendChild(chip);});
 $("stepsList").innerHTML="";stepsFor(key,items,results.capacity).forEach(s=>{const li=document.createElement("li");li.textContent=s;$("stepsList").appendChild(li);});
 $("algorithmNote").textContent=c.note;
}
function renderComparison(){
 const grid=$("comparisonGrid");grid.innerHTML="";
 const optimum=results.dp.value;
 ["brute","greedy","dp","backtrack"].forEach(key=>{
  const r=results[key],card=document.createElement("div");card.className="comparison-card"+(r.value===optimum?" best":"");
  const title=document.createElement("h4");title.textContent=names[key];
  const value=document.createElement("strong");value.textContent=r.value;
  const detail=document.createElement("p");detail.textContent=`Weight ${r.weight} · ${r.indices.length} item(s)`;
  const work=document.createElement("p");work.textContent=`Operations counted: ${r.work.toLocaleString()}`;
  card.append(title,value,detail,work);grid.appendChild(card);
 });
}
function updatePreview(){
 const v=Number($("capacity").value);$("capacityPreview").textContent=Number.isFinite(v)?v:"—";
 $("capacityMeter").style.width=`${Math.max(0,Math.min(100,(v/2000)*100))}%`;
 $("previewCount").textContent=$("itemsBody").querySelectorAll("tr").length;
}
$("itemsBody").addEventListener("click",e=>{
 const btn=e.target.closest("[data-remove]");if(!btn)return;
 if($("itemsBody").querySelectorAll("tr").length<=1){showError("At least one item is required.");return;}
 const rows=[...$("itemsBody").querySelectorAll("tr")].map(row=>({weight:row.querySelector('[data-field="weight"]').value,value:row.querySelector('[data-field="value"]').value}));
 rows.splice(Number(btn.dataset.remove),1);renderItems(rows);updatePreview();
});
$("addItemBtn").addEventListener("click",()=>{
 const rows=[...$("itemsBody").querySelectorAll("tr")];
 if(rows.length>=12){showError("A maximum of 12 items is supported so exhaustive algorithms remain responsive.");return;}
 const values=rows.map(row=>({weight:Number(row.querySelector('[data-field="weight"]').value)||1,value:Number(row.querySelector('[data-field="value"]').value)||1}));
 values.push({weight:1,value:1});renderItems(values);updatePreview();$("validation").textContent="New item added. Enter its weight and value.";
});
$("capacity").addEventListener("input",updatePreview);
$("sampleBtn").addEventListener("click",()=>{$("capacity").value=15;renderItems(sampleItems);updatePreview();showMessage("Sample data loaded. Run the algorithms to compare results.");});
function showError(msg){$("validation").textContent=msg;$("validation").classList.add("error");}
function showMessage(msg){$("validation").textContent=msg;$("validation").classList.remove("error");}
$("solveBtn").addEventListener("click",()=>{
 const input=readInput();if(input.error){showError(input.error);return;}
 showMessage("All four algorithms have been run on the same input.");
 results=runAll(input);$("resultStatus").textContent="COMPUTED SUCCESSFULLY";$("resultStatus").style.color="var(--mint)";$("resultStatus").style.borderColor="#356451";
 renderComparison();renderResult(activeAlgorithm);$("results").scrollIntoView({behavior:"smooth",block:"start"});
});
document.querySelectorAll(".algorithm-tab").forEach(btn=>btn.addEventListener("click",()=>renderResult(btn.dataset.algo)));
renderItems();updatePreview();
