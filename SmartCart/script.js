const defaultItems=[{name:"Headphones",price:1800,value:80,emoji:"🎧"},{name:"Backpack",price:1200,value:60,emoji:"🎒"},{name:"Keyboard",price:1500,value:60,emoji:"⌨️"},{name:"Smart Watch",price:2500,value:90,emoji:"⌚"},{name:"Mouse",price:700,value:35,emoji:"🖱️"}];
let items=defaultItems.map(x=>({...x})), selectedAlgo="brute", lastResults=null;
const $=id=>document.getElementById(id);
function renderItems(){ $("items").innerHTML=items.map((it,i)=>`<div class="item-row"><div class="item-name"><span class="item-emoji">${it.emoji}</span><span>${escapeHtml(it.name)}</span></div><input class="item-input" aria-label="${it.name} price" type="number" min="0" value="${it.price}" data-i="${i}" data-field="price"/><input class="item-input" aria-label="${it.name} value" type="number" min="0" value="${it.value}" data-i="${i}" data-field="value"/><button class="remove-item" title="Remove item" data-remove="${i}">×</button></div>`).join("");}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function getData(){return {items:items.map((x,i)=>({...x,index:i})),budget:Math.max(0,Number($("budget").value)||0)}}
function bruteForce(data){let best={value:0,price:0,selected:[]};const n=data.items.length;for(let mask=0;mask<(1<<n);mask++){let price=0,value=0,selected=[];for(let i=0;i<n;i++)if(mask&(1<<i)){price+=data.items[i].price;value+=data.items[i].value;selected.push(i)}if(price<=data.budget&&value>best.value)best={value,price,selected}}return best}
function greedy(data){let sorted=data.items.slice().sort((a,b)=>(b.value/Math.max(1,b.price))-(a.value/Math.max(1,a.price)));let price=0,value=0,selected=[];for(const it of sorted){if(price+it.price<=data.budget){price+=it.price;value+=it.value;selected.push(it.index)}}return {value,price,selected}}
function dp(data){const n=data.items.length,B=Math.floor(data.budget);if(B>100000) return bruteForce(data);let table=Array.from({length:n+1},()=>Array(B+1).fill(0));for(let i=1;i<=n;i++){let item=data.items[i-1];for(let b=0;b<=B;b++){table[i][b]=table[i-1][b];if(item.price<=b)table[i][b]=Math.max(table[i][b],item.value+table[i-1][b-item.price])}}let selected=[],b=B;for(let i=n;i>0;i--){if(table[i][b]!==table[i-1][b]){selected.push(data.items[i-1].index);b-=data.items[i-1].price}}selected.reverse();let price=selected.reduce((s,i)=>s+data.items[i].price,0);return {value:table[n][B],price,selected}}
function backtracking(data){let best={value:0,price:0,selected:[]};function search(i,price,value,chosen){if(price>data.budget||i===data.items.length)return;if(value>best.value)best={value,price,selected:chosen.slice()};search(i+1,price+data.items[i].price,value+data.items[i].value,[...chosen,data.items[i].index]);search(i+1,price,value,chosen)}search(0,0,0,[]);return best}
const algorithms={brute:bruteForce,greedy,dp,backtracking},labels={brute:"Brute Force",greedy:"Greedy",dp:"Dynamic Programming",backtracking:"Backtracking"};
function resultFor(key){return algorithms[key](getData())}
function showResult(key,r,trace){$("resultTitle").textContent=labels[key];$("resultStatus").textContent="Completed";$("totalPrice").textContent="₹"+r.price.toLocaleString("en-IN");$("totalValue").textContent=r.value;$("selectedCount").textContent=r.selected.length;let budget=getData().budget;let pct=budget?Math.min(100,r.price/budget*100):0;$("progress").style.width=pct+"%";$("usedText").textContent="₹"+r.price.toLocaleString("en-IN")+" used";$("limitText").textContent="₹"+budget.toLocaleString("en-IN")+" limit";$("selectedItems").innerHTML=r.selected.length?r.selected.map(i=>`<div class="selected-chip">${items[i].emoji} ${escapeHtml(items[i].name)} <b>₹${items[i].price.toLocaleString("en-IN")}</b></div>`).join(""):`<div class="empty-state">No products selected for this budget.</div>`;$("trace").innerHTML=trace.map((t,i)=>`<div class="trace-line"><span class="trace-dot">${i+1}</span><span>${t}</span></div>`).join("");}
function traceFor(key,r){let chosen=r.selected.map(i=>items[i].name);const sum=r.selected.reduce((s,i)=>s+items[i].price,0);let lines=[];if(key==="brute"){lines=["Generate all possible subsets of products.","Check each subset: its total price must stay within the budget.","Keep the feasible subset with the highest value."]}else if(key==="greedy"){lines=["Calculate each product’s value ÷ price ratio.","Sort products from highest ratio to lowest.","Take an item if it fits; skip it otherwise. This is a fast heuristic, not always optimal."]}else if(key==="dp"){lines=["Create a table for items considered and budget amounts.","For each item, compare skipping it with taking it (if affordable).","Reconstruct the chosen items from the completed table."]}else{lines=["Start exploring the decision tree (take or skip each product).","Reject any branch whose total price exceeds the budget.","Keep the best value found among valid branches."]}lines.push(chosen.length?`Chosen: ${chosen.join(", ")}.`:"No products fit.");lines.push(`Final totals: ₹${sum} spent and value ${r.value}.`);return lines}
$("items").addEventListener("input",e=>{let inp=e.target.closest("input[data-i]");if(!inp)return;let i=+inp.dataset.i,field=inp.dataset.field;items[i][field]=Math.max(0,Number(inp.value)||0);});
$("items").addEventListener("click",e=>{let b=e.target.closest("[data-remove]");if(b){items.splice(+b.dataset.remove,1);renderItems();}});
$("addItem").onclick=()=>{items.push({name:"New item "+(items.length+1),price:500,value:25,emoji:"📦"});renderItems()};
document.querySelectorAll(".algo-button").forEach(b=>b.onclick=()=>{selectedAlgo=b.dataset.algo;document.querySelectorAll(".algo-button").forEach(x=>x.classList.toggle("selected",x===b));});
$("runBtn").onclick=()=>{let r=resultFor(selectedAlgo);lastResults={[selectedAlgo]:r};showResult(selectedAlgo,r,traceFor(selectedAlgo,r));};
$("compareBtn").onclick=()=>{let all={};for(let k of Object.keys(algorithms))all[k]=resultFor(k);lastResults=all;let max=Math.max(1,...Object.values(all).map(r=>r.value));$("comparison").innerHTML=Object.entries(all).map(([k,r])=>`<div class="compare-row"><span class="compare-name">${labels[k]}</span><div class="compare-track"><span style="width:${r.value/max*100}%"></span></div><span class="compare-value">${r.value}</span></div>`).join("");let bestKey=Object.keys(all).sort((a,b)=>all[b].value-all[a].value)[0];showResult(bestKey,all[bestKey],traceFor(bestKey,all[bestKey]));};
const codeSamples={
dp:`def knapsack_dp(items, budget):\n    # dp[b] stores the best value for budget b\n    dp = [0] * (budget + 1)\n\n    for price, value, name in items:\n        # Go backwards so an item is used only once\n        for b in range(budget, price - 1, -1):\n            dp[b] = max(dp[b], value + dp[b - price])\n\n    return dp[budget]\n\nproducts = [(1800, 80, "Headphones"),\n            (1200, 60, "Backpack"),\n            (1500, 60, "Keyboard")]\nprint(knapsack_dp(products, 4500))`,
greedy:`def knapsack_greedy(items, budget):\n    # Sort by value per rupee, highest first\n    items = sorted(items,\n        key=lambda item: item[1] / item[0], reverse=True)\n    chosen, price, value = [], 0, 0\n\n    for cost, score, name in items:\n        if price + cost <= budget:\n            chosen.append(name)\n            price += cost\n            value += score\n    return chosen, price, value`,
brute:`from itertools import combinations\n\ndef knapsack_brute(items, budget):\n    best = ([], 0, 0)\n    # Check every possible subset\n    for size in range(len(items) + 1):\n        for subset in combinations(items, size):\n            price = sum(x[0] for x in subset)\n            value = sum(x[1] for x in subset)\n            if price <= budget and value > best[2]:\n                best = ([x[2] for x in subset], price, value)\n    return best`,
backtracking:`def knapsack_backtracking(items, budget):\n    best = ([], 0, 0)\n\n    def search(i, price, value, chosen):\n        nonlocal best\n        if price > budget or i == len(items):\n            return  # stop this branch\n        if value > best[2]:\n            best = (chosen[:], price, value)\n\n        # Option 1: include current item\n        search(i + 1, price + items[i][0],\n               value + items[i][1], chosen + [items[i][2]])\n        # Option 2: skip current item\n        search(i + 1, price, value, chosen)\n\n    search(0, 0, 0, [])\n    return best`
};
function setCode(k){$("codeContent").textContent=codeSamples[k];document.querySelectorAll(".code-tab").forEach(t=>t.classList.toggle("active",t.dataset.code===k))}
document.querySelectorAll(".code-tab").forEach(t=>t.onclick=()=>setCode(t.dataset.code));
$("copyCode").onclick=async()=>{try{await navigator.clipboard.writeText($("codeContent").textContent);$("copyCode").textContent="Copied!";setTimeout(()=>$("copyCode").textContent="Copy code",1200)}catch{$("copyCode").textContent="Select & copy";}};
renderItems();setCode("dp");

