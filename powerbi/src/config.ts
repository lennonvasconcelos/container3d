/* Cadastro copiado do index.html da versão web: ao mudar pátios, armadores ou tipos lá, repita aqui. */
export interface ContainerType { label: string; length: number; width: number; height: number; category: string; sizeClass: string; weightMax: number; code?: string }
export interface Carrier { name: string; color: string; text: string; prefixes: string[]; code?: string }
export interface Zone { ruas: string[]; boxes: number; x: number; z: number; axes: string; containerRotation: number }
export interface Patio { area: string; maxTiers: number; layout: string; zones: Zone[] }

export const CONTAINER_TYPES: Record<string, ContainerType> = {
  "20DC": {label:"20' Dry Standard", length:6.06, width:2.44, height:2.59, category:"dry",      sizeClass:"20", weightMax:24000},
  "20HC": {label:"20' High Cube",    length:6.06, width:2.44, height:2.90, category:"dry",      sizeClass:"20", weightMax:24000},
  "40DC": {label:"40' Dry Standard", length:12.19,width:2.44, height:2.59, category:"dry",      sizeClass:"40", weightMax:30480},
  "40HC": {label:"40' High Cube",    length:12.19,width:2.44, height:2.90, category:"dry",      sizeClass:"40", weightMax:30480},
  "45HC": {label:"45' High Cube",    length:13.72,width:2.44, height:2.90, category:"dry",      sizeClass:"45", weightMax:32500},

  "20RF": {label:"20' Reefer",       length:6.06, width:2.44, height:2.59, category:"reefer",   sizeClass:"20", weightMax:27000},
  "40RF": {label:"40' Reefer",       length:12.19,width:2.44, height:2.59, category:"reefer",   sizeClass:"40", weightMax:29000},

  "20OT": {label:"20' Open Top",     length:6.06, width:2.44, height:2.59, category:"opentop",  sizeClass:"20", weightMax:24000},
  "40OT": {label:"40' Open Top",     length:12.19,width:2.44, height:2.59, category:"opentop",  sizeClass:"40", weightMax:30480},

  "20FR": {label:"20' Flat Rack",    length:6.06, width:2.44, height:2.30, category:"flatrack", sizeClass:"20", weightMax:34000},
  "40FR": {label:"40' Flat Rack",    length:12.19,width:2.44, height:2.30, category:"flatrack", sizeClass:"40", weightMax:45000},

  "20TK": {label:"20' ISO Tank",     length:6.06, width:2.44, height:2.59, category:"isotank",  sizeClass:"20", weightMax:36000},
  "40TK": {label:"40' ISO Tank",     length:12.19,width:2.44, height:2.59, category:"isotank",  sizeClass:"40", weightMax:36000}
};
Object.keys(CONTAINER_TYPES).forEach(k => CONTAINER_TYPES[k].code = k);


export const CARRIERS: Record<string, Carrier> = {
  MAERSK: {
    name:"MAERSK",
    color:"#42b0d5", text:"#ffffff",
    prefixes:[
      "MSKU","MRKU","MRSU","MVIU","MSVU","MSWU","MSAU","MSFU","MALU","MCAU","MCHU","MCIU",
      "MCPU","MCRU","MGBU","MHHU","MIEU","MMAU","MPWU","MRLU","MWCU","MWMU","NDLU","KNLU",
      "KHJU","KHLU","LOTU","HASU","HDLU","GBEU","GBLU","GRIU","ENAU","FAAU","FRLU","BSLU",
      "CSSU","DNLU","CADU","CMBU","APMU","SEAU","PONU","POCU","OCLU","NZSU","TORU"
    ]
  },
  MSC: {
    name:"MSC",
    color:"#f6c900", text:"#111111",
    prefixes:["MSCU","MEDU","MSMU","MSNU","INKU"]
  },
  CMACGM: {
    name:"CMA CGM",
    color:"#eef0ee", text:"#c8102e",
    prefixes:["CMAU","CGMU","CGHU","CGTU","CMDU","CMNU","ECMU","MMCU","DVRU","APHU","APZU"]
  },
  HAPAG: {
    name:"HAPAG-LLOYD",
    color:"#f58220", text:"#082f49",
    prefixes:[
      "HLXU","HLBU","HLCU","HAMU","FANU","FMGU","ITAU","IVLU","LYKU","LYTU","NDSU","NIDU",
      "CASU","CLGU","CMUU","CPSU","CSQU","DALU","DAYU","AZLU"
    ]
  },
  COSCO: {
    name:"COSCO",
    color:"#1f4fa3", text:"#ffffff",
    prefixes:["CSNU","COSU","CBHU","CCLU"]
  },
  ONE: {
    name:"ONE",
    color:"#c6017e", text:"#ffffff",
    prefixes:["ONEU","FDCU","KKFU","KKTU","MOAU","MOEU","MOFU","MOGU","MOLU","MORU","MOTU"]
  },
  EVERGREEN: {
    name:"EVERGREEN",
    color:"#1f7a4d", text:"#ffffff",
    prefixes:["EGHU","EGSU","EISU","EITU","EMCU","HMCU","MAGU"]
  },
  HMM: {
    name:"HMM",
    color:"#005596", text:"#ffffff",
    prefixes:["HMMU","HDMU","KOCU"]
  },
  PIL: {
    name:"PIL",
    color:"#df1b23", text:"#ffffff",
    prefixes:["HPCU"]
  },
  WANHAI: {
    name:"WAN HAI",
    color:"#d71920", text:"#ffffff",
    prefixes:["HJLU","WHLU"]
  },
  YANGMING: {
    name:"YANG MING",
    color:"#d71920", text:"#ffffff",
    prefixes:["YMLU"]
  },
  ZIM: {
    name:"ZIM",
    color:"#1b5aa6", text:"#ffffff",
    prefixes:["ZIMU","JXLU","JZPU"]
  },
  OOCL: {
    name:"OOCL",
    color:"#d71920", text:"#ffffff",
    prefixes:["OOLU","OOCU"]
  },
  SITC: {
    name:"SITC",
    color:"#0b5aa5", text:"#ffffff",
    prefixes:["SITU"]
  },
  ARKAS: {
    name:"ARKAS",
    color:"#1e4b88", text:"#ffffff",
    prefixes:["ARKU"]
  },
  CAI: {
    name:"CAI",
    color:"#006aa6", text:"#ffffff",
    prefixes:["CAAU","CAIU","CARU","CAXU","CAZU","CESU"]
  },
  TRITON: {
    name:"TRITON",
    color:"#175d8d", text:"#ffffff",
    prefixes:["TCLU","TLLU","TRLU","TRHU","TRIU","TRDU","TRVU","TTNU","TOLU","TPHU"]
  },
  TEXTAINER: {
    name:"TEXTAINER",
    color:"#1d4778", text:"#ffffff",
    prefixes:["TEXU","AMFU","AMZU","CEOU","CHIU"]
  },
  SEACO: {
    name:"SEACO",
    color:"#24556b", text:"#ffffff",
    prefixes:["CLOU"]
  },
  FLORENS: {
    name:"FLORENS",
    color:"#236b4e", text:"#ffffff",
    prefixes:["FSCU"]
  },
  SAFE_TRANSPORT: {
    name:"SAFE TRANSPORT",
    color:"#2f6d8f", text:"#ffffff",
    prefixes:["SIMU"]
  },
  OTHER: {
    name:"NÃO IDENTIFICADO",
    color:"#6b7280", text:"#ffffff",
    prefixes:[]
  }
};

