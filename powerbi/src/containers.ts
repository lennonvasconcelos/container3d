// @ts-nocheck
/* Modelos e texturas dos contêineres, copiados do index.html da versão web. */
import * as THREE from "three";
import { CONTAINER_TYPES } from "./config";

function shadeColor(hexStr, percent){ const c = new THREE.Color(hexStr); c.offsetHSL(0,0,percent/100); return c.getHex(); }
function toCss(hexInt){ return "#" + hexInt.toString(16).padStart(6,"0"); }

const PXM = 46;
function drawPlate(ctx, plate, x, y, fontSize, align){
  ctx.font = `700 ${fontSize}px monospace`;
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.lineWidth = Math.max(2, fontSize*0.12);
  ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.strokeText(plate, x, y);
  ctx.fillStyle = "#ffffff"; ctx.fillText(plate, x, y);
}

function drawStar(ctx,cx,cy,outerR,innerR,points,fill){
  ctx.save(); ctx.beginPath();
  for(let i=0;i<points*2;i++){
    const r=i%2===0?outerR:innerR;
    const a=-Math.PI/2+i*Math.PI/points;
    const px=cx+Math.cos(a)*r, py=cy+Math.sin(a)*r;
    if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
  }
  ctx.closePath(); ctx.fillStyle=fill; ctx.fill(); ctx.restore();
}

function drawCarrierBrand(ctx,carrier,x,y,maxW,h){
  const code=(carrier.code||"OTHER").toUpperCase();
  const name=(carrier.name||"NÃO IDENTIFICADO").toUpperCase();
  ctx.save(); ctx.textBaseline="middle"; ctx.textAlign="left";

  if(code==="MAERSK"){
    const s=h*.88;
    ctx.fillStyle="#42b0d5"; ctx.fillRect(x,y-s/2,s,s);
    drawStar(ctx,x+s/2,y,s*.32,s*.14,7,"#ffffff");
    ctx.fillStyle="#ffffff";
    ctx.font=`800 ${Math.round(h*.72)}px Arial,sans-serif`;
    ctx.fillText("MAERSK",x+s*1.18,y);
  }else if(code==="MSC"){
    ctx.fillStyle="#111111";
    ctx.font=`900 ${Math.round(h*.90)}px Arial Black,Arial,sans-serif`;
    ctx.fillText("MSC",x,y);
  }else if(code==="HAPAG"){
    const s=h*.78;
    ctx.strokeStyle="#082f49"; ctx.lineWidth=Math.max(2,h*.07);
    ctx.strokeRect(x,y-s/2,s,s);
    ctx.beginPath(); ctx.moveTo(x+s*.18,y+s*.25); ctx.lineTo(x+s*.82,y-s*.25); ctx.stroke();
    ctx.fillStyle="#082f49";
    ctx.font=`800 ${Math.round(h*.55)}px Arial,sans-serif`;
    ctx.fillText("HAPAG-LLOYD",x+s*1.18,y);
  }else if(code==="HMM"){
    ctx.fillStyle="#ffffff";
    ctx.font=`900 ${Math.round(h*.82)}px Arial Black,Arial,sans-serif`;
    ctx.fillText("HMM",x,y);
    const tw=ctx.measureText("HMM").width;
    ctx.strokeStyle="#e2232a"; ctx.lineWidth=Math.max(2,h*.09);
    ctx.beginPath(); ctx.moveTo(x,y-h*.44); ctx.lineTo(x+tw,y-h*.44); ctx.stroke();
  }else if(code==="CAI"){
    ctx.fillStyle="#ffffff";
    ctx.font=`900 ${Math.round(h*.86)}px Arial Black,Arial,sans-serif`;
    ctx.fillText("CAI",x,y);
  }else if(code==="TRITON"){
    ctx.fillStyle="#ffffff";
    ctx.font=`800 ${Math.round(h*.68)}px Arial,sans-serif`;
    ctx.fillText("TRITON",x,y);
  }else if(code==="ONE"){
    ctx.fillStyle="#ffffff";
    ctx.font=`900 ${Math.round(h*.82)}px Arial Black,Arial,sans-serif`;
    ctx.fillText("ONE",x,y);
  }else{
    ctx.fillStyle=carrier.text||"#ffffff";
    ctx.font=`800 ${Math.round(h*.62)}px Arial,sans-serif`;
    ctx.fillText(name,x,y);
  }
  ctx.restore();
}

function roundRectPath(ctx,x,y,w,h,r){
  r=Math.min(r,w/2,h/2); ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}

