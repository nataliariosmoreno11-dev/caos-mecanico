/* Caos Mecánico: piezas SVG, cajas de colores y validación de niveles. */
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const palette = {
    blue: { hex:"#58b8dc", name:"Azul" }, red:{ hex:"#ee6262", name:"Roja" },
    yellow:{ hex:"#f5c84e", name:"Amarilla" }, green:{ hex:"#83c95e", name:"Verde" },
    purple:{ hex:"#a878d4", name:"Morada" }, orange:{ hex:"#f28b46", name:"Naranja" }
  };

  // capacity define los espacios por caja. Al ocupar el último, la caja se vacía.
  const levels = [
    {
      tutorial:true, name:"Tutorial", capacity:2, boxColors:["blue"],
      pieces:[
        {id:"base",shape:"pill",x:175,y:405,w:410,h:105,r:28,color:"orange",screws:["a"]},
        {id:"top",shape:"pill",x:260,y:155,w:240,h:155,r:30,color:"blue",screws:["b"]}
      ],
      screws:[
        {id:"a",x:380,y:458,color:"blue",coveredBy:"top"},
        {id:"b",x:380,y:232,color:"blue"}
      ]
    },
    // Nivel de entrada: pocas piezas, una sola liberación y espacio suficiente
    // para que el jugador practique después del tutorial sin quedar bloqueado.
    {
      name:"Fácil", capacity:3, boxColors:["blue","red"],
      pieces:[
        {id:"base",shape:"pill",x:155,y:400,w:450,h:115,r:28,color:"orange",screws:["a","b","c"]},
        {id:"top",shape:"bar",x:305,y:125,w:150,h:330,r:30,color:"green",screws:["d","e"]}
      ],
      screws:[
        {id:"a",x:255,y:458,color:"blue",coveredBy:"top"},{id:"b",x:380,y:458,color:"red",coveredBy:"top"},{id:"c",x:505,y:458,color:"blue"},
        {id:"d",x:380,y:205,color:"blue"},{id:"e",x:380,y:375,color:"red"}
      ]
    },
    {
      name:"Intermedio · Inicio",
      capacity:4, boxColors:["blue","red"],
      pieces:[
        {id:"base",shape:"pill",x:155,y:395,w:450,h:120,r:28,color:"orange",screws:["a","b"]},
        {id:"center",shape:"bar",x:285,y:105,w:190,h:350,r:30,color:"green",rot:-6,screws:["c","d"]},
        {id:"top",shape:"bar",x:155,y:200,w:155,h:300,r:30,color:"blue",rot:20,screws:["e","f"]}
      ],
      screws:[
        {id:"a",x:285,y:455,color:"blue",coveredBy:"center"},{id:"b",x:510,y:455,color:"red"},
        {id:"c",x:380,y:165,color:"red"},{id:"d",x:395,y:370,color:"blue",coveredBy:"top"},
        {id:"e",x:220,y:270,color:"blue"},{id:"f",x:265,y:420,color:"red"}
      ]
    },
    {
      name:"Intermedio · Estrategia",
      capacity:4, boxColors:["blue","red","yellow"],
      pieces:[
        {id:"base",shape:"pill",x:105,y:430,w:550,h:105,r:27,color:"yellow",screws:["a","b","c"]},
        {id:"left",shape:"bar",x:135,y:165,w:150,h:330,r:30,color:"blue",rot:-22,screws:["d","e"]},
        {id:"right",shape:"bar",x:480,y:160,w:150,h:335,r:30,color:"orange",rot:22,screws:["f","g"]},
        {id:"bridge",shape:"pill",x:200,y:250,w:365,h:120,r:30,color:"green",screws:["h","i","j"]}
      ],
      screws:[
        {id:"a",x:210,y:480,color:"red",coveredBy:"left"},{id:"b",x:380,y:480,color:"yellow",coveredBy:"bridge"},{id:"c",x:555,y:480,color:"blue",coveredBy:"right"},
        {id:"d",x:205,y:220,color:"blue"},{id:"e",x:260,y:405,color:"red",coveredBy:"bridge"},
        {id:"f",x:555,y:220,color:"yellow"},{id:"g",x:500,y:405,color:"blue",coveredBy:"bridge"},
        {id:"h",x:275,y:310,color:"red"},{id:"i",x:385,y:310,color:"yellow"},{id:"j",x:495,y:310,color:"blue"}
      ]
    },
    {
      name:"Intermedio · Cruce",
      capacity:3, boxColors:["blue","red","green","purple"],
      pieces:[
        {id:"base",shape:"pill",x:75,y:455,w:610,h:100,r:28,color:"orange",screws:["a","b","c","d"]},
        {id:"stem",shape:"bar",x:305,y:65,w:150,h:420,r:32,color:"green",screws:["e","f"]},
        {id:"left",shape:"bar",x:105,y:175,w:155,h:340,r:30,color:"blue",rot:-27,screws:["g","h"]},
        {id:"right",shape:"bar",x:500,y:175,w:155,h:340,r:30,color:"yellow",rot:27,screws:["i","j"]},
        {id:"bridge",shape:"pill",x:175,y:270,w:410,h:125,r:31,color:"purple",screws:["k","l","m","n"]}
      ],
      screws:[
        {id:"a",x:165,y:505,color:"blue",coveredBy:"left"},{id:"b",x:305,y:505,color:"red",coveredBy:"stem"},{id:"c",x:455,y:505,color:"green",coveredBy:"stem"},{id:"d",x:595,y:505,color:"purple",coveredBy:"right"},
        {id:"e",x:380,y:125,color:"purple"},{id:"f",x:380,y:420,color:"red",coveredBy:"bridge"},
        {id:"g",x:180,y:225,color:"blue"},{id:"h",x:250,y:420,color:"green",coveredBy:"bridge"},
        {id:"i",x:580,y:225,color:"red"},{id:"j",x:510,y:420,color:"purple",coveredBy:"bridge"},
        {id:"k",x:245,y:332,color:"green"},{id:"l",x:335,y:332,color:"blue"},{id:"m",x:425,y:332,color:"purple"},{id:"n",x:515,y:332,color:"red"}
      ]
    }
  ].concat([
    {name:"Intermedio · Capas",pieces:6,screws:16,capacity:3,colors:["blue","red","yellow","green"]},
    {name:"Intermedio · Color",pieces:7,screws:18,capacity:3,colors:["blue","red","yellow","green","purple"]},
    {name:"Intermedio · Puentes",pieces:8,screws:20,capacity:3,colors:["blue","red","yellow","green","purple"]},
    {name:"Intermedio · Orden",pieces:9,screws:22,capacity:3,colors:["blue","red","yellow","green","purple"]},
    {name:"Intermedio · Presión",pieces:10,screws:24,capacity:3,colors:["blue","red","yellow","green","purple"]},
    {name:"Intermedio · Dominio",pieces:10,screws:26,capacity:3,colors:["blue","red","yellow","green","purple"]},
    {name:"Intermedio · Final",pieces:10,screws:28,capacity:2,colors:["blue","red","yellow","green","purple"]},
    // Final difícil: todas las placas, cinco colores y cajas pequeñas. Obliga
    // a planificar el orden de los tornillos antes de llenar cada caja.
    {name:"Difícil",pieces:12,screws:30,capacity:2,colors:["blue","red","yellow","green","purple"]}
  ].map(buildAdvancedLevel),[buildExpertLevel()]);

  // Plantillas superpuestas para los niveles 6–13. El orden del arreglo va de
  // la placa inferior a la superior; coveredBy siempre apunta hacia arriba,
  // formando un grafo dirigido sin ciclos y totalmente determinista.
  function buildAdvancedLevel(spec,advancedIndex){
    const templates=[
      {id:"base",shape:"pill",x:65,y:470,w:630,h:92,r:27,rot:0,pts:[[145,515],[300,515],[460,515],[615,515]]},
      {id:"stem",shape:"bar",x:305,y:55,w:150,h:440,r:31,rot:0,pts:[[380,115],[380,260],[380,430]]},
      {id:"left",shape:"bar",x:105,y:175,w:145,h:350,r:30,rot:-27,pts:[[165,220],[210,350],[255,450]]},
      {id:"right",shape:"bar",x:510,y:175,w:145,h:350,r:30,rot:27,pts:[[595,220],[550,350],[505,450]]},
      {id:"bridge",shape:"pill",x:155,y:315,w:450,h:112,r:29,rot:0,pts:[[225,370],[380,370],[535,370]]},
      {id:"upper",shape:"pill",x:185,y:185,w:390,h:105,r:28,rot:0,pts:[[250,238],[380,238],[510,238]]},
      {id:"farLeft",shape:"bar",x:80,y:105,w:125,h:330,r:28,rot:15,pts:[[140,155],[145,285],[155,400]]},
      {id:"farRight",shape:"bar",x:555,y:105,w:125,h:330,r:28,rot:-15,pts:[[620,155],[615,285],[605,400]]},
      {id:"crown",shape:"pill",x:225,y:85,w:310,h:95,r:27,rot:0,pts:[[280,132],[380,132],[480,132]]},
      {id:"slash",shape:"bar",x:235,y:120,w:125,h:330,r:28,rot:38,pts:[[285,170],[310,290],[345,410]]},
      {id:"backslash",shape:"bar",x:400,y:120,w:125,h:330,r:28,rot:-38,pts:[[475,170],[450,290],[415,410]]},
      {id:"cap",shape:"pill",x:285,y:35,w:190,h:88,r:25,rot:0,pts:[[335,79],[425,79]]}
    ];
    const pieceColors=["orange","green","blue","yellow","purple","red","green","orange","blue","yellow","purple","red"];
    const pieces=templates.slice(0,spec.pieces).map((t,i)=>({...t,color:pieceColors[i],screws:[]}));
    const screws=[];let serial=0,extrasRemaining=spec.screws-spec.pieces*2;
    pieces.forEach((piece,i)=>{
      const remainingPieces=spec.pieces-i;
      const baseCount=2+(extrasRemaining-->0?1:0);
      for(let j=0;j<baseCount;j++){
        const id=`s${++serial}`,point=piece.pts[j%piece.pts.length];piece.screws.push(id);
        const blockerOffset=1+((j+advancedIndex+i)%Math.min(3,Math.max(1,remainingPieces-1)));
        const blockerIndex=Math.min(spec.pieces-1,i+blockerOffset);
        screws.push({id,x:point[0],y:point[1],color:spec.colors[(serial+i+advancedIndex)%spec.colors.length],...(i<spec.pieces-1?{coveredBy:pieces[blockerIndex].id}:{})});
      }
    });
    return {name:spec.name,capacity:spec.capacity,boxColors:spec.colors,pieces,screws};
  }

  // Adaptación del reto experto de Natalia al sistema multnivel. Conserva su
  // estructura de doce placas, pero limita los tornillos a 30 para que el
  // validador del juego pueda comprobar una solución completa.
  function buildExpertLevel(){
    const templates=[
      {id:"expertBase",x:55,y:475,w:650,h:88,r:28,rot:0,pts:[[135,520],[300,520],[470,520]]},
      {id:"spine",x:308,y:45,w:144,h:450,r:31,rot:0,pts:[[380,105],[380,270],[380,440]]},
      {id:"expertLeft",x:88,y:170,w:145,h:360,r:30,rot:-28,pts:[[145,215],[190,350],[245,465]]},
      {id:"expertRight",x:527,y:170,w:145,h:360,r:30,rot:28,pts:[[615,215],[570,350],[515,465]]},
      {id:"lowBridge",x:140,y:365,w:480,h:105,r:29,rot:0,pts:[[215,417],[380,417],[545,417]]},
      {id:"midBridge",x:165,y:270,w:430,h:105,r:29,rot:0,pts:[[235,322],[380,322],[525,322]]},
      {id:"leftPost",x:115,y:100,w:125,h:335,r:28,rot:14,pts:[[165,145],[175,265],[190,395]]},
      {id:"rightPost",x:520,y:100,w:125,h:335,r:28,rot:-14,pts:[[595,145],[585,265],[570,395]]},
      {id:"upperBridge",x:195,y:180,w:370,h:96,r:27,rot:0,pts:[[255,228],[380,228],[505,228]]},
      {id:"expertSlash",x:245,y:105,w:120,h:335,r:27,rot:39,pts:[[290,155],[320,280],[350,405]]},
      {id:"expertBackslash",x:395,y:105,w:120,h:335,r:27,rot:-39,pts:[[470,155],[440,280],[410,405]]},
      {id:"crown",x:265,y:55,w:230,h:90,r:26,rot:0,pts:[[315,100],[380,100],[445,100]]}
    ];
    const plateColors=["orange","green","blue","yellow","purple","red","green","orange","blue","yellow","purple","red"];
    const screwColors=["green","purple","blue","red","yellow","green","purple","blue","red","yellow","green","purple"];
    let serial=0;const pieces=templates.map((t,i)=>({...t,color:plateColors[i],screws:[]}));const screws=[];
    pieces.forEach((piece,i)=>piece.pts.slice(0,i<6?3:2).forEach((point,j)=>{
      const id=`expert${++serial}`;piece.screws.push(id);
      screws.push({id,x:point[0],y:point[1],color:screwColors[i],...(i<pieces.length-1&&j>0?{coveredBy:pieces[i+1].id}:{})});
    }));
    return {name:"Experto · Natalia",capacity:3,boxColors:["blue","red","yellow","green","purple"],pieces,screws};
  }

  const $=s=>document.querySelector(s);
  const piecesLayer=$("#piecesLayer"), screwsLayer=$("#screwsLayer"), traysEl=$("#toolTrays"), pickerEl=$("#levelPicker");
  // Una clave nueva evita interpretar el progreso anterior (sin tutorial) como
  // si el jugador ya hubiera superado esta introducción.
  const progressKey="caosMecanicoHighestLevelV2";
  let highestUnlocked=readProgress();
  let levelIndex=0,moves=0,elapsed=0,timerId=null,started=false,busy=false,soundOn=true,audioCtx=null,runId=0;
  let removed=new Set(),fallen=new Set(),boxCounts={};

  function readProgress(){
    try{const saved=Number.parseInt(localStorage.getItem(progressKey)||"1",10);return Math.min(levels.length-1,Math.max(0,(Number.isFinite(saved)?saved:1)-1));}
    catch(_){return 0;}
  }
  function saveProgress(){try{localStorage.setItem(progressKey,String(highestUnlocked+1));}catch(_){} }

  function svgEl(tag,attrs={}){const el=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));return el;}
  function roundedPath(p){const {x,y,w,h,r}=p;return `M${x+r},${y}H${x+w-r}Q${x+w},${y} ${x+w},${y+r}V${y+h-r}Q${x+w},${y+h} ${x+w-r},${y+h}H${x+r}Q${x},${y+h} ${x},${y+h-r}V${y+r}Q${x},${y} ${x+r},${y}Z`;}

  function makePiece(p){
    const g=svgEl("g",{class:"piece","data-id":p.id});
    g.setAttribute("transform",`rotate(${p.rot||0} ${p.x+p.w/2} ${p.y+p.h/2})`);
    g.append(svgEl("path",{d:roundedPath(p),fill:palette[p.color].hex,class:"piece-body"}));
    g.append(svgEl("path",{d:`M ${p.x+p.r} ${p.y+17} H ${p.x+p.w-p.r}`,class:"piece-highlight"}));return g;
  }

  function makeScrew(s){
    const pos=svgEl("g",{class:`screw-position${s.coveredBy?" is-covered":""}`,"data-id":s.id,tabindex:"0",role:"button","aria-label":`Tornillo ${palette[s.color].name}${s.coveredBy?", bloqueado":""}`});
    pos.setAttribute("transform",`translate(${s.x} ${s.y})`);
    const g=svgEl("g",{class:"screw"});
    // Área invisible mayor que la cabeza visual para facilitar el toque móvil.
    g.append(svgEl("circle",{r:40,class:"screw-hit","aria-hidden":"true"}));
    g.append(svgEl("circle",{r:29,class:"screw-head",fill:palette[s.color].hex}));
    g.append(svgEl("circle",{r:20,class:"screw-ring"}));
    g.append(svgEl("line",{x1:-12,y1:-12,x2:12,y2:12,class:"screw-slot"}));g.append(svgEl("line",{x1:12,y1:-12,x2:-12,y2:12,class:"screw-slot"}));pos.append(g);
    pos.addEventListener("pointerup",()=>tryRemove(s,pos));
    pos.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();tryRemove(s,pos);}});return pos;
  }

  function renderTrays(level){
    traysEl.style.setProperty("--tray-count",level.boxColors.length);
    traysEl.replaceChildren(...level.boxColors.map(color=>{
      const tray=document.createElement("article");tray.className="tool-tray";tray.dataset.color=color;tray.style.setProperty("--tray",palette[color].hex);
      tray.innerHTML=`<div class="tray-head"><span><i class="tray-swatch"></i>${palette[color].name}</span><strong class="tray-count">0/${level.capacity}</strong></div><div class="tray-slots">${Array.from({length:level.capacity},()=>'<i class="tray-slot"></i>').join("")}</div>`;return tray;
    }));
  }

  function updateTray(color){
    const tray=traysEl.querySelector(`[data-color="${color}"]`);if(!tray)return;
    tray.querySelector(".tray-count").textContent=`${boxCounts[color]}/${levels[levelIndex].capacity}`;
    tray.querySelectorAll(".tray-slot").forEach((slot,i)=>slot.classList.toggle("filled",i<boxCounts[color]));
  }

  function loadLevel(index){
    if(index<0||index>=levels.length||index>highestUnlocked)return;
    runId++;levelIndex=index;moves=0;elapsed=0;started=false;busy=false;removed=new Set();fallen=new Set();
    clearInterval(timerId);timerId=null;document.querySelectorAll(".flying-screw").forEach(el=>el.remove());
    const level=levels[index];boxCounts=Object.fromEntries(level.boxColors.map(c=>[c,0]));
    piecesLayer.replaceChildren(...level.pieces.map(makePiece));screwsLayer.replaceChildren(...level.screws.map(makeScrew));renderTrays(level);
    $("#moves").textContent="0";$("#timer").textContent="00:00";$("#levelLabel").textContent=level.tutorial?"Tutorial · aprende jugando":`Nivel ${index} de ${levels.length-1} · ${level.name||"Intermedio"}`;
    $("#winModal").hidden=true;$("#stuckModal").hidden=true;$("#winModal .modal-card").classList.remove("final-card");renderProgress();showHint("Lleva cada tornillo a su caja de color",1500);
    updateTutorial();
  }

  function startTimer(){if(started)return;started=true;timerId=setInterval(()=>{elapsed++;$("#timer").textContent=formatTime(elapsed);},1000);}
  function reject(el,s,text){el.classList.remove("blocked");void el.getBBox();el.classList.add("blocked");errorMark(s.x,s.y);beep("error");showHint(text,1300);}

  async function tryRemove(s,el){
    if(busy||removed.has(s.id))return;startTimer();moves++;$("#moves").textContent=moves;
    if(s.coveredBy&&!fallen.has(s.coveredBy)){reject(el,s,"¡Está debajo de otra pieza!");return;}
    if(boxCounts[s.color]>=levels[levelIndex].capacity){reject(el,s,`La caja ${palette[s.color].name.toLowerCase()} está llena`);checkStuck();return;}
    const session=runId;busy=true;removed.add(s.id);el.classList.add("removing");beep("screw");flyScrew(el,s.color);
    await wait(580);if(session!==runId)return;el.remove();await receiveScrew(s.color,session);if(session!==runId)return;
    const free=levels[levelIndex].pieces.filter(p=>!fallen.has(p.id)&&p.screws.every(id=>removed.has(id)));
    if(free.length){free.forEach((p,i)=>setTimeout(()=>dropPiece(p),i*100));await wait(760+(free.length-1)*100);}
    busy=false;if(!checkWin())checkStuck();
  }

  function flyScrew(source,color){
    const from=source.getBoundingClientRect(),tray=traysEl.querySelector(`[data-color="${color}"]`),to=tray.getBoundingClientRect();
    const sx=from.left+from.width/2-22,sy=from.top+from.height/2-22,tx=to.left+to.width/2-22,ty=to.top+to.height/2-22;
    const fly=document.createElement("i");fly.className="flying-screw";fly.style.cssText=`--sx:${sx}px;--sy:${sy}px;--mx:${(sx+tx)/2}px;--my:${(sy+ty)/2-90}px;--tx:${tx}px;--ty:${ty}px;--screw-color:${palette[color].hex}`;
    document.body.append(fly);setTimeout(()=>fly.remove(),700);
  }

  async function receiveScrew(color,session){
    if(session!==runId)return;
    boxCounts[color]++;updateTray(color);beep("land");
    if(boxCounts[color]===levels[levelIndex].capacity){
      const tray=traysEl.querySelector(`[data-color="${color}"]`);tray.classList.add("completing");beep("box");await wait(700);
      if(session!==runId)return;boxCounts[color]=0;updateTray(color);tray.classList.remove("completing");showHint(`¡Caja ${palette[color].name.toLowerCase()} completada!`,900);
    }
    updateTutorial();
  }

  function dropPiece(piece){
    fallen.add(piece.id);const el=piecesLayer.querySelector(`[data-id="${piece.id}"]`);if(el){el.classList.add("falling");setTimeout(()=>el.remove(),850);}
    levels[levelIndex].screws.filter(s=>s.coveredBy===piece.id&&!removed.has(s.id)).forEach(s=>{const screw=screwsLayer.querySelector(`[data-id="${s.id}"]`);if(screw){screw.classList.remove("is-covered");screw.classList.add("revealed");screw.setAttribute("aria-label",`Tornillo ${palette[s.color].name}`);}});beep("drop");updateTutorial();
  }

  function checkWin(){
    if(fallen.size!==levels[levelIndex].pieces.length)return false;clearInterval(timerId);celebrate();beep("win");
    if(levelIndex<levels.length-1&&highestUnlocked<levelIndex+1){highestUnlocked=levelIndex+1;saveProgress();renderProgress();}
    setTimeout(()=>{$("#finalMoves").textContent=moves;$("#finalTime").textContent=formatTime(elapsed);const last=levelIndex===levels.length-1,tutorial=levels[levelIndex].tutorial;
      $("#winTitle").textContent=last?"¡Maestra del Caos Mecánico!":tutorial?"¡Ya sabes jugar!":"¡Estructura desarmada!";$("#winText").textContent=last?"Superaste el desafío final: trece estructuras, todos los colores y ni un tornillo fuera de lugar.":tutorial?"Terminaste la práctica. El nivel 1 ya está desbloqueado.":`¡Nivel ${levelIndex} completado! El nivel ${levelIndex+1} ya está desbloqueado.`;
      $("#winModal .modal-card").classList.toggle("final-card",last);$("#nextBtn").hidden=last;$("#replayBtn").textContent=last?"Volver al tutorial":"Repetir nivel";$("#winModal").hidden=false;},650);return true;
  }

  function checkStuck(){
    const level=levels[levelIndex],remaining=level.screws.filter(s=>!removed.has(s.id));
    const canMove=remaining.some(s=>(!s.coveredBy||fallen.has(s.coveredBy))&&boxCounts[s.color]<level.capacity);
    if(!canMove&&remaining.length){clearInterval(timerId);$("#stuckModal").hidden=false;beep("error");return true;}return false;
  }

  // Búsqueda de estados: simula bloqueos, capacidades y vaciados. Devuelve una
  // ruta concreta para que la validación pruebe que existe una partida completa.
  function solveLevel(level){
    const memo=new Set(),allMask=(1<<level.screws.length)-1,screwIndexes=new Map(level.screws.map((s,i)=>[s.id,i]));
    function search(mask,counts){
      if(mask===allMask)return [];const fallenIds=new Set(level.pieces.filter(p=>p.screws.every(id=>mask&(1<<screwIndexes.get(id)))).map(p=>p.id));
      const key=`${mask}|${level.boxColors.map(c=>counts[c]||0).join(",")}`;if(memo.has(key))return false;memo.add(key);
      for(let i=0;i<level.screws.length;i++){const s=level.screws[i];if(mask&(1<<i)||(s.coveredBy&&!fallenIds.has(s.coveredBy))||(counts[s.color]||0)>=level.capacity)continue;
        const next={...counts},value=(next[s.color]||0)+1;next[s.color]=value===level.capacity?0:value;const tail=search(mask|(1<<i),next);if(tail)return [s.id,...tail];}return false;
    }return search(0,Object.fromEntries(level.boxColors.map(c=>[c,0])));
  }

  function errorMark(x,y){const t=svgEl("text",{x,y:y-35,"text-anchor":"middle",class:"blocked-mark"});t.textContent="✕";screwsLayer.append(t);setTimeout(()=>t.remove(),600);}
  function showHint(text,duration){const h=$("#hint");h.textContent=text;h.classList.add("show");clearTimeout(showHint.id);showHint.id=setTimeout(()=>h.classList.remove("show"),duration);}
  function renderProgress(){
    $("#levelDots").replaceChildren(...levels.map((_,i)=>{const d=document.createElement("span");d.className=`level-dot ${i<levelIndex?"done":i===levelIndex?"active":""}`;return d;}));
    pickerEl.replaceChildren(...levels.map((level,i)=>{const button=document.createElement("button");button.type="button";button.className=`level-choice${i===levelIndex?" current":""}`;button.disabled=i>highestUnlocked;button.innerHTML=i>highestUnlocked?`<span class="lock" aria-hidden="true">🔒</span>`:level.tutorial?"?":String(i);button.setAttribute("aria-label",i>highestUnlocked?`${level.tutorial?"Tutorial":`Nivel ${i}`}, bloqueado`:`Ir al ${level.tutorial?"tutorial":`nivel ${i}`}`);button.addEventListener("click",()=>loadLevel(i));return button;}));
  }
  function updateTutorial(){
    const panel=$("#tutorialGuide");if(!panel)return;
    const tutorial=levels[levelIndex]?.tutorial;panel.hidden=!tutorial;if(!tutorial)return;
    const step=removed.size===0?1:removed.size===1?2:3;panel.dataset.step=step;
    panel.querySelectorAll("[data-tutorial-step]").forEach(item=>item.classList.toggle("active",Number(item.dataset.tutorialStep)===step));
    screwsLayer.querySelectorAll(".tutorial-target").forEach(el=>el.classList.remove("tutorial-target"));
    const target=levels[levelIndex].screws.find(s=>!removed.has(s.id)&&(!s.coveredBy||fallen.has(s.coveredBy)));
    if(target)screwsLayer.querySelector(`[data-id="${target.id}"]`)?.classList.add("tutorial-target");
  }
  function celebrate(){const c=$("#confetti"),colors=Object.values(palette).map(p=>p.hex);c.replaceChildren(...Array.from({length:42},(_,i)=>{const el=document.createElement("i");el.style.cssText=`left:${Math.random()*100}%;background:${colors[i%colors.length]};--drift:${(Math.random()-.5)*180}px;animation-delay:${Math.random()*.5}s`;return el;}));setTimeout(()=>c.replaceChildren(),2600);}
  function beep(type){if(!soundOn)return;try{audioCtx||=new(window.AudioContext||window.webkitAudioContext)();const now=audioCtx.currentTime,osc=audioCtx.createOscillator(),gain=audioCtx.createGain();const cfg={screw:[460,690,.1,"triangle"],land:[650,420,.09,"sine"],box:[520,950,.28,"triangle"],error:[130,90,.13,"square"],drop:[180,70,.18,"sine"],win:[520,880,.5,"triangle"]}[type];osc.type=cfg[3];osc.frequency.setValueAtTime(cfg[0],now);osc.frequency.exponentialRampToValueAtTime(cfg[1],now+cfg[2]);gain.gain.setValueAtTime(.085,now);gain.gain.exponentialRampToValueAtTime(.001,now+cfg[2]);osc.connect(gain).connect(audioCtx.destination);osc.start(now);osc.stop(now+cfg[2]);}catch(_){}}
  const wait=ms=>new Promise(r=>setTimeout(r,ms));const formatTime=s=>`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

  $("#restartBtn").addEventListener("click",()=>loadLevel(levelIndex));$("#stuckRestartBtn").addEventListener("click",()=>loadLevel(levelIndex));
  $("#nextBtn").addEventListener("click",()=>loadLevel(levelIndex+1));$("#replayBtn").addEventListener("click",()=>loadLevel(levelIndex===levels.length-1?0:levelIndex));
  $("#soundBtn").addEventListener("click",e=>{soundOn=!soundOn;e.currentTarget.textContent=soundOn?"🔊":"🔇";e.currentTarget.setAttribute("aria-label",soundOn?"Silenciar sonidos":"Activar sonidos");if(soundOn)beep("screw");});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&timerId){clearInterval(timerId);timerId=null;started=false;}});
  const validationReport=levels.map((level,i)=>{
    const solution=solveLevel(level);if(!solution||solution.length!==level.screws.length)throw new Error(`El nivel ${i+1} no tiene solución`);
    return {level:i+1,pieces:level.pieces.length,screws:level.screws.length,blocked:level.screws.filter(s=>s.coveredBy).length,solution};
  });
  console.info(`Caos Mecánico: ${levels.length} niveles validados`,validationReport.map(({solution,...summary})=>summary));
  loadLevel(0);
})();
