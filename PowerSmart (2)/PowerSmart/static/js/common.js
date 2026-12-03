const SC={
home:{label:"Home Backup",cap:100,d:[["Emergency Light",10,80],["Wi-Fi Router",15,60],["Refrigerator",30,100],["Laptop",20,70],["Air Conditioner",50,90],["Washing Machine",40,50]]},
hospital:{label:"Emergency Hospital",cap:120,d:[["Emergency Lights",15,90],["Ventilator",50,100],["Medicine Fridge",30,95],["Radio/Comms",10,70],["Patient Monitor",20,85],["Waiting-room TV",25,10]]},
relief:{label:"Disaster Relief Camp",cap:90,d:[["Water Pump",35,90],["Satellite Radio",12,85],["LED Lights",10,60],["Medical Heater",25,80],["Phone Charging Hub",15,55],["Cooking Plate",40,40]]},
office:{label:"Small Office",cap:80,d:[["Desktop PCs",35,90],["Router",10,80],["Office Lights",15,60],["Printer",25,30],["Coffee Machine",30,20]]},
custom:{label:"Custom Scenario",cap:50,d:[["Device A",10,20],["Device B",20,30]]}};
const NAMES={brute_force:"Brute Force",divide_conquer:"Divide and Conquer",dynamic_programming:"Dynamic Programming",greedy:"Greedy"};
const $=id=>document.getElementById(id);
function mk(k){return{type:k,name:SC[k].label,cap:SC[k].cap,devs:SC[k].d.map(x=>({name:x[0],energy:x[1],benefit:x[2]}))}}
function S(){try{const s=JSON.parse(localStorage.ps);if(s&&s.devs)return s}catch(e){}return mk("home")}
function save(s){localStorage.ps=JSON.stringify(s)}
function theme(){document.body.dataset.theme=S().type}
async function solve(){const s=S();const r=await fetch("/api/solve",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({capacity:s.cap,items:s.devs})});const j=await r.json();if(!r.ok)throw new Error(j.error);return j}
document.addEventListener("DOMContentLoaded",theme);