const principleInfo={
brute:{title:"Brute Force",summary:"Exhaustively tries every subset of products. It checks whether each combination fits the budget and remembers the valid combination with the greatest value.",steps:["Create every possible include/skip combination for the products.","Calculate each combination’s total price and total value.","Discard combinations over budget.","Keep the valid combination with the highest value."],tip:"Guarantees an optimal answer, but the number of combinations grows exponentially: O(2ⁿ).",code:`from itertools import combinations

def brute_force(items, budget):
    best = ([], 0, 0)
    for size in range(len(items) + 1):
        for subset in combinations(items, size):
            price = sum(x[0] for x in subset)
            value = sum(x[1] for x in subset)
            if price <= budget and value > best[2]:
                best = ([x[2] for x in subset], price, value)
    return best`},
greedy:{title:"Greedy",summary:"Makes a locally attractive choice at each step: it ranks products by value per rupee and selects the next item if it fits.",steps:["Calculate value ÷ price for each product.","Sort products from the highest ratio to lowest.","Move through the sorted list and add a product if it still fits.","Return the selected products and totals."],tip:"Very fast and easy to implement, but for 0/1 Knapsack it may miss the globally best combination.",code:`def greedy(items, budget):
    ordered = sorted(items,
        key=lambda x: x[1] / x[0], reverse=True)
    chosen, price, value = [], 0, 0
    for cost, score, name in ordered:
        if price + cost <= budget:
            chosen.append(name)
            price += cost
            value += score
    return chosen, price, value`},
dp:{title:"Dynamic Programming",summary:"Solves smaller budget subproblems and stores their best values. Each item is either skipped or included once, and the best decision is reused.",steps:["Initialize a DP array for every budget from 0 to the limit.","For each product, update budget cells from high to low.","Compare skipping the product with taking it plus the best smaller-budget result.","The final DP cell contains the optimal total value."],tip:"Finds an optimal solution in O(nW) time, where W is the budget (pseudo-polynomial). Reverse iteration ensures each item is used only once.",code:`def knapsack_dp(items, budget):
    dp = [0] * (budget + 1)
    for price, value, name in items:
        # Reverse update: don't reuse this item
        for b in range(budget, price - 1, -1):
            dp[b] = max(dp[b],
                        value + dp[b - price])
    return dp[budget]`},
backtracking:{title:"Backtracking",summary:"Builds a decision tree. At every product, it explores taking or skipping it, while stopping a branch as soon as its price exceeds the budget.",steps:["Start from the first product with an empty cart.","Branch into two decisions: take it or skip it.","Stop and return from any branch that exceeds the budget.","Track the best valid value found during the search."],tip:"Can reduce work by pruning invalid branches, but worst-case time remains exponential: O(2ⁿ).",code:`def backtracking(items, budget):
    best = ([], 0, 0)
    def search(i, price, value, chosen):
        nonlocal best
        if price > budget:
            return  # prune this branch
        if value > best[2]:
            best = (chosen[:], price, value)
        if i == len(items):
            return
        # take current product
        search(i+1, price+items[i][0],
               value+items[i][1], chosen+[items[i][2]])
        # skip current product
        search(i+1, price, value, chosen)
    search(0, 0, 0, [])
    return best`}
};
function showPrinciple(k){const info=principleInfo[k];$("principleTitle").textContent=info.title;$("principleSummary").textContent=info.summary;$("principleSteps").innerHTML=info.steps.map(s=>`<li>${escapeHtml(s)}</li>`).join("");$("principleTip").textContent=info.tip;$("principleCode").textContent=info.code;document.querySelectorAll(".principle-tab").forEach(t=>t.classList.toggle("active",t.dataset.principle===k));}
document.querySelectorAll(".principle-tab").forEach(t=>t.onclick=()=>showPrinciple(t.dataset.principle));
$("principleCopy").onclick=async()=>{try{await navigator.clipboard.writeText($("principleCode").textContent);$("principleCopy").textContent="Copied!";setTimeout(()=>$("principleCopy").textContent="Copy code",1300)}catch{$("principleCopy").textContent="Select & copy"}};
showPrinciple("brute");
