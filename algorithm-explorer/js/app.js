(() => {
  const $=id=>document.getElementById(id);
  const palette=["#b8f36b","#ffb08f","#9bcfff","#c5adff","#f1d77c","#8ed7c1","#f2a9cf","#b9c5d0"];
  let exams=[], students=[], graph=null, results={}, selected="brute";
  const algos={
    brute:{name:"Brute force with backtracking",button:"Run brute force",time:"O(Kⁿ · (n + m))",space:"O(n + m)",type:"exact",desc:"Systematically explore candidate slot assignments and backtrack immediately when a conflict makes a partial schedule invalid.",steps:["Start with a lower bound on the number of slots and test increasing slot counts.","Choose the next examination and try each available slot.","Reject a slot if an already assigned neighboring exam uses it.","Backtrack when no slot works; the first complete coloring at the smallest feasible slot count is optimal."]},
    greedy:{name:"Greedy graph coloring (DSATUR)",button:"Run greedy",time:"O(n² + m)",space:"O(n + m)",type:"heuristic",desc:"Choose the unassigned exam with the most differently colored neighbors, then give it the smallest available slot.",steps:["Build the conflict graph and calculate each exam's degree.","Select the uncolored exam with the highest saturation degree.","Break ties using the exam with the highest total degree.","Assign the smallest slot not used by a conflicting exam, then update saturation values."]},
    dp:{name:"Dynamic programming (bitmask DP)",button:"Run dynamic programming",time:"O(3ⁿ)",space:"O(2ⁿ)",type:"exact",desc:"Treat each time slot as an independent set. Subset DP finds the minimum number of independent sets needed to cover every exam.",steps:["Represent each subset of exams with an n-bit integer mask.","Precompute which subsets are independent: no two exams inside conflict.","For each subset S, choose an independent group I containing its first exam.","Use dp[S] = 1 + min(dp[S without I]) and store choices to reconstruct the timetable."]},
    divide:{name:"Divide & conquer (split and combine)",button:"Run divide & conquer",time:"O(Kⁿ · (n + m)) worst case",space:"O(Kⁿᐟ²)",type:"exact",desc:"Split the exams into two partitions, enumerate valid partial colorings independently, then join compatible pairs by checking cross-partition edges.",steps:["Split the vertex list into two roughly equal partitions A and B.","For a candidate slot count K, enumerate valid K-colorings within A and within B.","Try joining a partial coloring from A with one from B.","Reject a pair if any edge crossing A and B has the same color at both ends; increase K if no join works."]}
  };
  function sample(){exams=[{id:"E01",name:"Mathematics"},{id:"E02",name:"DAA"},{id:"E03",name:"Web Technology"},{id:"E04",name:"Linear Algebra"},{id:"E05",name:"Electronics"},{id:"E06",name:"Python"}];students=[{id:"S001",exams:["E01","E02"]},{id:"S002",exams:["E01","E03"]},{id:"S003",exams:["E02","E04"]},{id:"S004",exams:["E03","E05"]},{id:"S005",exams:["E04","E06"]},{id:"S006",exams:["E01","E06"]},{id:"S007",exams:["E02","E05"]},{id:"S008",exams:["E03","E04"]}];$("slotCount").value=6;renderInputs();buildGraph();}
  function renderInputs(){
    $("examList").innerHTML=exams.map(e=>`<span class="exam-chip"><b>${escapeHtml(e.id)}</b>${escapeHtml(e.name)}<button aria-label="Remove ${escapeHtml(e.name)}" data-remove-exam="${e.id}">×</button></span>`).join("")||'<span class="muted">No examinations added yet.</span>';
    $("examCount").textContent=`${exams.length} subjects`; $("studentCount").textContent=`${students.length} students`;
    $("studentList").innerHTML=students.map(s=>`<div class="student-card"><span class="student-id">${escapeHtml(s.id)}</span><select multiple size="1" data-student="${s.id}" aria-label="Exams for ${s.id}">${exams.map(e=>`<option value="${e.id}" ${s.exams.includes(e.id)?"selected":""}>${escapeHtml(e.name)}</option>`).join("")}</select><button data-remove-student="${s.id}" aria-label="Remove student">×</button></div>`).join("")||'<span class="muted">No students added yet.</span>';
    $("studentList").querySelectorAll("select").forEach(sel=>{sel.addEventListener("change",()=>{const s=students.find(x=>x.id===sel.dataset.student);s.exams=Array.from(sel.selectedOptions).map(o=>o.value);invalidate();});});
    $("examList").querySelectorAll("[data-remove-exam]").forEach(b=>b.onclick=()=>{const id=b.dataset.removeExam;exams=exams.filter(e=>e.id!==id);students.forEach(s=>s.exams=s.exams.filter(x=>x!==id));renderInputs();invalidate();});
    $("studentList").querySelectorAll("[data-remove-student]").forEach(b=>b.onclick=()=>{students=students.filter(s=>s.id!==b.dataset.removeStudent);renderInputs();invalidate();});
  }
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function invalidate(){graph=null;results={};$("inputMessage").textContent="Input changed. Rebuild the conflict graph before running algorithms.";$("inputMessage").className="message";drawEmptyGraph();renderComparison();$("resultArea").innerHTML='<div class="result-placeholder">Your input changed. Rebuild the graph to run the algorithms.</div>';clearSeating("Input changed. Rebuild the graph and run an algorithm before generating seats.");}
  function addExam(){const name=$("examName").value.trim();if(!name)return message("Enter an examination name.");if(exams.some(e=>e.name.toLowerCase()===name.toLowerCase()))return message("That examination already exists.");const id="E"+String(Math.max(0,...exams.map(e=>Number(e.id.slice(1))||0))+1).padStart(2,"0");exams.push({id,name});$("examName").value="";renderInputs();invalidate();}
  function addStudent(){const id=$("studentId").value.trim().toUpperCase();if(!id)return message("Enter a student ID.");if(students.some(s=>s.id.toLowerCase()===id.toLowerCase()))return message("That student ID already exists.");students.push({id,exams:[]});$("studentId").value="";renderInputs();invalidate();}
  function message(msg,success=false){$("inputMessage").textContent=msg;$("inputMessage").className="message "+(success?"success":"");}
  function buildGraph(){
    const k=Number($("slotCount").value);
    if(!exams.length)return message("Add at least one examination.");
    if(!Number.isInteger(k)||k<1||k>30)return message("Available slots must be a whole number from 1 to 30.");
    const ids=new Set(exams.map(e=>e.id));for(const s of students)for(const id of s.exams)if(!ids.has(id))return message(`Student ${s.id} refers to an unknown exam.`);
    const adj=exams.map(()=>new Set()), index=new Map(exams.map((e,i)=>[e.id,i]));
    for(const s of students){const unique=[...new Set(s.exams)];for(let i=0;i<unique.length;i++)for(let j=i+1;j<unique.length;j++){const a=index.get(unique[i]),b=index.get(unique[j]);if(a===undefined||b===undefined)return message("An enrolment contains an invalid examination.");adj[a].add(b);adj[b].add(a);}}
    graph={adj:adj.map(s=>[...s]),slots:k};results={};drawGraph();renderComparison();message("Conflict graph built successfully.",true);$("statExams").textContent=exams.length;$("statEdges").textContent=graph.adj.reduce((a,row)=>a+row.length,0)/2;$("statStudents").textContent=students.length;
    $("resultArea").innerHTML='<div class="result-placeholder">Graph ready. Select an algorithm or run all four.</div>';
  }
  function drawEmptyGraph(){$("graphCanvas").innerHTML='<div class="empty-graph"><div class="empty-symbol">⌘</div><strong>Your graph appears here</strong><span>Build the conflict graph from your enrolments.</span></div>';$("statExams").textContent=$("statEdges").textContent=$("statStudents").textContent="—";}
 function drawGraph(coloring = null) {
    const n = exams.length;
    const w = 520, h = 310;
    const cx = w / 2, cy = h / 2;
    const rx = Math.min(195, 105 + n * 10);
    const ry = Math.min(118, 65 + n * 7);

    const pts = exams.map((e, i) => ({
        x: cx + rx * Math.cos(-Math.PI / 2 + 2 * Math.PI * i / n),
        y: cy + ry * Math.sin(-Math.PI / 2 + 2 * Math.PI * i / n)
    }));

    let svg = `<svg class="graph-svg" viewBox="0 0 ${w} ${h}">`;

    graph.adj.forEach((row, i) => {
        row.forEach(j => {
            if (j > i) {
                svg += `<line class="graph-edge"
                    x1="${pts[i].x}" y1="${pts[i].y}"
                    x2="${pts[j].x}" y2="${pts[j].y}"/>`;
            }
        });
    });

    pts.forEach((p, i) => {
        const fill = coloring && coloring[i] >= 0
            ? palette[coloring[i] % palette.length]
            : "#b8f36b";

        svg += `
            <g class="graph-node" data-exam-index="${i}">
                <circle cx="${p.x}" cy="${p.y}" r="19" fill="${fill}"/>
                <text x="${p.x}" y="${p.y}">${escapeHtml(exams[i].id)}</text>
                <text class="node-label"
                      x="${p.x}" y="${p.y + 30}">
                    ${escapeHtml(exams[i].name.slice(0, 13))}
                </text>
            </g>`;
    });

    svg += "</svg>";
    $("graphCanvas").innerHTML = svg;

    // Create the hover information card
    const tooltip = document.createElement("div");
    tooltip.className = "graph-tooltip";
    tooltip.style.display = "none";
    $("graphCanvas").appendChild(tooltip);

    $("graphCanvas").querySelectorAll(".graph-node").forEach(node => {

        node.addEventListener("pointerenter", () => {
            const i = Number(node.dataset.examIndex);
            const exam = exams[i];

            const conflicts = graph.adj[i].map(j => exams[j]);

            const enrolledStudents = students.filter(s =>
                s.exams.includes(exam.id)
            );

            tooltip.innerHTML = `
                <div class="tooltip-heading">
                    ${escapeHtml(exam.name)}
                </div>

                <div class="tooltip-id">${escapeHtml(exam.id)}</div>

                <div class="tooltip-section">
                    <span>⚡ Conflicting exams</span>
                    <strong>${conflicts.length}</strong>
                    <p>${conflicts.length
                        ? conflicts.map(e => escapeHtml(e.name)).join(", ")
                        : "No conflicts"}
                    </p>
                </div>

                <div class="tooltip-section">
                    <span>👥 Enrolled students</span>
                    <strong>${enrolledStudents.length}</strong>
                    <p>${enrolledStudents.length
                        ? enrolledStudents.map(s => escapeHtml(s.id)).join(", ")
                        : "No enrolled students"}
                    </p>
                </div>
            `;

            tooltip.style.display = "block";
        });

        node.addEventListener("pointermove", event => {
            const rect = $("graphCanvas").getBoundingClientRect();

            tooltip.style.left =
                `${event.clientX - rect.left + 14}px`;

            tooltip.style.top =
                `${event.clientY - rect.top + 14}px`;
        });

        node.addEventListener("pointerleave", () => {
            tooltip.style.display = "none";
        });
    });
}
  function renderAlgo(){
    const a=algos[selected];document.querySelectorAll(".algo-tab").forEach(b=>b.classList.toggle("active",b.dataset.algo===selected));
    $("algorithmContent").querySelector(".algo-intro h3").textContent=a.name;$("algorithmContent").querySelector(".algo-intro p").textContent=a.desc;
    const badge=$("algorithmContent").querySelector(".method-badge");badge.textContent=a.type==="exact"?"EXACT METHOD":"HEURISTIC";badge.className="method-badge "+a.type;
    const cards=$("algorithmContent").querySelectorAll(".detail-card strong");cards[0].textContent=a.time;cards[1].textContent=a.space;
    $("stepList").innerHTML=a.steps.map(s=>`<li>${s}</li>`).join("");$("runSelected").textContent=a.button+" ↗";
    if(results[selected])renderResult(selected);else $("resultArea").innerHTML='<div class="result-placeholder">Run this algorithm to see its timetable, runtime and search statistics.</div>';
  }
  function execute(key){
    if(!graph){message("Build the conflict graph first.");return null;}
    const funcs={brute:ExamAlgorithms.bruteForce,greedy:ExamAlgorithms.greedyDsatur,dp:ExamAlgorithms.dynamicProgramming,divide:ExamAlgorithms.divideConquer};
    const r=funcs[key](graph.adj,graph.slots);results[key]=r;return r;
  }
  function renderResult(key){
    const r=results[key];if(!r)return;
    if(!r.colors){$("resultArea").innerHTML=`<div class="result-placeholder error-result">${escapeHtml(r.message)}</div>`;return;}
    drawGraph(r.colors);
    const groups=Array.from({length:r.slots},()=>[]);r.colors.forEach((c,i)=>groups[c].push(exams[i]));
    $("resultArea").innerHTML=`<div class="result-summary"><div class="metric"><strong>${r.slots}</strong><span>SLOTS USED</span></div><div class="metric"><strong>${r.runtime.toFixed(3)}<small> ms</small></strong><span>RUNTIME</span></div><div class="metric"><strong>${r.operations.toLocaleString()}</strong><span>SEARCH STATES</span></div><div class="metric"><strong>VALID</strong><span>SCHEDULE CHECK</span></div></div><div class="timetable">${groups.map((g,i)=>`<div class="slot-card"><div class="slot-card-head">TIME SLOT ${i+1}</div><div class="slot-exams">${g.map(e=>`<div class="slot-exam">${escapeHtml(e.name)}</div>`).join("")}</div></div>`).join("")}</div><p class="run-hint">${escapeHtml(r.message)} ${r.exact?"Optimality is guaranteed if the search completed.":"A valid result is found, but optimality is not guaranteed."}</p>`;
  }
  function renderComparison(){
    const names={brute:"Brute force",greedy:"Greedy · DSATUR",dp:"Dynamic programming",divide:"Divide & conquer"};
    const keys=["brute","greedy","dp","divide"].filter(k=>results[k]);
    $("comparisonBody").innerHTML=keys.length?keys.map(k=>{const r=results[k];return `<tr><td>${names[k]}</td><td><span class="state ${r.colors?"valid":"invalid"}">${r.colors?"VALID":"NO RESULT"}</span></td><td>${r.slots??"—"}</td><td>${r.runtime.toFixed(3)} ms</td><td>${r.colors?(r.exact?"Guaranteed":"Not guaranteed"):"—"}</td></tr>`;}).join(""):'<tr><td colspan="5" class="table-empty">No results yet. Run all algorithms to compare them.</td></tr>';
    renderAnalysis();
  }
  function renderAnalysis(){
    const names={brute:"Brute force",greedy:"Greedy · DSATUR",dp:"Dynamic programming",divide:"Divide & conquer"};
    const complexity={
      brute:["O(Kⁿ · (n + m))","O(n + m)","Exact"],
      greedy:["O(n² + m)","O(n + m)","Heuristic"],
      dp:["O(3ⁿ)","O(2ⁿ)","Exact"],
      divide:["O(Kⁿ · (n + m)) worst case","Exponential partial-coloring storage","Exact"]
    };
    const keys=["brute","greedy","dp","divide"].filter(k=>results[k]);
    const valid=keys.filter(k=>results[k].colors && ExamAlgorithms.validColoring(results[k].colors,graph?.adj||[]));
    $("analysisStatus").textContent=keys.length===4
      ? `All four algorithms have results for the current graph (${exams.length} exams, ${graph.adj.reduce((sum,row)=>sum+row.length,0)/2} conflicts).`
      : keys.length ? `${keys.length} of 4 algorithms have results. Run all four on the same graph for a complete comparison.` : "Waiting for algorithm results. Build the graph and run all four algorithms.";
    if(!keys.length){
      $("analysisWinners").innerHTML="";
      ["runtimeChart","slotsChart","operationsChart"].forEach(id=>$(id).innerHTML='<div class="chart-empty">Run algorithms to display measurements.</div>');
      $("analysisBody").innerHTML='<tr><td colspan="7" class="table-empty">No measurements yet.</td></tr>';
      return;
    }
    const fastest=valid.length?valid.reduce((a,b)=>results[a].runtime<=results[b].runtime?a:b):null;
    const fewest=valid.length?Math.min(...valid.map(k=>results[k].slots)):null;
    const slotLeaders=valid.filter(k=>results[k].slots===fewest);
    const exactWinner=valid.find(k=>results[k].exact && (k==="brute"||k==="dp"||k==="divide"));
    $("analysisWinners").innerHTML=[
      `<div class="winner-card"><span>FASTEST VALID RUN</span><strong>${fastest?names[fastest]:"—"}</strong><small>${fastest?results[fastest].runtime.toFixed(3)+" ms":"No valid result"}</small></div>`,
      `<div class="winner-card"><span>FEWEST SLOTS</span><strong>${slotLeaders.length?slotLeaders.map(k=>names[k]).join(", "):"—"}</strong><small>${fewest===null?"No valid result":fewest+" slots"}</small></div>`,
      `<div class="winner-card"><span>OPTIMALITY PROOF</span><strong>${exactWinner?"Exact method available":"Not established"}</strong><small>Exact algorithms prove minimum when they complete</small></div>`
    ].join("");
    function chart(id,label,metric,format){
      const entries=valid.map(k=>({key:k,value:metric(results[k])}));
      const max=Math.max(0,...entries.map(x=>x.value));
      $(id).innerHTML=entries.length?entries.map(x=>`<div class="bar-row"><div class="bar-label">${label[x.key]}</div><div class="bar-track"><div class="bar-fill" style="width:${max?Math.max(1,x.value/max*100):0}%"></div></div><strong>${format(x.value)}</strong></div>`).join(""):'<div class="chart-empty">No valid schedules to chart.</div>';
    }
    chart("runtimeChart",names,r=>r.runtime,v=>v.toFixed(3)+" ms");
    chart("slotsChart",names,r=>r.slots,v=>String(v));
    chart("operationsChart",names,r=>r.operations,v=>Number(v).toLocaleString());
    $("analysisBody").innerHTML=keys.map(k=>{
      const r=results[k],ok=!!r.colors && ExamAlgorithms.validColoring(r.colors,graph?.adj||[]);
      return `<tr><td>${names[k]}</td><td><span class="state ${ok?"valid":"invalid"}">${ok?"VALID":r.message.includes("limit")?"LIMIT":"NO SCHEDULE"}</span></td><td>${r.runtime.toFixed(3)} ms</td><td>${Number(r.operations||0).toLocaleString()}</td><td>${complexity[k][0]}</td><td>${complexity[k][1]}</td><td>${ok?(r.exact?"Guaranteed minimum":"Not guaranteed"):"—"}</td></tr>`;
    }).join("");
  }
  function runSelected(){const r=execute(selected);if(r){renderResult(selected);renderComparison();}}
  function runAll(){if(!graph){message("Build the conflict graph first.");return;}results={};for(const key of ["brute","greedy","dp","divide"]){execute(key);}renderComparison();renderResult(selected);message("All four algorithms have finished (or reported their input limit).",true);}

  function clearSeating(msg="Run an algorithm first, then generate the seating plan."){
    const box=$("seatingMessage");
    if(box){box.textContent=msg;box.className="message";}
    const out=$("seatingResults");
    if(out)out.innerHTML='<div class="result-placeholder">Your classroom allocations and visual seat maps will appear here.</div>';
  }
  function generateSeating(){
    if(!graph)return seatingMessage("Build the conflict graph and run an algorithm first.");
    const schedule=results[selected];
    if(!schedule||!schedule.colors)return seatingMessage("The selected algorithm has no valid timetable. Run a successful algorithm first.");
    const capacity=Number($("roomCapacity").value);
    const columns=Number($("seatColumns").value);
    const start=Number($("roomStart").value);
    if(!Number.isInteger(capacity)||capacity<1||capacity>500)return seatingMessage("Classroom capacity must be a whole number from 1 to 500.");
    if(!Number.isInteger(columns)||columns<1||columns>20)return seatingMessage("Seats per row must be a whole number from 1 to 20.");
    if(!Number.isInteger(start)||start<1||start>9999)return seatingMessage("Starting room number must be a whole number from 1 to 9999.");

    const slotGroups=Array.from({length:schedule.slots},()=>[]);
    schedule.colors.forEach((color,index)=>slotGroups[color].push(exams[index]));
    const studentById=new Map(students.map(student=>[student.id,student]));
    let html="",totalRooms=0,totalSeated=0,unassigned=0;
    slotGroups.forEach((slotExams,slotIndex)=>{
      if(!slotExams.length)return;
      html+=`<div class="seating-slot"><div class="seating-slot-head"><div><span class="eyebrow">TIME SLOT ${slotIndex+1}</span><h3>Classroom allocation</h3></div><span class="tag">${slotExams.length} EXAM${slotExams.length===1?"":"S"}</span></div>`;
      let roomNumber=start;
      slotExams.forEach(exam=>{
        const enrolled=students.filter(student=>student.exams.includes(exam.id)).sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true}));
        const roomCount=Math.ceil(enrolled.length/capacity);
        html+=`<div class="seating-exam"><div class="seating-exam-head"><div><strong>${escapeHtml(exam.name)}</strong><span>${escapeHtml(exam.id)} · ${enrolled.length} registered students</span></div><span class="room-count">${roomCount} ROOM${roomCount===1?"":"S"}</span></div>`;
        if(!enrolled.length){
          html+='<div class="seating-empty">No students are registered for this examination.</div>';
        } else {
          for(let roomIndex=0;roomIndex<roomCount;roomIndex++){
            const roomStudents=enrolled.slice(roomIndex*capacity,(roomIndex+1)*capacity);
            const room=roomNumber++;
            totalRooms++;
            totalSeated+=roomStudents.length;
            const rows=Math.ceil(capacity/columns);
            html+=`<div class="room-block"><div class="room-heading"><strong>Room ${room}</strong><span>${roomStudents.length} / ${capacity} seats occupied</span></div><div class="seat-grid" style="--seat-columns:${columns}">`;
            for(let seat=0;seat<capacity;seat++){
              const student=roomStudents[seat];
              const row=Math.floor(seat/columns)+1;
              const col=(seat%columns)+1;
              html+=student
                ? `<div class="seat occupied" title="${escapeHtml(student.id)} · Row ${row}, Seat ${col}" data-seat-student="${escapeHtml(student.id)}"><strong>${escapeHtml(student.id)}</strong><small>R${row} · S${col}</small></div>`
                : `<div class="seat vacant" aria-label="Vacant seat"><strong>—</strong><small>Vacant</small></div>`;
            }
            html+='</div></div>';
          }
        }
        html+='</div>';
      });
      html+='</div>';
    });
    if(!totalSeated)return seatingMessage("No registered students were found for the examinations in this timetable.");
    $("seatingResults").innerHTML=`<div class="seating-summary"><div class="metric"><strong>${totalSeated}</strong><span>STUDENTS SEATED</span></div><div class="metric"><strong>${totalRooms}</strong><span>ROOMS USED</span></div><div class="metric"><strong>${capacity}</strong><span>CAPACITY PER ROOM</span></div><div class="metric"><strong>${schedule.slots}</strong><span>TIME SLOTS</span></div></div>${html}<div class="seating-actions"><button class="btn btn-secondary" id="printSeating">Print / Save as PDF</button><span>Seat order: student ID, ascending. Room numbers restart for each time slot.</span></div>`;
    $("seatingResults").querySelectorAll("[data-seat-student]").forEach(seat=>{
      seat.addEventListener("click",()=>seatingMessage(`Student ${seat.dataset.seatStudent} · ${seat.title.replace(seat.dataset.seatStudent+" · ","")}` ,true));
    });
    $("printSeating").onclick=()=>window.print();
    seatingMessage(`Seating plan generated: ${totalSeated} students assigned across ${totalRooms} rooms.`,true);
  }
  function seatingMessage(text,success=false){
    $("seatingMessage").textContent=text;
    $("seatingMessage").className="message "+(success?"success":"");
  }

  $("addExam").onclick=addExam;$("addStudent").onclick=addStudent;$("examName").addEventListener("keydown",e=>{if(e.key==="Enter")addExam();});$("studentId").addEventListener("keydown",e=>{if(e.key==="Enter")addStudent();});
  $("buildGraph").onclick=buildGraph;$("generateSeating").onclick=generateSeating;$("rerunAnalysis").onclick=runAll;$("runSelected").onclick=runSelected;$("runAll").onclick=runAll;
  $("loadSample").onclick=sample;$("resetAll").onclick=()=>{exams=[];students=[];results={};graph=null;renderInputs();invalidate();message("Workspace reset.");};
  document.querySelectorAll(".algo-tab").forEach(b=>b.onclick=()=>{selected=b.dataset.algo;renderAlgo();});
  sample();renderAlgo();
})();