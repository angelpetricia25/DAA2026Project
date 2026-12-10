/* ---------- the four algorithms ---------- */
function brute(h){
  let s=0; const per=[];
  for(let i=0;i<h.length;i++){
    let L=0,R=0;                          // tallest ground left and right of i
    for(let j=0;j<=i;j++){L=Math.max(L,h[j]);s++}
    for(let j=i;j<h.length;j++){R=Math.max(R,h[j]);s++}
    per[i]=Math.min(L,R)-h[i];            // water = lower wall minus ground
  }
  return {per,s};
}
function divide(h){
  const per=h.map(()=>0), c={s:0};
  function solve(l,r){
    if(r-l<2) return;
    let m=l;                              // tallest point acts as a wall
    for(let i=l;i<=r;i++){c.s++; if(h[i]>h[m]) m=i}
    if(m>l){                              // left side: wall is its own tallest
      let a=l;
      for(let i=l;i<m;i++){c.s++; if(h[i]>h[a]) a=i}
      for(let i=a+1;i<m;i++) per[i]=h[a]-h[i];
      solve(l,a);
    }
    if(m<r){                              // right side, same idea
      let b=m+1;
      for(let i=m+1;i<=r;i++){c.s++; if(h[i]>h[b]) b=i}
      for(let i=m+1;i<b;i++) per[i]=h[b]-h[i];
      solve(b,r);
    }
  }
  solve(0,h.length-1);
  return {per,s:c.s};
}
function dp(h){
  const n=h.length, L=[], R=[], per=[]; let s=0;
  L[0]=h[0];
  for(let i=1;i<n;i++){L[i]=Math.max(L[i-1],h[i]);s++}   // best from left
  R[n-1]=h[n-1];
  for(let i=n-2;i>=0;i--){R[i]=Math.max(R[i+1],h[i]);s++} // best from right
  for(let i=0;i<n;i++){per[i]=Math.min(L[i],R[i])-h[i];s++}
  return {per,s};
}
function greedy(h){
  let l=0,r=h.length-1,lm=0,rm=0,s=0;
  const per=h.map(()=>0);
  while(l<r){
    s++;
    if(h[l]<h[r]){                        // left is the limiting wall
      lm=Math.max(lm,h[l]); per[l]=lm-h[l]; l++;
    }else{                                // right is the limiting wall
      rm=Math.max(rm,h[r]); per[r]=rm-h[r]; r--;
    }
  }
  return {per,s};
}

if (typeof module !== "undefined") {
  module.exports = { brute, divide, dp, greedy };
}
