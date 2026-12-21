// @ts-nocheck
/* Cena 3D e painéis do pátio, adaptados do index.html da versão web para viver dentro de um visual do Power BI. */
import * as THREE from "three";
import { BAY_LENGTH, BAY_WIDTH, CARRIERS, CONTAINER_TYPES, PATIOS, STATUS_COLOR } from "./config";
import { buildContainerGroup, disposeGroup } from "./containers";
import { freeTimeStatus } from "./data";

/** Cria um elemento; textos entram sempre como texto, nunca como HTML. */
function h(tag, props, ...children){
  const el = document.createElement(tag);
  Object.entries(props || {}).forEach(([k,v]) => {
    if(k === "class") el.className = v;
    else if(k === "style") el.style.cssText = v;
    else if(k in el) el[k] = v;
    else el.setAttribute(k, v);
  });
  children.flat().forEach(c => el.append(c));
  return el;
}
function pad(n,len){ return String(n).padStart(len,"0"); }
function formatKg(value){
  return value === null ? "—" : `${value.toLocaleString("pt-BR",{maximumFractionDigits:2})} kg`;
}
function clientLabel(name){ return name.toUpperCase() === "MEXPRESS" ? "★ MEXPRESS" : name; }

function makeLabelSprite(text, opts){
  opts = opts || {};
  const size=opts.size||64, color=opts.color||"#f5a623", weight=opts.weight||700;
  const canvas = document.createElement("canvas"); const ctx = canvas.getContext("2d"); const scale=4;
  ctx.font = `${weight} ${size*scale}px monospace`;
  const tw = ctx.measureText(text).width;
  canvas.width = tw+40*scale; canvas.height = size*scale*1.6;
  ctx.font = `${weight} ${size*scale}px monospace`;
  ctx.fillStyle = color; ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.fillText(text, canvas.width/2, canvas.height/2);
  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map:tex, transparent:true, depthWrite:false}));
  const aspect = canvas.width/canvas.height, h=1.3;
  sprite.scale.set(h*aspect, h, 1);
  return sprite;
}
function makeFlatLabel(text, w, d){
  const canvas = document.createElement("canvas"); canvas.width=512; canvas.height=128;
  const ctx = canvas.getContext("2d");
  ctx.font = "700 60px monospace"; ctx.fillStyle="#caa25a"; ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.fillText(text, 256, 64);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.MeshBasicMaterial({map:tex, transparent:true, opacity:0.85, depthWrite:false});
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w*0.7, d*0.7*(128/512)), mat);
  mesh.rotation.x = -Math.PI/2;
  return mesh;
}

function collapsible(cls, label, ...children){
  const btn = h("button", {class:"collapse-btn", type:"button", title:"Recolher/expandir", textContent:"−"});
  const panel = h("div", {class:`hud collapsible-hud ${cls}`}, btn, h("span", {class:"collapse-label"}, label), ...children);
  panel.setCollapsed = collapsed => {
    panel.classList.toggle("collapsed", collapsed);
    btn.textContent = collapsed ? "+" : "−";
    btn.title = collapsed ? "Expandir" : "Recolher";
  };
  btn.onclick = () => panel.setCollapsed(!panel.classList.contains("collapsed"));
  return panel;
}

