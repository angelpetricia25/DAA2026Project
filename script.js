(() => {
"use strict";
const $ = id => document.getElementById(id);
const exampleTasks = [
  {name:"Mathematics", hours:3, priority:10},
  {name:"Data Structures", hours:2, priority:9},
  {name:"Python Programming", hours:2, priority:8},
  {name:"Database Systems", hours:3, priority:7},
  {name:"English", hours:1, priority:5}
];
let current = null;
let activeAlgorithm = "brute";
const fmt = n => Number(n).toLocaleString("en-IN");
const esc = value => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));

function parseInput() {
  const capacityRaw = $("capacity").value.trim();
  if (!capacityRaw) throw new Error("Enter the number of available study hours.");
  const capacity = Number(capacityRaw);
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 1000)
    throw new Error("Available study hours must be a whole number between 1 and 1000.");
  const lines = $("tasks").value.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  if (!lines.length) throw new Error("Enter at least one study task.");
  if (lines.length > 12) throw new Error("Enter no more than 12 tasks so every combination can be displayed.");
  const names = new Set();
  const tasks = lines.map((line, index) => {
    const parts = line.split(",").map(x => x.trim());
    if (parts.length !== 3) throw new Error(`Line ${index + 1}: use Task Name, Study Hours, Priority Score.`);
    const [name, hoursText, priorityText] = parts;
    if (!name) throw new Error(`Line ${index + 1}: task name cannot be empty.`);
    if (names.has(name.toLowerCase())) throw new Error(`Line ${index + 1}: task names must be unique.`);
    names.add(name.toLowerCase());
    const hours = Number(hoursText), priority = Number(priorityText);
    if (!Number.isInteger(hours) || hours <= 0) throw new Error(`Line ${index + 1}: study hours must be a positive whole number.`);
    if (!Number.isInteger(priority) || priority <= 0) throw new Error(`Line ${index + 1}: priority score must be a positive whole number.`);
    if (hours > capacity) return {name, hours, priority};
    return {name, hours, priority};
  });
  return {capacity, tasks};
}
function scoreOf(items) { return items.reduce((s,t)=>s+t.priority,0); }
function hoursOf(items) { return items.reduce((s,t)=>s+t.hours,0); }
function solution(items, operations, steps) {
  return {items:[...items], hours:hoursOf(items), value:scoreOf(items), operations, steps};
}
function enumerateCombinations(tasks, capacity) {
  const rows=[]; let valid=0;
  const total=2 ** tasks.length;
  for(let mask=0; mask<total; mask++) {
    const selected=[];
    for(let i=0;i<tasks.length;i++) if(mask & (1<<i)) selected.push(tasks[i]);
    const hours=hoursOf(selected), value=scoreOf(selected), fits=hours<=capacity;
    if(fits) valid++;
    rows.push({number:mask+1, selected, hours, value, fits});
  }
  return {rows,valid,total};
}
function runBrute(tasks, capacity) {
  let best=[], bestValue=0, operations=0;
  const steps=["Start with an empty selection and examine every possible subset of study tasks."];
  const total=2 ** tasks.length;
  for(let mask=0;mask<total;mask++) {
    operations++;
    const chosen=[]; let h=0,v=0;
    for(let i=0;i<tasks.length;i++) if(mask & (1<<i)) { chosen.push(tasks[i]); h+=tasks[i].hours; v+=tasks[i].priority; }
    if(h<=capacity && v>bestValue) {
      best=[...chosen]; bestValue=v;
      if(steps.length<55) steps.push(`Combination ${mask+1}: ${chosen.map(t=>t.name).join(", ") || "No tasks"} uses ${h} hour(s), earns priority ${v}. New best selection.`);
    }
  }
  steps.push(`Checked all ${total} combinations. ${operations} subsets were evaluated.`);
  steps.push(`Best valid selection: ${best.map(t=>t.name).join(", ") || "No tasks"}, using ${hoursOf(best)} hour(s), with priority ${bestValue}.`);
  return solution(best,operations,steps);
}
function runGreedy(tasks, capacity) {
  const sorted=tasks.map((task,index)=>({...task,index,ratio:task.priority/task.hours}))
    .sort((a,b)=>b.ratio-a.ratio || b.priority-a.priority || a.index-b.index);
  let used=0, chosen=[],operations=0;
  const steps=["Calculate each task's priority-per-hour ratio, then sort tasks from highest ratio to lowest."];
  sorted.forEach(t=>{
    operations++;
    const fits=used+t.hours<=capacity;
    steps.push(`${t.name}: priority/hour = ${t.priority}/${t.hours} = ${t.ratio.toFixed(2)}. ${fits?"Select it because it fits.":"Skip it because it would exceed the remaining time."}`);
    if(fits){chosen.push(t);used+=t.hours;}
  });
  steps.push(`Greedy selection uses ${used} hour(s) and has total priority ${scoreOf(chosen)}.`);
  return solution(chosen,operations,steps);
}
function runDP(tasks, capacity) {
  const n=tasks.length, dp=Array.from({length:n+1},()=>Array(capacity+1).fill(0));
  let operations=0;
  const steps=["Create a table where dp[i][w] stores the maximum priority using the first i tasks within w hours."];
  for(let i=1;i<=n;i++){
    const task=tasks[i-1];
    for(let w=0;w<=capacity;w++){
      operations++;
      dp[i][w]=dp[i-1][w];
      if(task.hours<=w) dp[i][w]=Math.max(dp[i][w],task.priority+dp[i-1][w-task.hours]);
    }
    if(steps.length<35) steps.push(`Process ${task.name} (${task.hours} hour(s), priority ${task.priority}). The best value for the full ${capacity}-hour budget is now ${dp[i][capacity]}.`);
  }
  const chosen=[];let w=capacity;
  for(let i=n;i>0;i--) if(dp[i][w]!==dp[i-1][w]) {chosen.push(tasks[i-1]);w-=tasks[i-1].hours;}
  chosen.reverse();
  steps.push(`Read the final table value: maximum priority = ${dp[n][capacity]}. Trace backwards to identify selected tasks.`);
  steps.push(`Selected ${chosen.map(t=>t.name).join(", ") || "no tasks"}; total ${hoursOf(chosen)} hour(s), priority ${scoreOf(chosen)}.`);
  return solution(chosen,operations,steps);
}
function runBacktracking(tasks, capacity) {
  const ordered=tasks.map((t,i)=>({...t,index:i})).sort((a,b)=>b.priority/a.hours-b.priority/b.hours);
  let best=[],bestValue=0,states=0,pruned=0;
  const steps=["Explore the decision tree. At each task, branch into include and exclude choices.","Use an optimistic upper bound: current priority plus every remaining task's priority. If this cannot beat the best answer, prune that branch."];
  function search(i,chosen,used,value){
    states++;
    if(value>bestValue){bestValue=value;best=[...chosen];}
    if(i===ordered.length)return;
    let upper=value;
    for(let j=i;j<ordered.length;j++) upper+=ordered[j].priority;
    if(upper<=bestValue){pruned++;if(steps.length<55)steps.push(`Prune branch at ${i}: optimistic priority ${upper} cannot exceed current best ${bestValue}.`);return;}
    const task=ordered[i];
    if(used+task.hours<=capacity){
      if(steps.length<55)steps.push(`Include ${task.name}: time ${used+task.hours}/${capacity} hours, priority ${value+task.priority}.`);
      chosen.push(task);search(i+1,chosen,used+task.hours,value+task.priority);chosen.pop();
    } else if(steps.length<55) steps.push(`Cannot include ${task.name}: it would exceed the ${capacity}-hour limit.`);
    if(steps.length<55)steps.push(`Explore the branch that excludes ${task.name}.`);
    search(i+1,chosen,used,value);
  }
  search(0,[],0,0);
  best.sort((a,b)=>a.index-b.index);
  steps.push(`Search completed: ${states} states visited and ${pruned} branches pruned.`);
  steps.push(`Best valid selection has priority ${bestValue} and uses ${hoursOf(best)} hour(s).`);
  return solution(best,states,steps);
}
function runAll(tasks,capacity){
  return {
    brute:runBrute(tasks,capacity),
    greedy:runGreedy(tasks,capacity),
    dp:runDP(tasks,capacity),
    backtracking:runBacktracking(tasks,capacity)
  };
}
function renderCombinations(data,capacity){
  $("combinationCounts").innerHTML=`<span>Combinations <b>${fmt(data.total)}</b></span><span>Valid <b>${fmt(data.valid)}</b></span><span>Over limit <b>${fmt(data.total-data.valid)}</b></span>`;
  $("combinationRows").innerHTML=data.rows.map(r=>`<tr><td>${r.number}</td><td>${r.selected.length?r.selected.map(t=>esc(t.name)).join(", "):"<i>No tasks selected</i>"}</td><td>${r.hours} hrs</td><td>${r.value}</td><td><span class="${r.fits?"valid":"invalid"}">${r.fits?"Valid":"Over time limit"}</span></td></tr>`).join("");
  $("tableFoot").textContent=`Showing all ${data.total} combinations. Valid selections stay within the ${capacity}-hour study limit.`;
}
function renderSummary(best,capacity){
  $("summaryEmpty").classList.add("hidden");$("summary").classList.remove("hidden");
  $("bestValue").textContent=fmt(best.value);$("usedHours").textContent=`${best.hours} hrs`;
  $("totalHours").textContent=`${capacity} hrs`;$("selectedCount").textContent=best.items.length;
  $("remainingHours").textContent=`${capacity-best.hours} hrs`;
  $("selectedTasks").innerHTML=best.items.length?best.items.map(t=>`<div class="selected-item"><b>${esc(t.name)}</b><span>${t.hours} hr · priority ${t.priority}</span></div>`).join(""):`<span class="muted">No task fits within this time limit.</span>`;
}
const descriptions={
  brute:{tag:"EXHAUSTIVE SEARCH",name:"Brute Force Algorithm",desc:"Brute Force checks every possible selection of study tasks, ignores selections that exceed the available hours, and keeps the valid selection with the highest priority score.",time:"O(n × 2ⁿ)",space:"O(n)",optimal:"Yes",how:["Generate every possible subset of study tasks.","Calculate the total study hours and priority score for each subset.","Reject a subset if its total hours exceed the available time.","Keep the valid subset with the highest priority score."]},
  greedy:{tag:"LOCAL BEST CHOICE",name:"Greedy Algorithm",desc:"Greedy sorts tasks by priority per study hour. It selects each task in that order whenever it fits in the remaining time. This is fast, but a locally attractive choice may not produce the best overall plan.",time:"O(n log n)",space:"O(n)",optimal:"No",how:["Calculate priority divided by study hours for every task.","Sort tasks by this ratio in descending order.","Start with zero hours and zero priority.","Select the next task if it fits in the remaining time; otherwise skip it.","Return the selected tasks. The result is not guaranteed to be globally optimal."]},
  dp:{tag:"OPTIMAL TABLE METHOD",name:"Dynamic Programming Algorithm",desc:"Dynamic Programming solves smaller task-selection subproblems and stores their best values in a table. It uses those saved results to find the maximum priority for the full time budget.",time:"O(n × W)",space:"O(n × W)",optimal:"Yes",how:["Create a table for the first i tasks and each time capacity from 0 to W.","For each task, compare excluding it with including it if it fits.","Store the larger priority value in the table.","Trace backwards through the table to identify the selected tasks.","The final cell gives the maximum priority score."]},
  backtracking:{tag:"SEARCH WITH PRUNING",name:"Backtracking Algorithm",desc:"Backtracking explores include-or-exclude decisions for each study task. It uses an optimistic upper bound to stop exploring a branch that cannot improve the best valid plan found so far.",time:"O(2ⁿ) worst case",space:"O(n)",optimal:"Yes",how:["Start with an empty selection and process tasks one by one.","For each task, explore an include branch when it fits.","Explore an exclude branch as well.","Calculate an optimistic upper bound for the remaining tasks.","Prune a branch if even that upper bound cannot beat the current best score."]}
};
function renderAlgorithm(key){
  activeAlgorithm=key;
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.alg===key));
  const d=descriptions[key];$("algorithmTag").textContent=d.tag;$("algorithmName").textContent=d.name;$("algorithmDescription").textContent=d.desc;
  $("algorithmTime").textContent=d.time;$("algorithmSpace").textContent=d.space;$("algorithmOptimal").textContent=d.optimal;
  $("algorithmSteps").innerHTML=d.how.map(s=>`<li>${esc(s)}</li>`).join("");
  if(!current){$("algorithmValue").textContent="—";$("algorithmWeight").textContent="Run the optimizer to calculate";$("algorithmOps").textContent="—";$("algorithmSelected").innerHTML='<span class="muted">Your result will appear here.</span>';$("algorithmTrace").innerHTML="<li>Run the optimizer to view the algorithm's execution steps.</li>";$("traceCount").textContent="Waiting for input";return;}
  const r=current.results[key];$("algorithmValue").textContent=fmt(r.value);$("algorithmWeight").textContent=`${r.hours} of ${current.capacity} study hours used`;$("algorithmOps").textContent=fmt(r.operations);
  $("algorithmSelected").innerHTML=r.items.length?r.items.map(t=>`<div class="selected-item"><b>${esc(t.name)}</b><span>${t.hours} hr · ${t.priority} pts</span></div>`).join(""):'<span class="muted">No tasks selected.</span>';
  const trace=r.steps;$("traceCount").textContent=`${trace.length} explanation steps`;
  $("algorithmTrace").innerHTML=trace.map(s=>`<li>${esc(s)}</li>`).join("");
}
function renderComparison(results){
  const labels={brute:"Brute Force",greedy:"Greedy",dp:"Dynamic Programming",backtracking:"Backtracking"};
  $("comparisonRows").innerHTML=Object.keys(labels).map(k=>{const r=results[k];return `<tr><td><b>${labels[k]}</b></td><td>${r.items.length?r.items.map(t=>esc(t.name)).join(", "):"No tasks"}</td><td>${r.hours} hrs</td><td><b>${r.value}</b></td><td>${fmt(r.operations)}</td></tr>`}).join("");
}
function optimize(){
  $("inputMessage").className="message";$("inputMessage").textContent="";
  try{
    const {capacity,tasks}=parseInput();
    const combos=enumerateCombinations(tasks,capacity),results=runAll(tasks,capacity);
    current={capacity,tasks,combos,results};
    const best=results.dp;
    renderSummary(best,capacity);renderCombinations(combos,capacity);renderComparison(results);renderAlgorithm(activeAlgorithm);
    $("inputMessage").className="message success";$("inputMessage").textContent=`Success! Compared all four algorithms using ${tasks.length} tasks.`;
  }catch(err){
    $("inputMessage").className="message error";$("inputMessage").textContent=err.message;
  }
}
$("optimizeBtn").addEventListener("click",optimize);
$("exampleBtn").addEventListener("click",()=>{$("capacity").value=8;$("tasks").value=exampleTasks.map(t=>`${t.name}, ${t.hours}, ${t.priority}`).join("\n");$("inputMessage").className="message";$("inputMessage").textContent="Example data loaded. Select Optimize study plan.";});
$("resetBtn").addEventListener("click",()=>{$("capacity").value="";$("tasks").value="";current=null;$("summary").classList.add("hidden");$("summaryEmpty").classList.remove("hidden");$("combinationRows").innerHTML='<tr><td colspan="5" class="table-empty">Run the optimizer to view all combinations.</td></tr>';$("comparisonRows").innerHTML='<tr><td colspan="5" class="table-empty">Run the optimizer to compare all four algorithms.</td></tr>';$("combinationCounts").innerHTML="<span>Combinations <b>—</b></span><span>Valid <b>—</b></span><span>Over limit <b>—</b></span>";$("inputMessage").className="message";$("inputMessage").textContent="";renderAlgorithm(activeAlgorithm);});
$("algorithmTabs").addEventListener("click",e=>{const btn=e.target.closest("[data-alg]");if(btn)renderAlgorithm(btn.dataset.alg);});
$("menuBtn").addEventListener("click",()=>$("topNav").classList.toggle("open"));
$("topNav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>$("topNav").classList.remove("open")));
renderAlgorithm("brute");
})();