function drawTransportadoraBadge(ctx,client,x,y,maxW,h,align){
  const name=((client||"NÃO INFORMADA").toString().trim()||"NÃO INFORMADA").toUpperCase();
  const isHouse=name==="MEXPRESS";
  ctx.save(); ctx.textBaseline="middle"; ctx.textAlign=align||"left";

  if(isHouse){
    const label="★ MEXPRESS";
    ctx.font=`900 ${Math.round(h*.64)}px Arial Black,Arial,sans-serif`;
    const tw=Math.min(maxW,ctx.measureText(label).width+h*.8);
    const bx=align==="center"?x-tw/2:x;
    roundRectPath(ctx,bx,y-h*.48,tw,h*.96,h*.18);
    ctx.fillStyle="#f5b82e"; ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.92)"; ctx.lineWidth=Math.max(1,h*.045); ctx.stroke();
    ctx.fillStyle="#17120a"; ctx.textAlign="center";
    ctx.fillText(label,bx+tw/2,y);
  }else{
    const label="TRANSP.  "+name;
    ctx.font=`800 ${Math.round(h*.52)}px Arial,sans-serif`;
    const tw=Math.min(maxW,ctx.measureText(label).width+h*.55);
    const bx=align==="center"?x-tw/2:x;
    roundRectPath(ctx,bx,y-h*.42,tw,h*.84,h*.13);
    ctx.fillStyle="rgba(0,0,0,.30)"; ctx.fill();
    ctx.fillStyle="#ffffff"; ctx.textAlign=align||"left";
    ctx.fillText(label,align==="center"?x:bx+h*.25,y);
  }
  ctx.restore();
}

function makeSideTexture(carrier, plate, typeCode, length, height, client){
  const w=Math.max(420,Math.round(length*PXM)), h=Math.max(150,Math.round(height*PXM));
  const canvas=document.createElement("canvas"); canvas.width=w; canvas.height=h;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle=carrier.color; ctx.fillRect(0,0,w,h);

  const stripe=Math.max(7,Math.round(.22*PXM));
  for(let x=0;x<w;x+=stripe){
    ctx.fillStyle=(Math.floor(x/stripe)%2===0)?"rgba(0,0,0,.065)":"rgba(255,255,255,.035)";
    ctx.fillRect(x,0,stripe/2,h);
  }
  ctx.fillStyle="rgba(0,0,0,.20)";
  ctx.fillRect(0,0,w,h*.065); ctx.fillRect(0,h*.935,w,h*.065);

  drawCarrierBrand(ctx,carrier,w*.045,h*.29,w*.65,h*.27);
  drawTransportadoraBadge(ctx,client,w*.045,h*.56,w*.69,h*.22,"left");

  ctx.font=`700 ${Math.round(h*.085)}px monospace`;
  ctx.fillStyle="rgba(255,255,255,.80)"; ctx.textAlign="left"; ctx.textBaseline="middle";
  ctx.fillText(typeCode,w*.045,h*.80);
  drawPlate(ctx,plate,w*.965,h*.80,Math.round(h*.13),"right");

  return new THREE.CanvasTexture(canvas);
}

function makeDoorTexture(carrier, plate, typeCode, width, height, client){
  const w=Math.max(180,Math.round(width*PXM)), h=Math.max(150,Math.round(height*PXM));
  const canvas=document.createElement("canvas"); canvas.width=w; canvas.height=h;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle=toCss(shadeColor(carrier.color,-10)); ctx.fillRect(0,0,w,h);
  ctx.strokeStyle="rgba(0,0,0,.38)"; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(w/2,0); ctx.lineTo(w/2,h); ctx.stroke();
  ctx.fillStyle="rgba(0,0,0,.28)";
  ctx.fillRect(0,h*.28,w,h*.045); ctx.fillRect(0,h*.58,w,h*.045);

  ctx.font=`700 ${Math.round(h*.07)}px monospace`;
  ctx.fillStyle="#ffffff"; ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.fillText(typeCode,w/2,h*.10);
  drawTransportadoraBadge(ctx,client,w/2,h*.68,w*.90,h*.20,"center");
  drawPlate(ctx,plate,w/2,h*.88,Math.round(h*.095),"center");
  return new THREE.CanvasTexture(canvas);
}