function buildUi(root){
  const ui = {};
  ui.canvasWrap = h("div", {class:"canvas-wrap"});
  ui.patioSelect = h("select", {class:"patio-select", "aria-label":"Pátio"}, Object.keys(PATIOS).map(p => h("option", {value:p}, p)));
  ui.titleSub = h("div", {class:"sub"});
  ui.status = h("div", {class:"import-status"});
  ui.patio = collapsible("title-bar", "Pátio", h("h1", {}, "Pátio de Contêineres"), ui.patioSelect, ui.titleSub, ui.status);

  ui.filterType = h("select", {}, h("option", {value:"all"}, "Todos os tipos"),
    Object.values(CONTAINER_TYPES).map(t => h("option", {value:t.code}, `${t.code} — ${t.label}`)));
  ui.filterCarrier = h("select", {}, h("option", {value:"all"}, "Todos os armadores"),
    Object.values(CARRIERS).map(c => h("option", {value:c.code}, c.name)));
  ui.filterClient = h("select", {}, h("option", {value:"all"}, "Todas"));
  ui.filterResult = h("div", {class:"filter-result"});
  const row = (label, el) => h("div", {class:"row"}, h("label", {}, label), el);
  ui.filtros = collapsible("filter-bar", "Filtros", row("Tipo", ui.filterType), row("Armador", ui.filterCarrier),
    row("Transportadora", ui.filterClient), ui.filterResult);

  ui.statsBody = h("div", {style:"display:contents"});
  ui.resumo = collapsible("stats", "Resumo", ui.statsBody);
  ui.dashTotal = h("div", {class:"dash-total"});
  ui.dashList = h("div", {});
  ui.dashboard = collapsible("carrier-dashboard", "Dashboard", h("h3", {}, "Containers por transportadora"), ui.dashTotal, ui.dashList);

  ui.searchInput = h("input", {type:"text", placeholder:"Container ou endereço", autocomplete:"off"});
  ui.searchBtn = h("button", {type:"button"}, "Localizar");
  ui.searchMsg = h("span", {class:"search-msg"});
  ui.busca = h("div", {class:"hud search-box"}, ui.searchInput, ui.searchBtn, ui.searchMsg);

  ui.legenda = h("div", {class:"hud legend"},
    h("div", {class:"item"}, h("span", {class:"swatch", style:"background:var(--amber)"}), "Box vazio"),
    h("div", {class:"item"}, h("span", {class:"swatch", style:"background:var(--teal)"}), "Box ocupado"),
    h("div", {class:"item", style:"color:#5a6070;font-size:10px;padding-top:2px;"}, "cor do contêiner = armador"));

  ui.infoAddress = h("span", {});
  ui.infoClose = h("span", {class:"close", title:"Fechar"}, "✕");
  ui.infoHead = h("div", {class:"head"}, ui.infoAddress, ui.infoClose);
  ui.infoContent = h("div", {});
  ui.info = h("div", {class:"hud info-panel"}, ui.infoHead, ui.infoContent);
  ui.landing = h("div", {class:"hud landing hidden"});
  ui.hint = h("div", {class:"hint"}, "arraste = girar · scroll = zoom · shift+arraste = mover · clique num box para ver detalhes");

  root.append(ui.canvasWrap,
    h("div", {class:"left-col"}, ui.patio, ui.filtros),
    h("div", {class:"right-col"}, ui.resumo, ui.dashboard),
    ui.busca, ui.legenda, ui.info, ui.hint, ui.landing);
  return ui;
}

/**
 * Monta o pátio dentro de `element`.
 * `onSelect(rowIndexes, multi)` é chamado ao clicar num box (lista vazia = limpar a seleção).
 */
