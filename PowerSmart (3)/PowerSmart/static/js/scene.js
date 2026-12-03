/* Procedural 3D scene: building per scenario + battery + device orbs. */
function PS3D(el,type,names){
 const W=el.clientWidth,H=el.clientHeight,sc=new THREE.Scene();sc.fog=new THREE.FogExp2(0x050912,.03);
 const cam=new THREE.PerspectiveCamera(42,W/H,.1,120);cam.position.set(10,6.5,12);
 const rd=new THREE.WebGLRenderer({antialias:true,alpha:true});rd.setSize(W,H);rd.setPixelRatio(Math.min(devicePixelRatio,2));el.appendChild(rd.domElement);
 const ctl=new THREE.OrbitControls(cam,rd.domElement);Object.assign(ctl,{autoRotate:true,autoRotateSpeed:.7,enableDamping:true,maxPolarAngle:1.45,minDistance:8,maxDistance:24});ctl.target.set(0,1.8,0);
 sc.add(new THREE.AmbientLight(0x7f9bc4,.8));const sun=new THREE.DirectionalLight(0xffffff,.9);sun.position.set(6,12,8);sc.add(sun);
 const glow=new THREE.PointLight(0x22e5ff,1.3,40);glow.position.set(-5,4,2);sc.add(glow);
 const M=(c,e=0,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:.25,emissive:e?c:0,emissiveIntensity:e},o));
 const add=(g,m,x,y,z,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);(p||sc).add(o);return o};
 const Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),win=M(0xffd36b,0);const wins=[];
 add(new THREE.CylinderGeometry(10,10,.3,72),M(0x0b1830),0,-.15,0);const gr=new THREE.GridHelper(20,20,0x22e5ff,0x16304f);gr.position.y=.01;gr.material.opacity=.25;gr.material.transparent=true;sc.add(gr);
 const W1=(x,y,z,s=.5)=>{const w=add(Bx(s,s,.06),win,x,y,z);wins.push(w);return w};
 if(type=="hospital"){add(Bx(6.4,3,3.2),M(0xeef4fb),1,1.5,0);add(Bx(2.2,4.8,3.2),M(0xdfe8f5),-2.6,2.4,0);
  add(Bx(.35,1.3,.1),M(0xff3b5c,.6),1,2.4,1.66);add(Bx(1.3,.35,.1),M(0xff3b5c,.6),1,2.4,1.66);
  add(new THREE.CylinderGeometry(1,1,.15,32),M(0x2b3a55),-2.6,4.9,0);add(Bx(.15,.7,.1),M(0xffffff,.8),-2.8,5,.05);
  for(let i=0;i<4;i++)W1(-1.2+i*1.3,.9,1.62);for(let i=0;i<3;i++)W1(-2.6,1+i*1.3,1.62)}
 else if(type=="relief"){[[-1,0,0xff9a3d],[2,-1.4,0xffb020],[1.6,1.8,0xff6a3d]].forEach(([x,z,c])=>{const t=add(new THREE.ConeGeometry(1.7,2.2,4),M(c),x,1.1,z);t.rotation.y=Math.PI/4;add(Bx(.5,.9,.05),win,x,.45,z+1.2).rotation.y=0;wins.push(sc.children[sc.children.length-1])});
  add(new THREE.CylinderGeometry(.7,.7,1.8,24),M(0x4aa3ff,.2),-3,.9,-1.6);add(new THREE.CylinderGeometry(.05,.05,5,8),M(0xcccccc),3.4,2.5,-2);add(new THREE.SphereGeometry(.22,16,16),M(0xff3b5c,1),3.4,5,-2)}
 else if(type=="office"){add(Bx(3.2,6.5,3.2),M(0x24324f,0,{metalness:.7,roughness:.25}),0,3.25,0);add(Bx(2.4,2.4,2.8),M(0x1b2740,0,{metalness:.6}),2.8,1.2,.2);
  for(let r=0;r<6;r++)for(let c=0;c<4;c++)W1(-1.2+c*.8,.8+r*1,1.64,.42);for(let c=0;c<3;c++)W1(2.1+c*.7,1.2,1.63,.4)}
 else{add(Bx(4,2.4,3.4),M(0xe7edf7),0,1.2,0);const rf=add(new THREE.ConeGeometry(3.4,1.8,4),M(0x7b5cff),0,3.3,0);rf.rotation.y=Math.PI/4;
  add(Bx(.7,1.4,.08),M(0x6b3b1d),0,.7,1.72);W1(-1.2,1.4,1.72,.7);W1(1.2,1.4,1.72,.7);add(Bx(.5,1.1,.5),M(0x9a6a4a),1.3,3.6,-.7);
  for(let i=0;i<2;i++)add(new THREE.SphereGeometry(.9,16,16),M(0x2f9e6b),-3+i*1.1,.9,1.6+i)}
 // battery
 const bat=new THREE.Group();bat.position.set(-6,0,0);sc.add(bat);
 add(new THREE.CylinderGeometry(.8,.8,3.2,40),M(0x9be7ff,0,{transparent:true,opacity:.22,metalness:.9}),0,1.8,0,bat);add(new THREE.CylinderGeometry(.3,.3,.3,20),M(0x9be7ff),0,3.55,0,bat);
 const fill=add(new THREE.CylinderGeometry(.66,.66,2.9,40),M(0x39ff88,.9),0,.35,0,bat);fill.scale.y=.001;
 let tgt=0,cur=0;const orbs=[],n=names.length;
 names.forEach((nm,i)=>{const a=Math.PI*.15+i*(Math.PI*.7/Math.max(n-1,1));const o=add(new THREE.SphereGeometry(.32,24,24),M(0x56607a,.1),Math.cos(a)*-7.5-1,3.6+Math.sin(a)*1.2,Math.sin(a)*4.5-1.5);orbs.push(o)});
 const lit=new Set();
 function loop(){requestAnimationFrame(loop);cur+=(tgt-cur)*.07;fill.scale.y=Math.max(cur,.001);fill.position.y=.35+1.45*Math.max(cur,.001);
  fill.material.color.setHSL(.38-.3*cur,.9,.5);fill.material.emissive.copy(fill.material.color);
  win.emissiveIntensity=.15+cur*1.6;win.emissive.set(0xffd36b);
  orbs.forEach((o,i)=>{const on=lit.has(i);o.material.emissive.set(on?0x39ff88:0x56607a);o.material.emissiveIntensity=on?1.2:.1;o.position.y+=Math.sin(Date.now()/600+i)*.003;const s=on?1.25:1;o.scale.setScalar(o.scale.x+(s-o.scale.x)*.12)});
  ctl.update();rd.render(sc,cam)}
 loop();addEventListener("resize",()=>{const w=el.clientWidth;rd.setSize(w,el.clientHeight);cam.aspect=w/el.clientHeight;cam.updateProjectionMatrix()});
 return{fill:f=>tgt=Math.min(Math.max(f,0),1),light:a=>{lit.clear();a.forEach(i=>lit.add(i))}}}