function makeFrontTexture(carrier, width, height){
  const w = Math.max(150, Math.round(width*PXM)), h = Math.max(110, Math.round(height*PXM));
  const canvas = document.createElement("canvas"); canvas.width=w; canvas.height=h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = carrier.color; ctx.fillRect(0,0,w,h);
  const stripe = Math.max(5, Math.round(0.22*PXM));
  for(let x=0;x<w;x+=stripe){ ctx.fillStyle = (Math.floor(x/stripe)%2===0) ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.03)"; ctx.fillRect(x,0,stripe/2,h); }
  return new THREE.CanvasTexture(canvas);
}
function makeTarpTexture(length, width){
  const w = Math.max(320, Math.round(length*PXM)), h = Math.max(120, Math.round(width*PXM));
  const canvas = document.createElement("canvas"); canvas.width=w; canvas.height=h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#c9b98f"; ctx.fillRect(0,0,w,h);
  ctx.strokeStyle = "rgba(90,75,40,0.5)"; ctx.lineWidth=2;
  for(let x=0;x<w;x+=w/8){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
  for(let y=0;y<h;y+=h/3){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
  return new THREE.CanvasTexture(canvas);
}

/* =========================================================
   GEOMETRIA COMPARTILHADA + MODELO DO CONTÊINER
   ========================================================= */
const cornerGeo = new THREE.BoxGeometry(0.18,0.18,0.18);
const cornerMat = new THREE.MeshStandardMaterial({color:0x14161b, roughness:0.4, metalness:0.6});
function addCornerCastings(group, length, width, height, baseY){
  baseY = baseY || 0;
  const xs=[-length/2+0.1, length/2-0.1], ys=[baseY+0.09, baseY+height-0.09], zs=[-width/2+0.09, width/2-0.09];
  xs.forEach(x => ys.forEach(y => zs.forEach(z => { const m=new THREE.Mesh(cornerGeo,cornerMat); m.position.set(x,y,z); group.add(m); })));
}

function buildDryLikeContainer(typeDef, carrier, plate, opts, client){
  opts = opts || {};
  const {length, width, height} = typeDef;
  const group = new THREE.Group();
  const sideTex = makeSideTexture(carrier, plate, typeDef.code, length, height, client);
  const doorTex = makeDoorTexture(carrier, plate, typeDef.code, width, height, client);
  const frontTex = makeFrontTexture(carrier, width, height);
  const roofMat = opts.openTop
    ? new THREE.MeshStandardMaterial({map:makeTarpTexture(length,width), roughness:1})
    : new THREE.MeshStandardMaterial({color:shadeColor(carrier.color,-14), roughness:0.85});
  const materials = [
    new THREE.MeshStandardMaterial({map:doorTex, roughness:0.75, metalness:0.15}),
    new THREE.MeshStandardMaterial({map:frontTex, roughness:0.75, metalness:0.15}),
    roofMat,
    new THREE.MeshStandardMaterial({color:shadeColor(carrier.color,-35), roughness:0.9}),
    new THREE.MeshStandardMaterial({map:sideTex, roughness:0.7, metalness:0.15}),
    new THREE.MeshStandardMaterial({map:sideTex, roughness:0.7, metalness:0.15}),
  ];
  const body = new THREE.Mesh(new THREE.BoxGeometry(length, height, width), materials);
  body.position.y = height/2;
  group.add(body);
  addCornerCastings(group, length, width, height, 0);
  if(opts.reefer){
    const unitW=width*0.9, unitH=height*0.55, unitD=0.34;
    const unit = new THREE.Mesh(new THREE.BoxGeometry(unitD,unitH,unitW), new THREE.MeshStandardMaterial({color:0xd8dadd, roughness:0.55}));
    unit.position.set(-length/2 - unitD/2 + 0.02, height*0.6, 0);
    group.add(unit);
  }
  return group;
}
function buildFlatRack(typeDef, carrier, plate, client){
  const {length, width} = typeDef;
  const frameH = typeDef.height*0.82, plankH = 0.24;
  const group = new THREE.Group();
  const plankMat = new THREE.MeshStandardMaterial({color:shadeColor(carrier.color,-8), roughness:0.8});
  const plank = new THREE.Mesh(new THREE.BoxGeometry(length, plankH, width), plankMat);
  plank.position.y = plankH/2; group.add(plank);
  addCornerCastings(group, length, width, plankH, 0);
  const postMat = new THREE.MeshStandardMaterial({color:shadeColor(carrier.color,-4), roughness:0.7});
  const postGeo = new THREE.BoxGeometry(0.16, frameH, 0.16);
  [-length/2+0.18, length/2-0.18].forEach(fx => {
    [-width/2+0.14, width/2-0.14].forEach(fz => { const post=new THREE.Mesh(postGeo,postMat); post.position.set(fx, plankH+frameH/2, fz); group.add(post); });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.16,0.16,width-0.1), postMat);
    bar.position.set(fx, plankH+frameH-0.08, 0); group.add(bar);
  });
  const plateTex = makeDoorTexture(carrier, plate, typeDef.code, width, 1.0, client);
  const plateMesh = new THREE.Mesh(new THREE.PlaneGeometry(width*0.8,0.55), new THREE.MeshBasicMaterial({map:plateTex}));
  plateMesh.rotation.y = Math.PI/2; plateMesh.position.set(-length/2+0.02, plankH+0.4, 0);
  group.add(plateMesh);
  return group;
}
function buildIsoTank(typeDef, carrier, plate, client){
  const {length, width, height} = typeDef;
  const group = new THREE.Group();

  // Estrutura ISO externa (frame).
  const frameMat = new THREE.MeshStandardMaterial({
    color: shadeColor(carrier.color,-4),
    roughness:0.62,
    metalness:0.42
  });
  const tankMat = new THREE.MeshStandardMaterial({
    color:0xe7ebee,
    roughness:0.38,
    metalness:0.55
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color:0x343a40,
    roughness:0.5,
    metalness:0.6
  });

  const beam = 0.13;
  const xEnds = [-length/2 + beam/2, length/2 - beam/2];
  const yEnds = [beam/2, height - beam/2];
  const zEnds = [-width/2 + beam/2, width/2 - beam/2];

  // 4 longarinas longitudinais.
  yEnds.forEach(y => zEnds.forEach(z => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(length, beam, beam), frameMat);
    m.position.set(0,y,z);
    group.add(m);
  }));

  // Montantes verticais dos quatro cantos.
  xEnds.forEach(x => zEnds.forEach(z => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(beam, height, beam), frameMat);
    m.position.set(x,height/2,z);
    group.add(m);
  }));

  // Travessas nas duas cabeceiras.
  xEnds.forEach(x => yEnds.forEach(y => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(beam, beam, width), frameMat);
    m.position.set(x,y,0);
    group.add(m);
  }));

  // Tanque cilíndrico. O CylinderGeometry nasce no eixo Y; gira para o eixo X.
  const tankLength = Math.max(3.8, length - 0.62);
  const radius = Math.min(width*0.40, height*0.37);
  const cylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, tankLength, 32, 1, false),
    tankMat
  );
  cylinder.rotation.z = Math.PI/2;
  cylinder.position.set(0,height*0.51,0);
  group.add(cylinder);

  // Anéis de reforço no tanque.
  [-tankLength*0.30, 0, tankLength*0.30].forEach(x => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius*1.015, 0.035, 8, 32),
      darkMat
    );
    ring.rotation.y = Math.PI/2;
    ring.position.set(x,height*0.51,0);
    group.add(ring);
  });

  // Boca / válvula superior.
  const hatch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22,0.22,0.13,20),
    darkMat
  );
  hatch.position.set(0,height*0.51+radius+0.06,0);
  group.add(hatch);

  // Placa textual do equipamento na lateral.
  const labelCanvas=document.createElement("canvas");
  labelCanvas.width=720; labelCanvas.height=190;
  const ctx=labelCanvas.getContext("2d");
  ctx.fillStyle=carrier.color; ctx.fillRect(0,0,720,190);
  drawCarrierBrand(ctx,carrier,24,48,430,58);
  drawTransportadoraBadge(ctx,client,24,105,480,45,"left");
  ctx.fillStyle="#ffffff"; ctx.textBaseline="middle";
  ctx.font="800 36px monospace"; ctx.textAlign="right"; ctx.fillText(plate,696,145);
  ctx.font="700 22px monospace"; ctx.textAlign="left"; ctx.fillText(typeDef.code+" · ISO TANK",24,167);
  const labelTex=new THREE.CanvasTexture(labelCanvas);
  const label=new THREE.Mesh(
    new THREE.PlaneGeometry(Math.min(length*.64,5.5),1.40),
    new THREE.MeshBasicMaterial({map:labelTex,transparent:false})
  );
  label.position.set(0,height*.52,width/2+.012);
  group.add(label);

  addCornerCastings(group, length, width, height, 0);
  return group;
}

export function buildContainerGroup(typeDef, carrier, plate, client){
  if(typeDef.category === "isotank") return buildIsoTank(typeDef, carrier, plate, client);
  if(typeDef.category === "flatrack") return buildFlatRack(typeDef, carrier, plate, client);
  return buildDryLikeContainer(typeDef, carrier, plate, {
    reefer:typeDef.category==="reefer",
    openTop:typeDef.category==="opentop"
  }, client);
}
export function disposeGroup(group){
  group.traverse(obj => {
    if(obj.geometry && obj.geometry !== cornerGeo) obj.geometry.dispose();
    if(obj.material){
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach(m => { if(m.map) m.map.dispose(); if(m !== cornerMat) m.dispose(); });
    }
  });
}