export function createPatio(element, { onSelect }){
  const root = h("div", {class:"patio3d"});
  element.append(root);
  const ui = buildUi(root);

  let yardData = {};
  Object.keys(PATIOS).forEach(p => { yardData[p] = {}; });
  let activePatioId = Object.keys(PATIOS)[0];
  let hasData = false, infoBay = null, wasNarrow = false, disposed = false;
  let totalWidth = 0, totalDepth = 0;

  /* ---------- Cena ---------- */
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0e13);
  scene.fog = new THREE.Fog(0x0b0e13, 90, 320);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 800);
  // preserveDrawingBuffer: sem isso o 3D sai em branco ao exportar o relatório para PDF.
  const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  const canvas = renderer.domElement;
  canvas.style.touchAction = "none";
  ui.canvasWrap.append(canvas);

  scene.add(new THREE.AmbientLight(0x33394a, 1.15));
  const moon = new THREE.DirectionalLight(0x8fa6c9, 0.55); moon.position.set(-60,90,-30); scene.add(moon);
  const towerLight = new THREE.PointLight(0xffcf8a, 1.0, 220); towerLight.position.set(0,55,0); scene.add(towerLight);

  // Só desenha quando algo muda, para não gastar processamento com o relatório parado.
  let frame = 0;
  function render(){ cancelAnimationFrame(frame); frame = 0; renderer.render(scene, camera); }
  function invalidate(){ if(!frame && !disposed) frame = requestAnimationFrame(render); }
  canvas.addEventListener("webglcontextrestored", invalidate);

  /* ---------- Grade e contêineres ---------- */
  let bays = [], raycastTargets = [], ruaSigns = [], boxTicks = [];

  function teardownYard(){
    bays.forEach(bay => {
      while(bay.contentGroup.children.length){ const ch=bay.contentGroup.children[0]; disposeGroup(ch); bay.contentGroup.remove(ch); }
      scene.remove(bay.contentGroup);
      scene.remove(bay.padLine); bay.padLine.geometry.dispose(); bay.padLine.material.dispose();
      scene.remove(bay.labelPlane); bay.labelPlane.geometry.dispose(); bay.labelPlane.material.map.dispose(); bay.labelPlane.material.dispose();
      scene.remove(bay.hitMesh); bay.hitMesh.geometry.dispose(); bay.hitMesh.material.dispose();
    });
    bays = []; raycastTargets = [];
    ruaSigns.forEach(s => { scene.remove(s); s.material.map.dispose(); s.material.dispose(); }); ruaSigns=[];
    boxTicks.forEach(s => { scene.remove(s); s.material.map.dispose(); s.material.dispose(); }); boxTicks=[];
  }

  function buildYardGrid(){
    const cfg = PATIOS[activePatioId];
    const areaId = cfg.area || "CT";
    const zones = cfg.zones || [];

    // UM ÚNICO tamanho visual de box.
    // O retângulo apenas troca X/Z quando gira 90°, sem mudar escala.
    const SLOT_LENGTH = BAY_LENGTH;   // lado longo
    const SLOT_WIDTH  = BAY_WIDTH;    // lado curto
    const GAP = 1.15;

    let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;

    function addRectOutline(cx,cz,sizeX,sizeZ){
      const pts = [
        new THREE.Vector3(cx-sizeX/2,0.025,cz-sizeZ/2),
        new THREE.Vector3(cx+sizeX/2,0.025,cz-sizeZ/2),
        new THREE.Vector3(cx+sizeX/2,0.025,cz+sizeZ/2),
        new THREE.Vector3(cx-sizeX/2,0.025,cz+sizeZ/2),
        new THREE.Vector3(cx-sizeX/2,0.025,cz-sizeZ/2)
      ];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      return new THREE.Line(geo,new THREE.LineBasicMaterial({color:STATUS_COLOR.empty}));
    }

    zones.forEach(zone=>{
      const axes = zone.axes || "standard";
      const rot90 = Number(zone.containerRotation||0) === 90;
      const baseX = zone.x || 0;
      const baseZ = zone.z || 0;

      // Dimensão real do SLOT no mundo depois da rotação.
      const footprintX = rot90 ? SLOT_WIDTH  : SLOT_LENGTH;
      const footprintZ = rot90 ? SLOT_LENGTH : SLOT_WIDTH;

      // Passos SEM sobreposição.
      // Em standard: boxes variam X, ruas variam Z.
      // Em transposed: ruas variam X, boxes variam Z.
      const boxStepX = footprintX + GAP;
      const ruaStepZ = footprintZ + GAP;
      const ruaStepX = footprintX + GAP;
      const boxStepZ = footprintZ + GAP;

      zone.ruas.forEach((rua,ri)=>{
        for(let b=1;b<=zone.boxes;b++){
          let x,z;

          if(axes==="transposed"){
            x = baseX + ri*ruaStepX;
            z = baseZ + (b-1)*boxStepZ;
          }else{
            x = baseX + (b-1)*boxStepX;
            z = baseZ + ri*ruaStepZ;
          }

          const bay={
            rua, box:b, ruaIndex:ri, x, z,
            axes,
            containerRotation:rot90 ? 90 : 0,
            footprintX,
            footprintZ,
            addressBase:`${activePatioId}-${areaId}-${rua}-${pad(b,2)}`,
            stack:[],
            contentGroup:new THREE.Group()
          };

          // Outline criado diretamente no XZ: todos têm exatamente o mesmo tamanho.
          const padLine = addRectOutline(
            x,z,
            Math.max(.5,footprintX-.30),
            Math.max(.5,footprintZ-.30)
          );
          scene.add(padLine);
          bay.padLine=padLine;

          const labelPlane=makeFlatLabel(
            bay.addressBase,
            footprintX,
            footprintZ
          );
          labelPlane.position.set(x,.035,z);
          scene.add(labelPlane);
          bay.labelPlane=labelPlane;

          // Área clicável tem exatamente o mesmo footprint visual.
          const hitMesh=new THREE.Mesh(
            new THREE.BoxGeometry(footprintX,10,footprintZ),
            new THREE.MeshBasicMaterial({visible:false})
          );
          hitMesh.position.set(x,5,z);
          hitMesh.userData.bay=bay;
          scene.add(hitMesh);
          raycastTargets.push(hitMesh);
          bay.hitMesh=hitMesh;

          scene.add(bay.contentGroup);
          bays.push(bay);

          minX=Math.min(minX,x-footprintX/2);
          maxX=Math.max(maxX,x+footprintX/2);
          minZ=Math.min(minZ,z-footprintZ/2);
          maxZ=Math.max(maxZ,z+footprintZ/2);
        }

        // LETRAS: colocadas no eixo em que as ruas avançam.
        let lx,lz;
        if(axes==="transposed"){
          lx = baseX + ri*ruaStepX;
          lz = baseZ - footprintZ/2 - 2.8;
        }else{
          lx = baseX - footprintX/2 - 2.8;
          lz = baseZ + ri*ruaStepZ;
        }
        const sign=makeLabelSprite(rua,{
          size:115,color:"#f5a623",weight:900
        });
        sign.position.set(lx,2.5,lz);
        scene.add(sign);
        ruaSigns.push(sign);
      });

      // NÚMEROS: colocados no eixo em que os boxes avançam.
      for(let b=1;b<=zone.boxes;b++){
        let tx,tz;
        if(axes==="transposed"){
          tx = baseX - footprintX/2 - 2.8;
          tz = baseZ + (b-1)*boxStepZ;
        }else{
          tx = baseX + (b-1)*boxStepX;
          tz = baseZ - footprintZ/2 - 2.8;
        }
        const tick=makeLabelSprite(pad(b,2),{
          size:58,color:"#5a6070"
        });
        tick.position.set(tx,1.5,tz);
        scene.add(tick);
        boxTicks.push(tick);
      }
    });

    totalWidth=Number.isFinite(maxX-minX)?(maxX-minX)+28:60;
    totalDepth=Number.isFinite(maxZ-minZ)?(maxZ-minZ)+28:60;

    const totalBoxes=zones.reduce((s,z)=>s+z.ruas.length*z.boxes,0);
    const totalRuas=zones.reduce((s,z)=>s+z.ruas.length,0);

    ui.titleSub.textContent=
      `${activePatioId}-${areaId} · ${totalRuas} ruas · ${totalBoxes} posições`;
  }

  /* =========================================================
     SINCRONIZAÇÃO: dados (yardData) -> malha 3D visível
     ========================================================= */
  function rebuildBayMeshes(bay){
    while(bay.contentGroup.children.length){
      const ch=bay.contentGroup.children[0];
      disposeGroup(ch);
      bay.contentGroup.remove(ch);
    }

    if(bay.stack.length>0){
      /*
        Regra física para containers de 20':
        WMS altura 1 e 2  -> mesmo nível, lado a lado
        WMS altura 3 e 4  -> nível seguinte, lado a lado
        WMS altura 5 e 6  -> próximo nível, etc.

        Containers de 40'/45' continuam usando a altura WMS como andar
        e ficam centralizados no box.
      */
      const placements = bay.stack.map((c, index) => {
        const typeDef = CONTAINER_TYPES[c.typeCode] || CONTAINER_TYPES["40DC"];
        const wmsPos = Math.max(1, Number(c.altura));

        let visualLevel = wmsPos;
        let side = 0; // 0=center, -1=primeira metade, +1=segunda metade

        if(typeDef.sizeClass === "20"){
          visualLevel = Math.ceil(wmsPos / 2);
          side = (wmsPos % 2 === 1) ? -1 : 1;
        }

        return { c, typeDef, wmsPos, visualLevel, side };
      });

      // Altura de cada nível físico. Usa o container mais alto daquele nível.
      const levelHeights = new Map();
      placements.forEach(p => {
        levelHeights.set(
          p.visualLevel,
          Math.max(levelHeights.get(p.visualLevel) || 0, p.typeDef.height)
        );
      });

      // Calcula a base Y de cada nível para que os níveis não se sobreponham.
      const maxLevel = Math.max(...placements.map(p => p.visualLevel), 1);
      const levelBaseY = new Map();
      let yCursor = 0;
      for(let level=1; level<=maxLevel; level++){
        levelBaseY.set(level, yCursor);
        if(levelHeights.has(level)){
          yCursor += levelHeights.get(level) + 0.04;
        }
      }

      const HALF_20_OFFSET = 3.08; // ~ metade de um slot de 40', com pequeno vão central

      placements.forEach(p => {
        const carrier = CARRIERS[p.c.carrierCode] || CARRIERS.OTHER;
        const grp = buildContainerGroup(p.typeDef, carrier, p.c.plate, p.c.client);

        let x = bay.x;
        let z = bay.z;

        if(p.typeDef.sizeClass === "20"){
          // O eixo longo muda conforme a orientação física do box.
          if(bay.containerRotation === 90){
            z += p.side * HALF_20_OFFSET;
          }else{
            x += p.side * HALF_20_OFFSET;
          }
        }

        grp.position.set(x, levelBaseY.get(p.visualLevel) || 0, z);
        grp.rotation.y = bay.containerRotation===90 ? Math.PI/2 : 0;

        bay.contentGroup.add(grp);

        p.c.mesh = grp;
        p.c.tier = p.visualLevel;
        p.c.visualTier = p.visualLevel;
        p.c.wmsTier = p.wmsPos;
        p.c.visualSide = p.typeDef.sizeClass === "20"
          ? (p.side < 0 ? "A" : "B")
          : null;
      });

      bay.padLine.material.color.setHex(STATUS_COLOR.occupied);
      bay.labelPlane.visible = false;
    } else {
      bay.padLine.material.color.setHex(STATUS_COLOR.empty);
      bay.labelPlane.visible = true;
    }
  }

  function syncBaysFromData(){
    const data = yardData[activePatioId] || {};
    bays.forEach(bay => {
      const key = `${bay.rua}|${bay.box}`;
      bay.stack = (data[key] || []).slice();
      rebuildBayMeshes(bay);
    });
  }

  function showPatio(patioId){
    closeInfo();
    hoveredBay = null;
    teardownYard();
    activePatioId = patioId;
    ui.patioSelect.value = patioId;
    buildYardGrid();
    resetCameraToFitYard();
    refresh();
  }
  function refresh(){
    syncBaysFromData();
    populateClientFilterOptions();
    updateStats();
    applyFilters();
  }

  /* ---------- Câmera ---------- */
  const camTarget = new THREE.Vector3(0,0,0);
  let radius = 100, theta = 0, phi = 0;
  function updateCamera(){
    phi = Math.max(0.15, Math.min(1.45, phi));
    radius = Math.max(12, Math.min(420, radius));
    const sr = radius*Math.sin(phi);
    camera.position.set(camTarget.x + sr*Math.sin(theta), camTarget.y + radius*Math.cos(phi), camTarget.z + sr*Math.cos(theta));
    camera.lookAt(camTarget);
    invalidate();
  }
  function resetCameraToFitYard(){
    radius = Math.max(totalWidth, totalDepth)*0.75;
    theta = Math.PI*0.18; phi = Math.PI*0.24;
    camTarget.set(0,0,0);
    updateCamera();
  }

  let dragging=false, panning=false, lastX=0, lastY=0, downPos=null;
  canvas.addEventListener("pointerdown", e => {
    dragging=true; panning=e.shiftKey||e.button===2;
    lastX=e.clientX; lastY=e.clientY; downPos={x:e.clientX,y:e.clientY};
    // Mantém o arraste mesmo que o ponteiro saia da área do visual.
    canvas.setPointerCapture(e.pointerId);
  });
  const endDrag = () => { dragging=false; };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("pointermove", e => {
    if(!dragging){ hover(e); return; }
    const dx=e.clientX-lastX, dy=e.clientY-lastY; lastX=e.clientX; lastY=e.clientY;
    if(panning){
      const panSpeed = radius*0.0016;
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix,0);
      const up = new THREE.Vector3().setFromMatrixColumn(camera.matrix,1);
      camTarget.addScaledVector(right,-dx*panSpeed); camTarget.addScaledVector(up, dy*panSpeed);
    } else { theta -= dx*0.005; phi -= dy*0.005; }
    updateCamera();
  });
  canvas.addEventListener("wheel", e => { e.preventDefault(); radius += e.deltaY*0.06; updateCamera(); }, {passive:false});
  canvas.addEventListener("contextmenu", e => { e.preventDefault(); e.stopPropagation(); });

  /* ---------- Seleção ---------- */
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let hoveredBay = null;
  function bayAt(e){
    const r=canvas.getBoundingClientRect();
    mouse.set(((e.clientX-r.left)/r.width)*2-1, -((e.clientY-r.top)/r.height)*2+1);
    raycaster.setFromCamera(mouse, camera);
    const hit = raycaster.intersectObjects(raycastTargets)[0];
    return hit ? hit.object.userData.bay : null;
  }
  function outlineColor(bay){ return bay.stack.length ? STATUS_COLOR.occupied : STATUS_COLOR.empty; }
  function hover(e){
    const bay = bayAt(e);
    if(bay === hoveredBay) return;
    if(hoveredBay) hoveredBay.padLine.material.color.setHex(outlineColor(hoveredBay));
    if(bay) bay.padLine.material.color.setHex(0xffffff);
    hoveredBay = bay;
    canvas.style.cursor = bay ? "pointer" : "default";
    invalidate();
  }
  canvas.addEventListener("click", e => {
    if(downPos && (Math.abs(e.clientX-downPos.x)>4 || Math.abs(e.clientY-downPos.y)>4)) return;
    const bay = bayAt(e);
    if(bay) openInfo(bay); else closeInfo();
    onSelect(bay ? bay.stack.map(c => c.rowIndex) : [], e.ctrlKey || e.metaKey);
  });

  /* ---------- Painel de detalhes ---------- */
  function closeInfo(){ infoBay = null; ui.info.classList.remove("show"); }
  ui.infoClose.onclick = () => { closeInfo(); onSelect([], false); };

  function stackCard(c){
    const type = CONTAINER_TYPES[c.typeCode], carrier = CARRIERS[c.carrierCode];
    const position = type.sizeClass === "20" ? `NÍVEL ${c.visualTier} · LADO ${c.visualSide}` : `ANDAR ${c.visualTier}`;
    const ft = freeTimeStatus(c.entryDateObj, c.freeTimeDays);
    const field = (k, v, cls) => h("div", {class:"field"}, h("span", {class:"k"}, k), h("span", {class:`v ${cls||""}`}, v));
    return h("div", {class:"container-card"},
      h("div", {class:"tier-tag"}, h("span", {}, position), h("span", {}, `WMS ${c.wmsTier}`)),
      field("Placa", c.plate, "plate"),
      field("Tipo", `${type.code} · ${type.label}`),
      field("ID_ARTIKEL", c.artikel || "—"),
      field("Armador", carrier.name),
      field("Prefixo", c.plate.substring(0,4)),
      field("Transportadora", clientLabel(c.client)),
      field("Peso informado", c.weight ? formatKg(c.weight) : "—"),
      field("Entrada", c.entryDate),
      field("Tempo no pátio", ft.patioDays===null ? "—" : `${ft.patioDays} dia(s)`),
      field("Tara", formatKg(c.tara)),
      field("Free time", c.freeTimeDays===null ? "—" : `${Math.trunc(c.freeTimeDays)} dia(s)`),
      field("Situação free time", ft.label, `ft-${ft.state}`));
  }
  function openInfo(bay){
    infoBay = bay;
    ui.infoAddress.textContent = bay.addressBase;
    ui.infoHead.classList.toggle("occupied", bay.stack.length > 0);
    ui.infoContent.replaceChildren(...(bay.stack.length
      ? bay.stack.slice().reverse().map(stackCard)
      : [h("div", {class:"sub-body"}, "Box vazio.")]));
    ui.info.classList.add("show");
  }

  /* ---------- Resumo e dashboard ---------- */
  function updateStats(){
    const occupied = bays.filter(b => b.stack.length).length;
    const containers = bays.reduce((n,b) => n + b.stack.length, 0);
    const items = [["Boxes", bays.length, "big"], ["Vazios", bays.length-occupied, ""], ["Ocupados", occupied, "teal"],
      ["Contêineres", containers, "teal"], ["Ocupação", `${bays.length ? (occupied/bays.length*100).toFixed(0) : 0}%`, "teal"]];
    ui.statsBody.replaceChildren(...items.flatMap(([k,v,cls]) => [h("span", {}, k), h("span", {class:`val ${cls}`}, String(v))]));

    const counts = new Map();
    let total = 0;
    Object.values(yardData).forEach(patio => Object.values(patio).forEach(stack => stack.forEach(c => {
      counts.set(c.client, (counts.get(c.client) || 0) + 1); total++;
    })));
    const entries = [...counts].sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0]));
    ui.dashTotal.textContent = total ? `${total} containers armazenados` : "Nenhum container carregado";
    ui.dashList.replaceChildren(...entries.map(([name,count]) => {
      const pct = count/total*100;
      return h("div", {class:`carrier-row${name.toUpperCase()==="MEXPRESS" ? " house-carrier" : ""}`},
        h("div", {class:"carrier-name", title:name}, clientLabel(name)),
        h("div", {class:"carrier-count"}, String(count)),
        h("div", {class:"carrier-pct"}, `${pct.toFixed(1)}%`),
        h("div", {class:"carrier-bar"}, h("div", {class:"carrier-fill", style:`width:${pct.toFixed(2)}%`})));
    }));
  }

  /* ---------- Filtros ---------- */
  function populateClientFilterOptions(){
    const names = [...new Set(bays.flatMap(b => b.stack.map(c => c.client)))].sort((a,b) => a.localeCompare(b));
    const current = ui.filterClient.value;
    ui.filterClient.replaceChildren(h("option", {value:"all"}, "Todas"), ...names.map(n => h("option", {value:n}, n)));
    ui.filterClient.value = names.includes(current) ? current : "all";
  }
  function setGroupOpacity(group, opacity){
    group.traverse(obj => {
      if(!obj.material) return;
      (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(m => { m.transparent = opacity<1; m.opacity = opacity; m.needsUpdate = true; });
    });
  }
  function applyFilters(){
    const t = ui.filterType.value, c = ui.filterCarrier.value, cl = ui.filterClient.value;
    const isDefault = t==="all" && c==="all" && cl==="all";
    let matched=0, total=0;
    bays.forEach(bay => bay.stack.forEach(cont => {
      total++;
      const match = (t==="all"||cont.typeCode===t) && (c==="all"||cont.carrierCode===c) && (cl==="all"||cont.client===cl);
      if(match) matched++;
      setGroupOpacity(cont.mesh, match ? 1 : 0.1);
    }));
    ui.filterResult.textContent = isDefault ? "" : `${matched} de ${total} contêineres`;
    invalidate();
  }
  ui.filterType.onchange = ui.filterCarrier.onchange = ui.filterClient.onchange = applyFilters;
  ui.patioSelect.onchange = () => { showPatio(ui.patioSelect.value); onSelect([], false); };

  /* ---------- Busca ---------- */
  function focusPoint(x, z){
    const from = camTarget.clone(), to = new THREE.Vector3(x,0,z), t0 = performance.now();
    const step = now => {
      if(disposed) return;
      const t = Math.max(0, Math.min(1,(now-t0)/600));
      camTarget.lerpVectors(from, to, t<0.5 ? 2*t*t : -1+(4-2*t)*t);
      updateCamera();
      if(t<1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function flashBay(bay){
    let n=0;
    const iv = setInterval(() => {
      bay.padLine.material.color.setHex(n%2===0 ? 0xffffff : outlineColor(bay));
      invalidate();
      if(++n>5) clearInterval(iv);
    }, 150);
  }
  const normalize = s => s.toUpperCase().replace(/\s/g,"");
  /** Procura por placa em todos os pátios; se não achar, tenta como endereço (PT1-CT-A-01, com ou sem altura). */
  function locate(q){
    for(const [patio, boxes] of Object.entries(yardData)){
      for(const [key, stack] of Object.entries(boxes)){
        if(stack.some(c => normalize(c.plate) === q)){
          const [rua, box] = key.split("|");
          return {patio, rua, box:Number(box)};
        }
      }
    }
    const parts = q.split("-").filter(Boolean);
    if(parts.length===4 || parts.length===5) return {patio:parts[0], rua:parts[2], box:parseInt(parts[3],10)};
    return null;
  }
  function doSearch(){
    const q = normalize(ui.searchInput.value);
    ui.searchMsg.textContent = "";
    if(!q) return;
    const found = locate(q);
    if(found && PATIOS[found.patio]){
      if(found.patio !== activePatioId) showPatio(found.patio);
      const bay = bays.find(b => b.rua===found.rua && b.box===found.box);
      if(bay){ focusPoint(bay.x, bay.z); openInfo(bay); flashBay(bay); return; }
    }
    ui.searchMsg.textContent = "não encontrado";
  }
  ui.searchBtn.onclick = doSearch;
  ui.searchInput.addEventListener("keydown", e => { if(e.key==="Enter") doSearch(); });

  showPatio(activePatioId);

  return {
    /** Troca todos os dados. Mantém pátio, câmera e filtros, a não ser que o pátio atual tenha ficado sem contêineres. */
    setData(result){
      yardData = result.yard;
      const busiest = Object.keys(result.counts).sort((a,b) => result.counts[b]-result.counts[a])[0];
      const openAddress = infoBay && infoBay.addressBase;
      if(busiest && (!hasData || !result.counts[activePatioId]) && busiest !== activePatioId) showPatio(busiest);
      else refresh();
      hasData = hasData || !!busiest;

      const bay = openAddress && bays.find(b => b.addressBase === openAddress);
      if(bay && bay.stack.length) openInfo(bay); else closeInfo();

      const resumo = Object.keys(result.counts).sort().map(p => `${p}: ${result.counts[p]}`).join(" · ");
      ui.status.replaceChildren(resumo || "Nenhum contêiner com os filtros atuais.",
        ...result.warnings.slice(0,5).map(w => h("div", {class:"warn"}, w)),
        ...(result.warnings.length>5 ? [h("div", {class:"more"}, `+ ${result.warnings.length-5} avisos adicionais`)] : []));
    },
    /** Lista de campos obrigatórios que faltam; vazia esconde o aviso. */
    setMissingFields(names){
      ui.landing.classList.toggle("hidden", !names.length);
      ui.status.classList.toggle("hidden", names.length > 0);
      ui.landing.replaceChildren(h("h2", {}, "Pátio 3D"), "Arraste as colunas da consulta para os campos do visual. Ainda faltam:",
        h("ul", {}, names.map(n => h("li", {}, n))));
    },
    setPanels(visible){
      Object.entries(visible).forEach(([name, on]) => ui[name].classList.toggle("hidden", !on));
    },
    resize(width, height){
      if(!(width>0 && height>0)) return;
      camera.aspect = width/height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      const narrow = width<900 || height<480;
      if(narrow !== wasNarrow){
        wasNarrow = narrow;
        root.classList.toggle("narrow", narrow);
        [ui.patio, ui.filtros, ui.resumo, ui.dashboard].forEach(p => p.setCollapsed(narrow));
      }
      invalidate();
    },
    render,
    destroy(){
      disposed = true;
      cancelAnimationFrame(frame);
      teardownYard();
      renderer.dispose();
      root.remove();
    }
  };
}
