// ATLAS — cartografia vetorial regional construída a partir de cartogramas municipais.
// Referências de alinhamento: Planos de Mobilidade Urbana de Joaçaba e Luzerna;
// Plano de Rotas Acessíveis de Erval Velho (CINCATARINA). Geometrias abaixo
// são vetorização autoral de referência, não tiles nem cópia de mapas externos.
const WIDTH=1200, HEIGHT=820;
const TOWNS=[
 {id:"joacaba",name:"Joaçaba",x:470,y:390,subtitle:"Oeste do Rio do Peixe",scale:1.08},
 {id:"herval",name:"Herval d’Oeste",x:760,y:435,subtitle:"Leste do Rio do Peixe",scale:.98},
 {id:"luzerna",name:"Luzerna",x:650,y:145,subtitle:"Norte de Joaçaba",scale:.78},
 {id:"erval",name:"Erval Velho",x:175,y:680,subtitle:"Sul / sudoeste regional",scale:.72}
];
const features={
 rivers:[
  {name:"Rio do Peixe",p:[[635,15],[650,90],[625,155],[655,225],[640,300],[685,370],[680,450],[720,520],[705,600],[750,690],[735,810]]},
  {name:"Rio do Tigre",p:[[270,300],[330,335],[365,390],[420,430],[465,490],[500,550]]},
  {name:"Rio Limeira",p:[[560,40],[575,85],[560,125],[590,165],[610,205]]},
  {name:"Rio Nogueira",p:[[380,65],[405,120],[395,175],[425,220]]},
  {name:"Rio Erval Velho",p:[[65,480],[100,530],[95,585],[140,630],[180,680],[240,740]]}
 ],
 roads:[
  {n:"BR-282",k:"express",p:[[30,540],[130,500],[230,470],[320,435],[400,410],[470,390],[560,365],[650,360],[760,375],[870,410],[1020,460]]},
  {n:"SC-150",k:"arterial",p:[[570,20],[575,100],[590,180],[615,250],[650,315],[700,365],[760,420]]},
  {n:"SC-453",k:"arterial",p:[[760,435],[860,500],[970,575],[1110,650]]},
  {n:"Av. XV de Novembro",k:"arterial",p:[[405,315],[445,340],[480,365],[520,395],[560,420],[600,450]]},
  {n:"Av. Santa Terezinha",k:"arterial",p:[[390,440],[435,460],[480,480],[525,500],[570,520]]},
  {n:"Av. Caetano Natal Branco",k:"arterial",p:[[535,175],[555,230],[580,280],[615,330],[655,375]]},
  {n:"Estrada Orestes Genuíno Grando",k:"collector",p:[[180,260],[250,300],[315,335],[385,370],[450,395]]},
  {n:"R. Dr. José Firmo Bernardi",k:"collector",p:[[365,275],[410,300],[455,325],[500,350]]},
  {n:"R. Dr. Antônio Nunes Varela",k:"collector",p:[[350,350],[400,370],[455,390],[510,410]]},
  {n:"R. Sete de Setembro",k:"collector",p:[[415,260],[450,300],[480,345],[510,390]]},
  {n:"R. Adolfo Ziguelli",k:"collector",p:[[380,475],[420,455],[465,435],[510,415]]},
  {n:"Av. Santa Terezinha - Herval",k:"collector",p:[[735,390],[790,420],[845,455],[900,485]]},
  {n:"Av. Beira Rio",k:"collector",p:[[700,470],[760,495],[825,520],[890,545]]},
  {n:"R. Nereu Ramos",k:"collector",p:[[720,390],[770,420],[820,450],[865,480]]},
  {n:"R. São Roque",k:"local",p:[[595,100],[635,120],[680,145],[720,170]]},
  {n:"R. Rui Barbosa",k:"local",p:[[610,135],[650,155],[695,180],[735,205]]},
  {n:"R. Dario Fontana",k:"local",p:[[585,185],[630,205],[680,225],[730,245]]},
  {n:"R. Francisco Lindner",k:"local",p:[[590,240],[630,260],[675,280],[720,300]]},
  {n:"R. 9 de Maio",k:"local",p:[[115,610],[155,625],[195,640],[235,655]]},
  {n:"R. 15 de Novembro",k:"local",p:[[95,650],[145,665],[195,680],[245,695]]},
  {n:"R. Cel. Honorato Vieira",k:"local",p:[[110,700],[155,710],[205,725],[250,740]]},
  {n:"R. Nereu Ramos - Erval Velho",k:"local",p:[[75,675],[120,685],[165,700],[210,715]]}
 ],
 bridges:[
  {name:"Ponte Governador Jorge Lacerda",x:650,y:300},
  {name:"Passarela Atílio Pagnoncelli",x:675,y:405},
  {name:"Ponte Emílio Baumgart",x:700,y:505},
  {name:"Ponte Alfredo Ítalo Remor",x:720,y:555},
  {name:"Ponte da Amizade",x:615,y:205}
 ]
};
let canvas,ctx,wrapper,status,zoom=1,offsetX=0,offsetY=0,dragging=false,lastX=0,lastY=0;
let places=[],characters=[],selectedPlaceId=null,selectedTown="joacaba",onPlaceSelect=()=>{},searchBound=false;
function tp(x,y){return[(x-WIDTH/2)*zoom+WIDTH/2+offsetX,(y-HEIGHT/2)*zoom+HEIGHT/2+offsetY];}
function stroke(points,color,width,dash=[]){ctx.beginPath();points.forEach(([x,y],i)=>{const p=tp(x,y);i?ctx.lineTo(...p):ctx.moveTo(...p);});ctx.strokeStyle=color;ctx.lineWidth=width*zoom;ctx.lineCap="round";ctx.lineJoin="round";ctx.setLineDash(dash.map(v=>v*zoom));ctx.stroke();ctx.setLineDash([]);}
function terrain(){
 ctx.fillStyle="#eef1e8";ctx.fillRect(0,0,WIDTH,HEIGHT);
 // manchas territoriais discretas e originais; sem simular fotografia aérea.
 [[40,30,300,220],[850,40,280,230],[30,300,240,230],[920,550,240,220],[300,600,250,160]].forEach(([x,y,w,h],i)=>{ctx.fillStyle=i%2?"#e4ecd9":"#e8eee0";ctx.beginPath();ctx.ellipse(x+w/2,y+h/2,w/2,h/2,-.25,0,Math.PI*2);ctx.fill();});
 features.rivers.forEach(r=>{stroke(r.p,"#a8d8e5",18);stroke(r.p,"#c8eaf0",10);});
}
function drawRoads(){
 const widths={express:8,arterial:6,collector:4,local:2.3};
 features.roads.forEach(r=>{const w=widths[r.k];stroke(r.p,"#fff",w+3);stroke(r.p,r.k==="express"?"#d1a06b":r.k==="arterial"?"#d8a2a0":r.k==="collector"?"#e3c98c":"#c5c9c0",w);});
}
function labels(){
 features.rivers.forEach(r=>{const p=tp(...r.p[Math.floor(r.p.length/2)]);ctx.fillStyle="#5e8992";ctx.font="italic 11px system-ui";ctx.textAlign="center";ctx.fillText(r.name,p[0],p[1]-8);});
 features.roads.filter(r=>r.k!=="local").forEach(r=>{const p=tp(...r.p[Math.floor(r.p.length/2)]);ctx.fillStyle="#78654f";ctx.font="10px system-ui";ctx.textAlign="center";ctx.fillText(r.n,p[0],p[1]-7);});
}
function town(t){
 const p=tp(t.x,t.y),s=t.scale*zoom;
 ctx.textAlign="center";ctx.fillStyle="#2d4938";ctx.font=`700 ${Math.max(13,20*s)}px system-ui`;ctx.fillText(t.name,p[0],p[1]-24*s);
 ctx.fillStyle="#6f7b70";ctx.font=`${Math.max(9,11*s)}px system-ui`;ctx.fillText(t.subtitle,p[0],p[1]-7*s);
 ctx.beginPath();ctx.arc(...p,5*s,0,Math.PI*2);ctx.fillStyle="#315d42";ctx.fill();
}
function bridges(){features.bridges.forEach(b=>{const p=tp(b.x,b.y);ctx.fillStyle="#fff";ctx.strokeStyle="#8b6742";ctx.lineWidth=3;ctx.fillRect(p[0]-6,p[1]-3,12,6);ctx.strokeRect(p[0]-6,p[1]-3,12,6);});}
function gamePlaces(){
 places.forEach((place,i)=>{const p=tp(470+(place.x/17-.5)*140,390+(.5-place.y/11)*115),active=place.id===selectedPlaceId;ctx.beginPath();ctx.arc(...p,(active?14:10)*zoom,0,Math.PI*2);ctx.fillStyle=active?"#f1c75b":"#315d42";ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.stroke();ctx.font=`${13*zoom}px system-ui`;ctx.textAlign="center";ctx.fillText(place.icon||"•",p[0],p[1]+4*zoom);});
}
function drawCharacters(){characters.forEach((c,i)=>{const p=tp(470+i*13,390+i*9);ctx.beginPath();ctx.arc(...p,9*zoom,0,Math.PI*2);ctx.fillStyle="#7546b7";ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.stroke();ctx.font="12px system-ui";ctx.textAlign="center";ctx.fillText(c.characterKind==="player"?"👶":"🧑",p[0],p[1]+4*zoom);});}
function render(){if(!canvas||!ctx)return;const rect=wrapper.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(rect.height*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);ctx.save();ctx.scale(rect.width/WIDTH,rect.height/HEIGHT);terrain();drawRoads();labels();TOWNS.forEach(town);bridges();gamePlaces();drawCharacters();ctx.restore();}
function centerTown(id){const t=TOWNS.find(x=>x.id===id);if(!t)return;selectedTown=id;zoom=Math.max(zoom,1.35);offsetX=(WIDTH/2-t.x)*zoom;offsetY=(HEIGHT/2-t.y)*zoom;render();}
function bind(){
 const c=document.getElementById("atlasMapCenter"),plus=document.getElementById("atlasZoomIn"),minus=document.getElementById("atlasZoomOut"),s=document.getElementById("atlasMapSearch");
 if(c&&!c.dataset.bound){c.dataset.bound="1";c.addEventListener("click",()=>{zoom=1;offsetX=offsetY=0;selectedTown="joacaba";render();});}
 if(plus&&!plus.dataset.bound){plus.dataset.bound="1";plus.addEventListener("click",()=>{zoom=Math.min(4,zoom*1.2);render();});}
 if(minus&&!minus.dataset.bound){minus.dataset.bound="1";minus.addEventListener("click",()=>{zoom=Math.max(.65,zoom/1.2);render();});}
 if(s&&!searchBound){searchBound=true;s.addEventListener("change",()=>{const q=s.value.trim().toLocaleLowerCase("pt-BR");const t=TOWNS.find(x=>x.name.toLocaleLowerCase("pt-BR").includes(q));if(t){centerTown(t.id);status.textContent="Referência regional: "+t.name;}else if(q)status.textContent="Pesquise uma das quatro cidades: Joaçaba, Herval d’Oeste, Luzerna ou Erval Velho.";});}
 if(!canvas.dataset.bound){canvas.dataset.bound="1";canvas.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});canvas.addEventListener("pointermove",e=>{if(!dragging)return;offsetX+=(e.clientX-lastX)*WIDTH/wrapper.clientWidth;offsetY+=(e.clientY-lastY)*HEIGHT/wrapper.clientHeight;lastX=e.clientX;lastY=e.clientY;render();});canvas.addEventListener("pointerup",()=>dragging=false);canvas.addEventListener("pointercancel",()=>dragging=false);canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.max(.65,Math.min(4,zoom*(e.deltaY<0?1.12:.89)));render();},{passive:false});}
}
export function updateAtlasMapPlaces(next,selected,callback){places=Array.isArray(next)?next:[];selectedPlaceId=selected||null;if(typeof callback==="function")onPlaceSelect=callback;render();}
export function updateAtlasMapCharacters(next){characters=Array.isArray(next)?next:[];render();}
export function focusAtlasPlace(id){const p=places.find(x=>x.id===id);if(!p)return false;selectedPlaceId=id;centerTown("joacaba");return true;}
export async function initializeAtlasMap(next=places,selected=selectedPlaceId,callback=onPlaceSelect,chars=characters){places=Array.isArray(next)?next:[];selectedPlaceId=selected||null;if(typeof callback==="function")onPlaceSelect=callback;characters=Array.isArray(chars)?chars:[];wrapper=document.getElementById("atlasRealMap");status=document.getElementById("atlasMapStatus");if(!wrapper)return;if(!canvas){canvas=document.createElement("canvas");canvas.className="atlas-vector-canvas";canvas.setAttribute("aria-label","Mapa vetorial regional do ATLAS");wrapper.replaceChildren(canvas);ctx=canvas.getContext("2d");bind();window.addEventListener("resize",render);}render();if(status)status.textContent="Cartografia regional de referência carregada. Arraste para navegar; use zoom para ampliar os núcleos urbanos.";}
