const WIDTH = 1200;
const HEIGHT = 820;
const TOWNS = [
  { id: "joacaba", name: "Joaçaba", x: 565, y: 330, scale: 1.0, subtitle: "Centro regional" },
  { id: "herval", name: "Herval d’Oeste", x: 760, y: 465, scale: .92, subtitle: "Vale do Rio do Peixe" },
  { id: "luzerna", name: "Luzerna", x: 425, y: 145, scale: .72, subtitle: "Núcleo urbano" },
  { id: "erval", name: "Erval Velho", x: 155, y: 620, scale: .72, subtitle: "Município vizinho" }
];
let canvas, ctx, wrapper, status;
let zoom = 1, offsetX = 0, offsetY = 0, dragging = false, lastX = 0, lastY = 0;
let selectedTown = "joacaba", selectedPlaceId = null, places = [], characters = [], simMinutes = 0;
let onPlaceSelect = () => {};
let searchBound = false;

const roads = [];
function addRoad(points, kind = "local") { roads.push({ points, kind }); }
function buildRoadNetwork() {
  roads.length = 0;
  // Eixos regionais desenhados manualmente para a composição cartográfica do ATLAS.
  addRoad([[155,620],[280,560],[395,485],[510,390],[565,330],[650,375],[760,465]], "regional");
  addRoad([[425,145],[465,225],[515,285],[565,330]], "regional");
  addRoad([[565,330],[700,300],[835,260],[1000,205]], "regional");
  addRoad([[760,465],[870,555],[1015,620]], "regional");
  addRoad([[155,620],[105,720],[40,770]], "regional");
  TOWNS.forEach((town, ti) => {
    const s = town.scale;
    for (let i=-4;i<=4;i++) {
      const bend = (i%2 ? 5 : -4) * s;
      addRoad([[town.x-115*s,town.y+i*22*s],[town.x-48*s,town.y+i*22*s+bend],[town.x+25*s,town.y+i*22*s-bend],[town.x+118*s,town.y+i*22*s]]);
    }
    for (let i=-4;i<=4;i++) {
      const bend = (i%2 ? -6 : 5) * s;
      addRoad([[town.x+i*25*s,town.y-100*s],[town.x+i*25*s+bend,town.y-35*s],[town.x+i*25*s-bend,town.y+35*s],[town.x+i*25*s,town.y+105*s]]);
    }
    addRoad([[town.x-130*s,town.y-72*s],[town.x-35*s,town.y-18*s],[town.x+48*s,town.y+24*s],[town.x+132*s,town.y+76*s]], "avenue");
    addRoad([[town.x-120*s,town.y+80*s],[town.x-35*s,town.y+28*s],[town.x+50*s,town.y-28*s],[town.x+125*s,town.y-85*s]], "avenue");
  });
}
buildRoadNetwork();

