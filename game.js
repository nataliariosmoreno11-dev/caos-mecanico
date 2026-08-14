/* Caos Mecánico · desafío experto de un solo nivel. */
(function () {
  "use strict";

  const NS="http://www.w3.org/2000/svg", CAPACITY=3;
  const palette={blue:{hex:"#58b8dc",name:"Azul"},red:{hex:"#ee6262",name:"Rojo"},yellow:{hex:"#f5c84e",name:"Amarillo"},green:{hex:"#83c95e",name:"Verde"},purple:{hex:"#a878d4",name:"Morado"},orange:{hex:"#f28b46",name:"Naranja"}};
  const templates=[
    {id:"base",x:55,y:475,w:650,h:88,r:28,rot:0,pts:[[135,520],[300,520],[470,520]]},
    {id:"spine",x:308,y:45,w:144,h:450,r:31,rot:0,pts:[[380,105],[380,270],[380,440]]},
    {id:"left",x:88,y:170,w:145,h:360,r:30,rot:-28,pts:[[145,215],[190,350],[245,465]]},
    {id:"right",x:527,y:170,w:145,h:360,r:30,rot:28,pts:[[615,215],[570,350],[515,465]]},
    {id:"lowBridge",x:140,y:365,w:480,h:105,r:29,rot:0,pts:[[215,417],[380,417],[545,417]]},
    {id:"midBridge",x:165,y:270,w:430,h:105,r:29,rot:0,pts:[[235,322],[380,322],[525,322]]},
    {id:"leftPost",x:115,y:100,w:125,h:335,r:28,rot:14,pts:[[165,145],[175,265],[190,395]]},
    {id:"rightPost",x:520,y:100,w:125,h:335,r:28,rot:-14,pts:[[595,145],[585,265],[570,395]]},
    {id:"upperBridge",x:195,y:180,w:370,h:96,r:27,rot:0,pts:[[255,228],[380,228],[505,228]]},
    {id:"slash",x:245,y:105,w:120,h:335,r:27,rot:39,pts:[[290,155],[320,280],[350,405]]},
    {id:"backslash",x:395,y:105,w:120,h:335,r:27,rot:-39,pts:[[470,155],[440,280],[410,405]]},
    {id:"crown",x:265,y:55,w:230,h:90,r:26,rot:0,pts:[[315,100],[380,100],[445,100]]}
  ];
  const plateColors=["orange","green","blue","yellow","purple","red","green","orange","blue","yellow","purple","red"];
  const screwColors=["green","purple","blue","red","yellow","green","purple","blue","red","yellow","green","purple"];
  const level=buildLevel();

  function buildLevel(){
    const pieces=templates.map((t,i)=>({...t,color:plateColors[i],screws:[]})),screws=[];
    pieces.forEach((piece,i)=>piece.pts.forEach((point,j)=>{
      const id=`s${i*3+j+1}`;piece.screws.push(id);
      // Un tornillo inferior queda tentadoramente visible; los otros dos esperan
      // a que caiga la placa inmediatamente superior.
      screws.push({id,x:point[0],y:point[1],color:screwColors[i],...(i<11&&j>0?{coveredBy:pieces[i+1].id}:{})});
    }));
    return {pieces,screws};
  }

  const $=s=>document.querySelector(s),piecesLayer=$("#piecesLayer"),screwsLayer=$("#screwsLayer"),traysEl=$("#toolTrays"),board=$("#board");
  let moves=0,elapsed=0,timerId=null,started=false,busy=false,soundOn=true,audioCtx=null,runId=0,activePower=null;
  let removed=new Set(),fallen=new Set(),trays=[],powerUses={},history=[];

  function svgEl(tag,attrs={}){const el=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));return el;}
  function roundedPath(p){return `M${p.x+p.r},${p.y}H${p.x+p.w-p.r}Q${p.x+p.w},${p.y} ${p.x+p.w},${p.y+p.r}V${p.y+p.h-p.r}Q${p.x+p.w},${p.y+p.h} ${p.x+p.w-p.r},${p.y+p.h}H${p.x+p.r}Q${p.x},${p.y+p.h} ${p.x},${p.y+p.h-p.r}V${p.y+p.r}Q${p.x},${p.y} ${p.x+p.r},${p.y}Z`;}

  function makePiece(p){
    const g=svgEl("g",{class:"piece","data-id":p.id});g.setAttribute("transform",`rotate(${p.rot} ${p.x+p.w/2} ${p.y+p.h/2})`);
    g.append(svgEl("path",{d:roundedPath(p),fill:palette[p.color].hex,class:"piece-body"}));
    g.append(svgEl("path",{d:`M ${p.x+p.r} ${p.y+16} H ${p.x+p.w-p.r}`,class:"piece-highlight"}));return g;
  }

  function makeScrew(s){
    const blocked=s.coveredBy&&!fallen.has(s.coveredBy),pos=svgEl("g",{class:`screw-position${blocked?" is-covered":""}`,"data-id":s.id,tabindex:"0",role:"button","aria-label":`Tornillo ${palette[s.color].name}${blocked?", bloqueado":""}`});
    pos.setAttribute("transform",`translate(${s.x} ${s.y})`);const g=svgEl("g",{class:"screw"});
    g.append(svgEl("circle",{cy:5,r:30,class:"screw-depth"}));g.append(svgEl("circle",{r:29,fill:palette[s.color].hex,class:"screw-head"}));
    g.append(svgEl("ellipse",{cx:-7,cy:-10,rx:13,ry:7,class:"screw-glint"}));g.append(svgEl("path",{d:"M-21 8 A23 23 0 0 0 20 10",class:"screw-bevel"}));
    g.append(svgEl("circle",{r:20,class:"screw-ring"}));g.append(svgEl("line",{x1:-12,y1:-12,x2:12,y2:12,class:"screw-slot"}));g.append(svgEl("line",{x1:12,y1:-12,x2:-12,y2:12,class:"screw-slot"}));pos.append(g);
    pos.addEventListener("pointerup",()=>tryRemove(s,pos));pos.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();tryRemove(s,pos);}});return pos;
  }

  function resetLevel(){
    runId++;clearInterval(timerId);timerId=null;moves=0;elapsed=0;started=false;busy=false;activePower=null;removed=new Set();fallen=new Set();
    trays=[newTray(1),newTray(2),newTray(3)];powerUses={hammer:1,space:1,magnet:1,undo:3};history=[];
    document.querySelectorAll(".flying-screw").forEach(el=>el.remove());$("#winModal").hidden=true;$("#stuckModal").hidden=true;
    renderAll();showHint("Forma tríos. No ocupes las tres cajas con colores sueltos.",2200);
  }
  function newTray(id,extra=false){return {id,color:null,count:0,extra};}
  function renderAll(){
    piecesLayer.replaceChildren(...level.pieces.filter(p=>!fallen.has(p.id)).map(makePiece));
    screwsLayer.replaceChildren(...level.screws.filter(s=>!removed.has(s.id)).map(makeScrew));renderTrays();renderPowers();
    $("#moves").textContent=moves;$("#timer").textContent=formatTime(elapsed);
  }

  function renderTrays(){
    traysEl.style.setProperty("--tray-count",trays.length);traysEl.replaceChildren(...trays.map(tray=>{
      const color=tray.color,el=document.createElement("article");el.className=`tool-tray${tray.extra?" extra-tray":""}`;el.dataset.tray=tray.id;
      el.style.setProperty("--tray",color?palette[color].hex:"#c8b99b");
      el.innerHTML=`<div class="tray-head"><span><i class="tray-swatch"></i>${tray.extra?"Extra":`Caja ${tray.id}`}</span><strong class="tray-count">${tray.count}/3</strong></div><div class="tray-label">${color?palette[color].name:"Vacía"}</div><div class="tray-slots">${[0,1,2].map(i=>`<i class="tray-slot${i<tray.count?" filled":""}"></i>`).join("")}</div>`;return el;
    }));
  }
  function renderPowers(){
    for(const name of ["hammer","space","magnet","undo"]){const btn=$(`[data-power="${name}"]`);btn.classList.toggle("armed",name===activePower);btn.disabled=busy||powerUses[name]<=0||(name==="undo"&&!history.length)||(name==="space"&&trays.some(t=>t.extra));$(`#${name}Count`).textContent=powerUses[name];}
  }

  function startTimer(){if(started)return;started=true;timerId=setInterval(()=>{elapsed++;$("#timer").textContent=formatTime(elapsed);},1000);}
  function snapshot(){return {removed:[...removed],fallen:[...fallen],trays:trays.map(t=>({...t})),powers:{...powerUses},moves};}
  function restore(snap){runId++;removed=new Set(snap.removed);fallen=new Set(snap.fallen);trays=snap.trays.map(t=>({...t}));powerUses={...snap.powers};moves=snap.moves;busy=false;activePower=null;$("#stuckModal").hidden=true;renderAll();particles("#58b8dc",18);beep("undo");showHint("Movimiento deshecho",1000);}

  function trayFor(color){return trays.find(t=>t.color===color)||trays.find(t=>!t.color);}
  async function storeScrew(color,source,session){
    const tray=trayFor(color);if(!tray)return false;flyScrew(source,tray,color);await wait(560);if(session!==runId)return false;
    tray.color=color;tray.count++;renderTrays();beep("land");
    if(tray.count===CAPACITY){const el=traysEl.querySelector(`[data-tray="${tray.id}"]`);el?.classList.add("completing");particles(palette[color].hex,22,el);beep("box");await wait(650);if(session!==runId)return false;
      if(tray.extra)trays=trays.filter(t=>t!==tray);else{tray.color=null;tray.count=0;}renderTrays();showHint(`¡Trío ${palette[color].name.toLowerCase()} completado!`,900);}
    return true;
  }

  async function tryRemove(s,el){
    if(busy||removed.has(s.id))return;startTimer();const blocked=s.coveredBy&&!fallen.has(s.coveredBy),hammer=activePower==="hammer";
    if(blocked&&!hammer){reject(el,s,"Necesitas liberar la placa superior");return;}
    if(!trayFor(s.color)){reject(el,s,"No hay una caja disponible para ese color");checkLoss();return;}
    history.push(snapshot());if(history.length>20)history.shift();if(blocked&&hammer){powerUses.hammer--;activePower=null;particles("#f5c84e",20);beep("power");}
    const session=runId;busy=true;moves++;removed.add(s.id);$("#moves").textContent=moves;el.classList.add("removing");beep("screw");renderPowers();
    const stored=await storeScrew(s.color,el,session);if(!stored||session!==runId)return;el.remove();await releasePieces(session);if(session!==runId)return;
    busy=false;renderPowers();if(!checkWin())checkLoss();
  }

  async function releasePieces(session){
    const free=level.pieces.filter(p=>!fallen.has(p.id)&&p.screws.every(id=>removed.has(id)));if(!free.length)return;
    free.forEach((p,i)=>setTimeout(()=>dropPiece(p),i*100));await wait(760+(free.length-1)*100);if(session!==runId)return;
  }
  function dropPiece(piece){
    fallen.add(piece.id);const el=piecesLayer.querySelector(`[data-id="${piece.id}"]`);if(el){el.classList.add("falling");setTimeout(()=>el.remove(),850);}level.screws.filter(s=>s.coveredBy===piece.id&&!removed.has(s.id)).forEach(s=>{const screw=screwsLayer.querySelector(`[data-id="${s.id}"]`);screw?.classList.remove("is-covered");screw?.classList.add("revealed");});particles(palette[piece.color].hex,14);beep("drop");
  }

  function activatePower(name){
    if(busy||powerUses[name]<=0)return;startTimer();
    if(name==="hammer"){activePower=activePower===name?null:name;renderPowers();showHint(activePower?"Martillo listo: toca un tornillo bloqueado":"Martillo guardado",1400);return;}
    if(name==="space"){if(trays.some(t=>t.extra))return;history.push(snapshot());powerUses.space--;moves++;trays.push(newTray("+",true));renderAll();particles("#83c95e",24);beep("power");showHint("Caja extra disponible hasta completar un trío",1500);return;}
    if(name==="undo"){if(!history.length)return;const uses=powerUses.undo-1,snap=history.pop();restore(snap);powerUses.undo=uses;renderPowers();return;}
    if(name==="magnet")useMagnet();
  }

  async function useMagnet(){
    const remaining=level.screws.filter(s=>!removed.has(s.id)),counts={};remaining.forEach(s=>(counts[s.color]??=[]).push(s));
    const color=Object.keys(counts).sort((a,b)=>counts[b].length-counts[a].length).find(c=>counts[c].length>=3);if(!color){showHint("No quedan tres tornillos del mismo color",1300);return;}
    history.push(snapshot());const session=runId;powerUses.magnet--;moves++;busy=true;$("#moves").textContent=moves;renderPowers();beep("power");showHint(`El imán atrae tres tornillos ${palette[color].name.toLowerCase()}s`,1300);
    const targets=counts[color].slice(0,3);targets.forEach((s,i)=>{removed.add(s.id);const el=screwsLayer.querySelector(`[data-id="${s.id}"]`);setTimeout(()=>{el?.classList.add("magnetized");particles(palette[color].hex,9,el);},i*120);});
    // El trío recogido y cualquier grupo parcial del mismo color desaparecen juntos.
    trays.filter(t=>t.color===color).forEach(t=>{t.color=null;t.count=0;});await wait(760);if(session!==runId)return;targets.forEach(s=>screwsLayer.querySelector(`[data-id="${s.id}"]`)?.remove());renderTrays();await releasePieces(session);busy=false;renderPowers();if(!checkWin())checkLoss();
  }

  function checkWin(){
    if(removed.size!==level.screws.length)return false;clearInterval(timerId);busy=true;celebrate();beep("win");setTimeout(()=>{$("#finalMoves").textContent=moves;$("#finalTime").textContent=formatTime(elapsed);$("#winTitle").textContent="¡Desafío dominado!";$("#winText").textContent="Desarmaste la estructura experta y ordenaste todos los tornillos.";$("#winModal").hidden=false;},650);return true;
  }
  function checkLoss(){
    const accessible=level.screws.filter(s=>!removed.has(s.id)&&(!s.coveredBy||fallen.has(s.coveredBy))),canMove=accessible.some(s=>trayFor(s.color));if(canMove||!accessible.length)return false;
    if(powerUses.space>0||powerUses.magnet>0){showHint("Sin espacio normal: usa una caja extra o el imán",1800);return false;}
    clearInterval(timerId);beep("loss");particles("#ee6262",35);setTimeout(()=>$("#stuckModal").hidden=false,350);return true;
  }

  // Validador exhaustivo: bloqueo de placas + estado de tres cajas + vaciado a 3.
  function solveLevel(){
    const indexes=new Map(level.screws.map((s,i)=>[s.id,i])),all=(1n<<BigInt(level.screws.length))-1n,memo=new Set();
    function search(mask,boxes){
      if(mask===all)return [];const fallenIds=new Set(level.pieces.filter(p=>p.screws.every(id=>mask&(1n<<BigInt(indexes.get(id))))).map(p=>p.id));
      const key=`${mask}|${boxes.map(b=>b?`${b[0]}${b[1]}`:"-").join(",")}`;if(memo.has(key))return false;memo.add(key);
      for(let i=level.screws.length-1;i>=0;i--){const bit=1n<<BigInt(i),s=level.screws[i];if(mask&bit||(s.coveredBy&&!fallenIds.has(s.coveredBy)))continue;
        let slot=boxes.findIndex(b=>b&&b[0]===s.color);if(slot<0)slot=boxes.findIndex(b=>!b);if(slot<0)continue;const next=boxes.map(b=>b&&[...b]);const count=(next[slot]?.[1]||0)+1;next[slot]=count===3?null:[s.color,count];const tail=search(mask|bit,next);if(tail)return [s.id,...tail];}
      return false;
    }return search(0n,[null,null,null]);
  }

  function reject(el,s,text){el.classList.remove("blocked");void el.getBBox();el.classList.add("blocked");errorMark(s.x,s.y);beep("error");showHint(text,1300);}
  function errorMark(x,y){const t=svgEl("text",{x,y:y-38,"text-anchor":"middle",class:"blocked-mark"});t.textContent="✕";screwsLayer.append(t);setTimeout(()=>t.remove(),600);}
  function flyScrew(source,tray,color){const from=source.getBoundingClientRect(),to=traysEl.querySelector(`[data-tray="${tray.id}"]`).getBoundingClientRect(),sx=from.left+from.width/2-22,sy=from.top+from.height/2-22,tx=to.left+to.width/2-22,ty=to.top+to.height/2-22,fly=document.createElement("i");fly.className="flying-screw";fly.style.cssText=`--sx:${sx}px;--sy:${sy}px;--mx:${(sx+tx)/2}px;--my:${(sy+ty)/2-90}px;--tx:${tx}px;--ty:${ty}px;--screw-color:${palette[color].hex}`;document.body.append(fly);setTimeout(()=>fly.remove(),700);}
  function particles(color,count,anchor=board){const host=anchor?.getBoundingClientRect?.()||board.getBoundingClientRect(),b=board.getBoundingClientRect();for(let i=0;i<count;i++){const p=document.createElement("i");p.className="spark";p.style.cssText=`left:${host.left-b.left+host.width/2}px;top:${host.top-b.top+host.height/2}px;--spark:${color};--dx:${(Math.random()-.5)*150}px;--dy:${(Math.random()-.5)*130}px;animation-delay:${Math.random()*.12}s`;board.append(p);setTimeout(()=>p.remove(),850);}}
  function celebrate(){const c=$("#confetti"),colors=Object.values(palette).map(v=>v.hex);c.replaceChildren(...Array.from({length:55},(_,i)=>{const el=document.createElement("i");el.style.cssText=`left:${Math.random()*100}%;background:${colors[i%colors.length]};--drift:${(Math.random()-.5)*190}px;animation-delay:${Math.random()*.5}s`;return el;}));setTimeout(()=>c.replaceChildren(),2700);}
  function showHint(text,duration){const h=$("#hint");h.textContent=text;h.classList.add("show");clearTimeout(showHint.id);showHint.id=setTimeout(()=>h.classList.remove("show"),duration);}
  function beep(type){if(!soundOn)return;try{audioCtx||=new(window.AudioContext||window.webkitAudioContext)();const now=audioCtx.currentTime,o=audioCtx.createOscillator(),g=audioCtx.createGain(),cfg={screw:[420,780,.14,"triangle"],land:[700,430,.09,"sine"],box:[520,980,.3,"triangle"],error:[130,85,.14,"square"],drop:[190,65,.2,"sine"],power:[350,900,.28,"sawtooth"],undo:[560,300,.2,"sine"],loss:[180,55,.55,"sawtooth"],win:[520,1040,.65,"triangle"]}[type];o.type=cfg[3];o.frequency.setValueAtTime(cfg[0],now);o.frequency.exponentialRampToValueAtTime(cfg[1],now+cfg[2]);g.gain.setValueAtTime(.075,now);g.gain.exponentialRampToValueAtTime(.001,now+cfg[2]);o.connect(g).connect(audioCtx.destination);o.start();o.stop(now+cfg[2]);}catch(_){}}
  const wait=ms=>new Promise(r=>setTimeout(r,ms)),formatTime=s=>`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

  document.querySelectorAll(".power-btn").forEach(btn=>btn.addEventListener("click",()=>activatePower(btn.dataset.power)));
  $("#restartBtn").addEventListener("click",resetLevel);$("#stuckRestartBtn").addEventListener("click",resetLevel);$("#replayBtn").addEventListener("click",resetLevel);
  $("#soundBtn").addEventListener("click",e=>{soundOn=!soundOn;e.currentTarget.textContent=soundOn?"🔊":"🔇";e.currentTarget.setAttribute("aria-label",soundOn?"Silenciar sonidos":"Activar sonidos");if(soundOn)beep("screw");});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&timerId){clearInterval(timerId);timerId=null;started=false;}});
  // Dibuja primero: el tablero nunca depende del trabajo de validación.
  resetLevel();
  setTimeout(()=>{
    try{
      const solution=solveLevel();
      if(!solution||solution.length!==level.screws.length)throw new Error("El desafío experto no tiene solución");
      console.info("Caos Mecánico: nivel experto validado",{pieces:level.pieces.length,screws:level.screws.length,blocked:level.screws.filter(s=>s.coveredBy).length,solution});
    }catch(error){console.error("Validación del nivel:",error);}
  },0);
})();
