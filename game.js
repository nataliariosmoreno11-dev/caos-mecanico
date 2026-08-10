/* Caos Mecánico: tablero SVG, niveles y reglas del juego. */
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const colors = { blue: "#58b8dc", green: "#83c95e", orange: "#f28b46", yellow: "#f5c84e" };

  // Cada pieza indica sus tornillos. `coveredBy` hace que un tornillo no pueda
  // quitarse hasta que la pieza superior señalada haya caído.
  const levels = [
    {
      pieces: [
        { id:"base", shape:"pill", x:210,y:370,w:340,h:120,r:24,color:"orange",rot:0, screws:["a","b"] },
        { id:"green", shape:"bar", x:285,y:135,w:190,h:315,r:28,color:"green",rot:-8, screws:["c","d"] },
        { id:"blue", shape:"bar", x:165,y:205,w:130,h:300,r:28,color:"blue",rot:18, screws:["e"] }
      ],
      screws: [
        {id:"a",x:300,y:430, coveredBy:"green"}, {id:"b",x:480,y:430},
        {id:"c",x:370,y:190}, {id:"d",x:390,y:355, coveredBy:"blue"}, {id:"e",x:230,y:285}
      ]
    },
    {
      pieces: [
        {id:"base",shape:"pill",x:170,y:395,w:420,h:105,r:25,color:"yellow",rot:0,screws:["a","b"]},
        {id:"left",shape:"bar",x:180,y:185,w:135,h:300,r:28,color:"blue",rot:-20,screws:["c","d"]},
        {id:"right",shape:"bar",x:440,y:170,w:135,h:310,r:28,color:"orange",rot:20,screws:["e","f"]},
        {id:"bridge",shape:"pill",x:245,y:245,w:275,h:105,r:25,color:"green",rot:0,screws:["g","h"]}
      ],
      screws:[
        {id:"a",x:260,y:445,coveredBy:"left"},{id:"b",x:505,y:445,coveredBy:"right"},
        {id:"c",x:235,y:245},{id:"d",x:270,y:385,coveredBy:"bridge"},
        {id:"e",x:520,y:230},{id:"f",x:485,y:382,coveredBy:"bridge"},
        {id:"g",x:325,y:298},{id:"h",x:445,y:298}
      ]
    },
    {
      pieces:[
        {id:"base",shape:"pill",x:135,y:420,w:490,h:105,r:25,color:"orange",rot:0,screws:["a","b","c"]},
        {id:"stem",shape:"bar",x:315,y:100,w:135,h:360,r:30,color:"green",rot:0,screws:["d","e"]},
        {id:"left",shape:"bar",x:155,y:205,w:135,h:290,r:28,color:"blue",rot:-28,screws:["f","g"]},
        {id:"right",shape:"bar",x:475,y:205,w:135,h:290,r:28,color:"yellow",rot:28,screws:["h","i"]},
        {id:"bridge",shape:"pill",x:220,y:270,w:325,h:110,r:27,color:"blue",rot:0,screws:["j","k"]}
      ],
      screws:[
        {id:"a",x:220,y:470,coveredBy:"left"},{id:"b",x:380,y:470,coveredBy:"stem"},{id:"c",x:540,y:470,coveredBy:"right"},
        {id:"d",x:382,y:155},{id:"e",x:382,y:390,coveredBy:"bridge"},
        {id:"f",x:220,y:255},{id:"g",x:270,y:405,coveredBy:"bridge"},
        {id:"h",x:540,y:255},{id:"i",x:490,y:405,coveredBy:"bridge"},
        {id:"j",x:300,y:325},{id:"k",x:465,y:325}
      ]
    }
  ];

  const $ = (s) => document.querySelector(s);
  const piecesLayer = $("#piecesLayer"), screwsLayer = $("#screwsLayer");
  let levelIndex = 0, moves = 0, elapsed = 0, timerId = null, started = false;
  let removed = new Set(), fallen = new Set(), busy = false, soundOn = true, audioCtx = null;

  function svgEl(tag, attrs={}) {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k,v]) => el.setAttribute(k,v));
    return el;
  }

  function makePiece(p, index) {
    const g = svgEl("g", { class:"piece", "data-id":p.id, style:`--i:${index}` });
    const cx=p.x+p.w/2, cy=p.y+p.h/2;
    g.setAttribute("transform", `rotate(${p.rot||0} ${cx} ${cy})`);
    const path = p.shape === "bar"
      ? roundedBarPath(p.x,p.y,p.w,p.h,p.r)
      : roundedRectPath(p.x,p.y,p.w,p.h,p.r);
    g.append(svgEl("path", {d:path, fill:colors[p.color], class:"piece-body"}));
    g.append(svgEl("path", {d:`M ${p.x+p.r} ${p.y+17} H ${p.x+p.w-p.r}`, class:"piece-highlight"}));
    return g;
  }

  function roundedRectPath(x,y,w,h,r) {
    return `M${x+r},${y}H${x+w-r}Q${x+w},${y} ${x+w},${y+r}V${y+h-r}Q${x+w},${y+h} ${x+w-r},${y+h}H${x+r}Q${x},${y+h} ${x},${y+h-r}V${y+r}Q${x},${y} ${x+r},${y}Z`;
  }

  function roundedBarPath(x,y,w,h,r) {
    // Laterales levemente curvos para un aspecto de placa metálica blanda.
    return `M${x+r},${y}H${x+w-r}Q${x+w},${y} ${x+w},${y+r}V${y+h-r}Q${x+w},${y+h} ${x+w-r},${y+h}H${x+r}Q${x},${y+h} ${x},${y+h-r}V${y+r}Q${x},${y} ${x+r},${y}Z`;
  }

  function makeScrew(s) {
    const pos=svgEl("g", {class:`screw-position${s.coveredBy?" is-covered":""}`, "data-id":s.id, tabindex:"0", role:"button", "aria-label":`Tornillo ${s.id.toUpperCase()}${s.coveredBy?", bloqueado":""}`});
    pos.setAttribute("transform",`translate(${s.x} ${s.y})`);
    const g=svgEl("g",{class:"screw"});
    g.append(svgEl("circle",{r:28,class:"screw-head"}));
    g.append(svgEl("circle",{r:20,class:"screw-ring"}));
    g.append(svgEl("line",{x1:-12,y1:-12,x2:12,y2:12,class:"screw-slot"}));
    g.append(svgEl("line",{x1:12,y1:-12,x2:-12,y2:12,class:"screw-slot"}));
    pos.append(g);
    pos.addEventListener("pointerup", () => tryRemove(s, pos));
    pos.addEventListener("keydown", e => { if(e.key==="Enter"||e.key===" "){e.preventDefault();tryRemove(s,pos);} });
    return pos;
  }

  function loadLevel(index) {
    levelIndex=index; moves=0; elapsed=0; started=false; busy=false;
    removed=new Set(); fallen=new Set(); clearInterval(timerId); timerId=null;
    piecesLayer.replaceChildren(); screwsLayer.replaceChildren();
    const level=levels[index];
    level.pieces.forEach((p,i)=>piecesLayer.append(makePiece(p,i)));
    level.screws.forEach(s=>screwsLayer.append(makeScrew(s)));
    $("#moves").textContent="0"; $("#timer").textContent="00:00";
    $("#levelLabel").textContent=`Nivel ${index+1} de ${levels.length}`;
    $("#winModal").hidden=true; renderDots(); showHint("Toca un tornillo que no esté cubierto",1400);
  }

  function startTimer() {
    if(started) return; started=true;
    timerId=setInterval(()=>{ elapsed++; $("#timer").textContent=formatTime(elapsed); },1000);
  }

  async function tryRemove(s, el) {
    if(busy || removed.has(s.id)) return;
    startTimer(); moves++; $("#moves").textContent=moves;
    if(s.coveredBy && !fallen.has(s.coveredBy)) {
      el.classList.remove("blocked"); void el.getBBox(); el.classList.add("blocked");
      errorMark(s.x,s.y); beep("error"); showHint("¡Ese tornillo está cubierto por otra pieza!",1200); return;
    }
    busy=true; removed.add(s.id); el.classList.add("removing"); beep("screw");
    await wait(520); el.remove();
    const newlyFree = levels[levelIndex].pieces.filter(p => !fallen.has(p.id) && p.screws.every(id=>removed.has(id)));
    if(newlyFree.length) {
      newlyFree.forEach((p,i)=>setTimeout(()=>dropPiece(p),i*120));
      await wait(780 + (newlyFree.length-1)*120);
    }
    busy=false; checkWin();
  }

  function dropPiece(piece) {
    fallen.add(piece.id);
    const el=piecesLayer.querySelector(`[data-id="${piece.id}"]`);
    if(el){ el.classList.add("falling"); setTimeout(()=>el.remove(),850); }
    // Al caer una placa, los tornillos que ocultaba recuperan brillo y relieve.
    levels[levelIndex].screws.filter(s=>s.coveredBy===piece.id && !removed.has(s.id)).forEach(s=>{
      const screw=screwsLayer.querySelector(`[data-id="${s.id}"]`);
      if(screw){
        screw.classList.remove("is-covered"); screw.classList.add("revealed");
        screw.setAttribute("aria-label",`Tornillo ${s.id.toUpperCase()}`);
      }
    });
    beep("drop");
  }

  function checkWin() {
    if(fallen.size !== levels[levelIndex].pieces.length) return;
    clearInterval(timerId); celebrate(); beep("win");
    setTimeout(()=>{
      $("#finalMoves").textContent=moves; $("#finalTime").textContent=formatTime(elapsed);
      const last=levelIndex===levels.length-1;
      $("#winTitle").textContent=last?"¡Caos dominado!":"¡Estructura desarmada!";
      $("#winText").textContent=last?"Completaste los tres niveles. ¡Eres una estrella de la mecánica!":"Nada pudo resistirse a tus herramientas.";
      $("#nextBtn").hidden=last; $("#replayBtn").textContent=last?"Volver al nivel 1":"Repetir nivel";
      $("#winModal").hidden=false;
    },700);
  }

  function errorMark(x,y) {
    const t=svgEl("text",{x,y:y-35,"text-anchor":"middle",class:"blocked-mark"}); t.textContent="✕";
    screwsLayer.append(t); setTimeout(()=>t.remove(),600);
  }

  function showHint(text,duration) {
    const h=$("#hint"); h.textContent=text; h.classList.add("show");
    clearTimeout(showHint.id); showHint.id=setTimeout(()=>h.classList.remove("show"),duration);
  }

  function renderDots() {
    $("#levelDots").replaceChildren(...levels.map((_,i)=>{
      const d=document.createElement("span"); d.className=`level-dot ${i<levelIndex?"done":i===levelIndex?"active":""}`; return d;
    }));
  }

  function celebrate() {
    const c=$("#confetti"), palette=Object.values(colors);
    c.replaceChildren(...Array.from({length:42},(_,i)=>{
      const el=document.createElement("i");
      el.style.cssText=`left:${Math.random()*100}%;background:${palette[i%palette.length]};--drift:${(Math.random()-.5)*180}px;animation-delay:${Math.random()*.5}s`; return el;
    }));
    setTimeout(()=>c.replaceChildren(),2600);
  }

  function beep(type) {
    if(!soundOn) return;
    try {
      audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();
      const now=audioCtx.currentTime, osc=audioCtx.createOscillator(), gain=audioCtx.createGain();
      const cfg={screw:[460,690,.1,"triangle"],error:[130,90,.13,"square"],drop:[180,70,.18,"sine"],win:[520,880,.5,"triangle"]}[type];
      osc.type=cfg[3]; osc.frequency.setValueAtTime(cfg[0],now); osc.frequency.exponentialRampToValueAtTime(cfg[1],now+cfg[2]);
      gain.gain.setValueAtTime(.085,now); gain.gain.exponentialRampToValueAtTime(.001,now+cfg[2]);
      osc.connect(gain).connect(audioCtx.destination); osc.start(now); osc.stop(now+cfg[2]);
    } catch (_) { /* El juego sigue funcionando si Web Audio no está disponible. */ }
  }

  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const formatTime=s=>`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

  $("#restartBtn").addEventListener("click",()=>loadLevel(levelIndex));
  $("#nextBtn").addEventListener("click",()=>loadLevel(levelIndex+1));
  $("#replayBtn").addEventListener("click",()=>loadLevel(levelIndex===levels.length-1?0:levelIndex));
  $("#soundBtn").addEventListener("click",e=>{
    soundOn=!soundOn; e.currentTarget.textContent=soundOn?"🔊":"🔇";
    e.currentTarget.setAttribute("aria-label",soundOn?"Silenciar sonidos":"Activar sonidos"); if(soundOn) beep("screw");
  });
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden && timerId){clearInterval(timerId);timerId=null;started=false;}
  });

  loadLevel(0);
})();