function transformPoint(x,y) { return [(x-WIDTH/2)*zoom+WIDTH/2+offsetX,(y-HEIGHT/2)*zoom+HEIGHT/2+offsetY]; }
function path(points, color, width, dash=[]) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>{ const p=transformPoint(x,y); if(i===0)ctx.moveTo(...p);else ctx.lineTo(...p); });
  ctx.strokeStyle=color; ctx.lineWidth=width*zoom; ctx.lineCap="round"; ctx.lineJoin="round"; ctx.setLineDash(dash.map(v=>v*zoom)); ctx.stroke(); ctx.setLineDash([]);
}
function drawTown(town) {
  const p=transformPoint(town.x,town.y), s=town.scale*zoom;
  ctx.fillStyle="#344f3a"; ctx.font=`700 ${Math.max(13,20*s)}px system-ui`; ctx.textAlign="center";
  ctx.fillText(town.name,p[0],p[1]-122*s);
  ctx.fillStyle="#778274"; ctx.font=`${Math.max(9,11*s)}px system-ui`; ctx.fillText(town.subtitle,p[0],p[1]-103*s);
  ctx.beginPath();ctx.arc(...p,5.5*s,0,Math.PI*2);ctx.fillStyle="#315d42";ctx.fill();
}
function drawRiver() {
  path([[620,40],[650,125],[625,205],[670,275],[650,345],[700,405],[690,480],[750,555],[735,650],[800,790]],"#a7d7e4",26);
  path([[620,40],[650,125],[625,205],[670,275],[650,345],[700,405],[690,480],[750,555],[735,650],[800,790]],"#c7e8ed",15);
}
function drawTerrain() {
  ctx.fillStyle="#edf1e7";ctx.fillRect(0,0,canvas.width,canvas.height);
  // Áreas verdes e manchas de relevo próprias, sem imagens ou tiles externos.
  for(let i=0;i<18;i++){
    const x=(i*173+41)%WIDTH,y=(i*257+83)%HEIGHT;
    const p=transformPoint(x,y);
    ctx.beginPath();ctx.ellipse(p[0],p[1],(38+(i%4)*13)*zoom,(22+(i%3)*10)*zoom,-.35,0,Math.PI*2);
    ctx.fillStyle=i%3===0?"#dce9d4":"#e4ecd9";ctx.fill();
  }
  drawRiver();
}
function drawRoads() {
  roads.forEach(r=>{
    const w=r.kind==="regional"?8:r.kind==="avenue"?5:2.5;
    path(r.points,"#ffffff",w+2);
    path(r.points,r.kind==="regional"?"#d1a76f":r.kind==="avenue"?"#e0c58d":"#c5c9bd",w);
    if(r.kind==="regional")path(r.points,"#fff4d9",1.2,[7,5]);
  });
}
function drawLabels() {
  ctx.textAlign="center";
  const labels=[["RIO DO PEIXE",680,390],["SC-150",320,500],["SC-453",650,245]];
  labels.forEach(([name,x,y])=>{const p=transformPoint(x,y);ctx.save();ctx.translate(...p);ctx.rotate(-.45);ctx.fillStyle="#667c82";ctx.font=`600 ${10*zoom}px system-ui`;ctx.fillText(name,0,0);ctx.restore();});
}
function drawGamePlaces() {
  places.forEach(place=>{
    const town=TOWNS.find(t=>t.id==="joacaba");
    const gx=town.x+(place.x/17-.5)*190, gy=town.y+(.5-place.y/11)*145;
    const p=transformPoint(gx,gy), active=place.id===selectedPlaceId;
    ctx.beginPath();ctx.arc(...p,(active?15:11)*zoom,0,Math.PI*2);
    ctx.fillStyle=active?"#f1c75b":"#315d42";ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.stroke();
    ctx.font=`${15*zoom}px system-ui`;ctx.textAlign="center";ctx.fillText(place.icon||"•",p[0],p[1]+5*zoom);
  });
}
function drawCharacters() {
  characters.forEach((c,i)=>{
    const place=places.find(p=>p.id===(c.currentCityPlaceId||"casas"))||places[0];
    if(!place)return;
    const gx=565+(place.x/17-.5)*190+(i*12);
    const gy=330+(.5-place.y/11)*145+(i*10);
    const p=transformPoint(gx,gy);
    ctx.beginPath();ctx.arc(...p,10*zoom,0,Math.PI*2);ctx.fillStyle="#7546b7";ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.stroke();
    ctx.font=`13px system-ui`;ctx.textAlign="center";ctx.fillText(c.characterKind==="player"?"👶":"🧑",p[0],p[1]+4*zoom);
  });
}
function render() {
  if(!canvas||!ctx)return;
  const rect=wrapper.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(rect.height*dpr));
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const sx=rect.width/WIDTH,sy=rect.height/HEIGHT;
  ctx.save();ctx.scale(sx,sy);
  drawTerrain();drawRoads();drawLabels();TOWNS.forEach(drawTown);drawGamePlaces();drawCharacters();
  ctx.restore();
}
function centerTown(id) {
  const town=TOWNS.find(t=>t.id===id);if(!town)return;
  zoom=Math.max(zoom,1.45);offsetX=(WIDTH/2-town.x)*zoom;offsetY=(HEIGHT/2-town.y)*zoom;render();
}
function bindControls() {
  const center=document.getElementById("atlasMapCenter");
  const plus=document.getElementById("atlasZoomIn"),minus=document.getElementById("atlasZoomOut");
  const search=document.getElementById("atlasMapSearch");
  if(center&&!center.dataset.bound){center.dataset.bound="1";center.addEventListener("click",()=>{zoom=1;offsetX=0;offsetY=0;selectedTown="joacaba";render();});}
  if(plus&&!plus.dataset.bound){plus.dataset.bound="1";plus.addEventListener("click",()=>{zoom=Math.min(3.5,zoom*1.2);render();});}
  if(minus&&!minus.dataset.bound){minus.dataset.bound="1";minus.addEventListener("click",()=>{zoom=Math.max(.65,zoom/1.2);render();});}
  if(search&&!searchBound){searchBound=true;search.addEventListener("change",()=>{const q=search.value.trim().toLocaleLowerCase("pt-BR");const t=TOWNS.find(v=>v.name.toLocaleLowerCase("pt-BR").includes(q));if(t){selectedTown=t.id;centerTown(t.id);if(status)status.textContent="Visualizando "+t.name+". Mapa vetorial original do ATLAS.";}else if(q&&status)status.textContent="Cidade não encontrada. Pesquise Joaçaba, Herval d’Oeste, Luzerna ou Erval Velho.";});}
  if(!canvas.dataset.bound){
    canvas.dataset.bound="1";
    canvas.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener("pointermove",e=>{if(!dragging)return;offsetX+=(e.clientX-lastX)*WIDTH/wrapper.clientWidth;offsetY+=(e.clientY-lastY)*HEIGHT/wrapper.clientHeight;lastX=e.clientX;lastY=e.clientY;render();});
    canvas.addEventListener("pointerup",()=>dragging=false);canvas.addEventListener("pointercancel",()=>dragging=false);
    canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.max(.65,Math.min(3.5,zoom*(e.deltaY<0?1.12:.89)));render();},{passive:false});
  }
}
export function updateAtlasMapPlaces(nextPlaces, selectedId, callback) {
  places=Array.isArray(nextPlaces)?nextPlaces:[];selectedPlaceId=selectedId||null;
  if(typeof callback==="function")onPlaceSelect=callback;render();
}
export function updateAtlasMapCharacters(nextCharacters, minutes=simMinutes) {
  characters=Array.isArray(nextCharacters)?nextCharacters:[];simMinutes=Number.isFinite(minutes)?minutes:0;render();
}
export function focusAtlasPlace(placeId) {
  const place=places.find(p=>p.id===placeId);if(!place)return false;
  selectedPlaceId=placeId;centerTown("joacaba");render();return true;
}
export async function initializeAtlasMap(nextPlaces=places,selectedId=selectedPlaceId,callback=onPlaceSelect,nextCharacters=characters,minutes=simMinutes) {
  places=Array.isArray(nextPlaces)?nextPlaces:[];selectedPlaceId=selectedId||null;
  if(typeof callback==="function")onPlaceSelect=callback;
  characters=Array.isArray(nextCharacters)?nextCharacters:[];simMinutes=minutes||0;
  wrapper=document.getElementById("atlasRealMap");status=document.getElementById("atlasMapStatus");
  if(!wrapper)return;
  if(!canvas){canvas=document.createElement("canvas");canvas.className="atlas-vector-canvas";canvas.setAttribute("aria-label","Cartografia vetorial original das cidades da região");wrapper.replaceChildren(canvas);ctx=canvas.getContext("2d");bindControls();window.addEventListener("resize",render);}
  render();if(status)status.textContent="Mapa próprio carregado: quatro municípios, rede viária esquemática e navegação por toque. Arraste para explorar.";
}