Object.keys(CARRIERS).forEach(k => CARRIERS[k].code = k);
export const carrierCodes = Object.keys(CARRIERS);
export const PREFIX_TO_CARRIER: Record<string, string> = {};
Object.keys(CARRIERS).forEach(code => {
  (CARRIERS[code].prefixes || []).forEach(prefix => {
    PREFIX_TO_CARRIER[prefix] = code;
  });
});

export const STATUS_COLOR = { empty:0xf5a623, occupied:0x35d0c0 };

/* =========================================================
   CONFIG DOS 3 PÁTIOS — DIMENSÕES REAIS (extraídas do cadastro
   de endereços do WMS: LAGER=MAD, ORT=pátio, BEREICH=CT, PLATZ=rua-box-altura).
   Cada rua pode ter uma quantidade diferente de boxes (grade não é
   um retângulo uniforme, especialmente no PT3).
   Endereço final: PATIO-AREA-RUA-BOX (ex: PT1-CT-A-01), altura à parte.
   ========================================================= */
export const PATIOS: Record<string, Patio> = {
  PT1:{
    area:"CT", maxTiers:4, layout:"custom",
    zones:[
      // Solicitação anterior: letras e números transpostos.
      // Letras A-D avançam em X; números 01-04 avançam em Z.
      // Containers acompanham o eixo X.
      {ruas:["A","B","C","D"], boxes:4, x:-22, z:-8,
       axes:"transposed", containerRotation:0}
    ]
  },

  PT2:{
    area:"CT", maxTiers:4, layout:"custom",
    zones:[
      // Conforme a imagem: A-L descem no pátio e 01-04 ficam lado a lado.
      // O CONTÊINER fica no sentido longitudinal da rua (90 graus / eixo Z).
      {ruas:["A","B","C","D","E","F","G","H","I","J","K","L"], boxes:4, x:-5, z:-76,
       axes:"standard", containerRotation:90}
    ]
  },

  PT3:{
    area:"CT", maxTiers:3, layout:"custom",
    zones:[
      // Laterais e centro: letras avançam no sentido vertical,
      // números lado a lado, containers no eixo Z.
      {ruas:["A","B","C","D","E","F"], boxes:3, x:-52, z:-38,
       axes:"standard", containerRotation:90},

      {ruas:["U","V","W","X","Y"], boxes:8, x:-18, z:-31,
       axes:"standard", containerRotation:90},

      {ruas:["M","N","O","P","Q","R","S","T"], boxes:3, x:42, z:-51,
       axes:"standard", containerRotation:90},

      // Blocos inferiores: letras lado a lado e números avançam para dentro,
      // containers no eixo X.
      {ruas:["G","H","I"], boxes:3, x:-39, z:78,
       axes:"transposed", containerRotation:0},

      {ruas:["J","K","L"], boxes:3, x:9, z:78,
       axes:"transposed", containerRotation:0}
    ]
  }
};

export const BAY_LENGTH = 14.2;
export const BAY_WIDTH = 2.9;
