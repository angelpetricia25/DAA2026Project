/* ExamForge algorithm engine: graph coloring on an undirected adjacency list. */
(() => {
  const clone = a => a.map(row => [...row]);
  function validColoring(colors, adj) {
    for (let v=0; v<adj.length; v++) for (const u of adj[v]) {
      if (u > v && colors[v] !== -1 && colors[v] === colors[u]) return false;
    }
    return true;
  }
  function usedColors(colors) { return new Set(colors.filter(c => c >= 0)).size; }
  function lowerBound(adj) {
    // A valid lower bound: one plus the maximum degree is NOT valid for coloring.
    // Use the size of a greedily discovered clique instead.
    let best = 1;
    for (let start=0; start<adj.length; start++) {
      const clique=[start];
      const candidates=adj[start].filter(v=>v>start).sort((a,b)=>adj[b].length-adj[a].length);
      for (const v of candidates) if (clique.every(u=>adj[v].includes(u))) clique.push(v);
      best=Math.max(best,clique.length);
    }
    return best;
  }
  function normalizeColors(colors) {
    const map=new Map(); let next=0;
    return colors.map(c => { if(!map.has(c)) map.set(c,next++); return map.get(c); });
  }

  function bruteForce(adj, maxSlots) {
    const n=adj.length, started=performance.now();
    if (!n) return result([],0,performance.now()-started,true,0,"No examinations were provided.");
    const order=Array.from({length:n},(_,i)=>i).sort((a,b)=>adj[b].length-adj[a].length);
    const assigned=Array(n).fill(-1); let states=0, answer=null;
    const lb=lowerBound(adj);
    function search(pos,k) {
      states++;
      if(pos===n) { answer=assigned.slice(); return true; }
      const v=order[pos], forbidden=new Set(adj[v].map(u=>assigned[u]).filter(c=>c>=0));
      for(let c=0;c<k;c++) {
        if(forbidden.has(c)) continue;
        assigned[v]=c;
        if(search(pos+1,k)) return true;
        assigned[v]=-1;
      }
      return false;
    }
    for(let k=lb;k<=Math.min(maxSlots,n);k++) if(search(0,k)) break;
    const ms=performance.now()-started;
    if(!answer) return result(null,null,ms,true,states,`No valid coloring found using at most ${maxSlots} available slots.`);
    const byOriginal=Array(n).fill(-1); order.forEach(v=>byOriginal[v]=answer[v]);
    const colors=normalizeColors(byOriginal);
    return result(colors,usedColors(colors),ms,true,states,"First feasible coloring at the minimum tested color count.");
  }

  function greedyDsatur(adj, maxSlots) {
    const started=performance.now(), n=adj.length, colors=Array(n).fill(-1); let steps=[];
    const saturation=v=>new Set(adj[v].map(u=>colors[u]).filter(c=>c>=0)).size;
    for(let step=0;step<n;step++) {
      const uncolored=Array.from({length:n},(_,i)=>i).filter(v=>colors[v]===-1);
      uncolored.sort((a,b)=>saturation(b)-saturation(a)||adj[b].length-adj[a].length||a-b);
      const v=uncolored[0], forbidden=new Set(adj[v].map(u=>colors[u]).filter(c=>c>=0));
      let c=0; while(forbidden.has(c)) c++;
      if(c>=maxSlots) return result(null,null,performance.now()-started,false,step+1,"The heuristic needs more slots than are available.");
      colors[v]=c; steps.push({vertex:v,color:c,saturation:saturation(v),degree:adj[v].length});
    }
    const normalized=normalizeColors(colors);
    return result(normalized,usedColors(normalized),performance.now()-started,false,n,"DSATUR completed a valid coloring; it does not prove minimum coloring.",steps);
  }

  function dynamicProgramming(adj, maxSlots) {
    const started=performance.now(), n=adj.length;
    if(n===0) return result([],0,0,true,0,"No examinations were provided.");
    if(n>18) return result(null,null,0,true,0,"Bitmask DP is limited to 18 exams in this browser demo. Reduce the input size.");
    const size=1<<n, full=size-1, independent=new Uint8Array(size);
    independent[0]=1;
    // Independent-set test by removing the least significant set bit.
    for(let mask=1;mask<size;mask++) {
      const bit=mask & -mask, v=31-Math.clz32(bit), rest=mask^bit;
      let conflict=false;
      for(let u=0;u<n;u++) if((rest&(1<<u)) && adj[v].includes(u)){conflict=true;break;}
      independent[mask]=(!conflict && independent[rest])?1:0;
    }
    const dp=new Int16Array(size); dp.fill(32767); dp[0]=0;
    const choice=new Int32Array(size); choice.fill(0); let states=0;
    for(let mask=1;mask<size;mask++) {
      const first=mask & -mask;
      for(let sub=mask;sub;sub=(sub-1)&mask) {
        if(!(sub&first) || !independent[sub]) continue;
        states++;
        const candidate=1+dp[mask^sub];
        if(candidate<dp[mask]) {dp[mask]=candidate;choice[mask]=sub;}
      }
    }
    const ms=performance.now()-started, optimum=dp[full];
    if(optimum>maxSlots) return result(null,optimum,ms,true,states,`The minimum is ${optimum} slots, but only ${maxSlots} are available.`);
    const colors=Array(n).fill(-1); let mask=full,c=0;
    while(mask) {const sub=choice[mask]; for(let v=0;v<n;v++) if(sub&(1<<v)) colors[v]=c; mask^=sub;c++;}
    return result(colors,optimum,ms,true,states,"Optimal coloring reconstructed from the subset DP table.");
  }

  function divideConquer(adj, maxSlots) {
    const started=performance.now(), n=adj.length;
    if(n===0) return result([],0,0,true,0,"No examinations were provided.");
    if(n>16) return result(null,null,0,true,0,"Exact split-and-combine is limited to 16 exams in this browser demo. Reduce the input size.");
    const mid=Math.floor(n/2), A=Array.from({length:mid},(_,i)=>i), B=Array.from({length:n-mid},(_,i)=>i+mid);
    let states=0, answer=null;
    const lb=lowerBound(adj);
    function enumerate(part,k) {
      const local=Array(n).fill(-1), out=[];
      function rec(pos) {
        if(pos===part.length){out.push(part.map(v=>local[v]));states++;return;}
        const v=part[pos], forbidden=new Set(adj[v].map(u=>local[u]).filter(c=>c>=0));
        for(let c=0;c<k;c++) if(!forbidden.has(c)){local[v]=c;rec(pos+1);local[v]=-1;}
      }
      rec(0); return out;
    }
    // Enumerate valid partial colorings separately, then join only compatible pairs.
    for(let k=lb;k<=Math.min(maxSlots,n);k++) {
      const left=enumerate(A,k), right=enumerate(B,k);
      let found=false;
      outer: for(const ca of left) for(const cb of right) {
        let ok=true;
        for(let v of A) for(let u of adj[v]) if(u>=mid && ca[v]===cb[u-mid]){ok=false;break;}
        states++;
        if(ok){answer=Array(n).fill(-1);A.forEach(v=>answer[v]=ca[v]);B.forEach(v=>answer[v]=cb[v-mid]);found=true;break outer;}
      }
      if(found) break;
    }
    const ms=performance.now()-started;
    if(!answer) return result(null,null,ms,true,states,`No valid coloring found using at most ${maxSlots} available slots.`);
    const colors=normalizeColors(answer);
    return result(colors,usedColors(colors),ms,true,states,"The two partial colorings were joined after checking every cross-partition conflict.");
  }

  function result(colors,slots,runtime,exact,operations,message,steps=[]) {
    return {colors,slots,runtime,exact,operations,message,steps};
  }
  window.ExamAlgorithms={bruteForce,greedyDsatur,dynamicProgramming,divideConquer,validColoring};
})();