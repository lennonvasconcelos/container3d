// Confere o pacote gerado: sem privilégios, sem código externo e sem rede, armazenamento ou código dinâmico.
import { readdirSync, readFileSync } from "node:fs";

const dir = new URL("../dist/resources/", import.meta.url);
const file = readdirSync(dir).find(f => f.endsWith(".pbiviz.json"));
const { capabilities, content, externalJS } = JSON.parse(readFileSync(new URL(file, dir), "utf8"));
const code = content.js + content.css;

const forbidden = [
  /\bfetch\b/, /XMLHttpRequest/, /WebSocket/, /EventSource/, /sendBeacon/, /RTCPeerConnection/, /importScripts/, /\bimport\(/, /new Worker/,
  /localStorage/, /sessionStorage/, /indexedDB/, /\.cookie\b/,
  /\beval\(/, /\bFunction\(/, /innerHTML/, /outerHTML/, /insertAdjacentHTML/, /document\.write/, /createElement\("(script|iframe)"/,
  /window\.open/, /launchUrl/, /url\(\s*["']?https?:/, /https?:\/\/(?!www\.w3\.org\/)/
];
const problems = forbidden.filter(r => r.test(code)).map(r => `encontrado no pacote: ${r}`);
if (capabilities.privileges?.length !== 0) problems.push("a lista de privilégios não está vazia");
if (externalJS?.length) problems.push("há JavaScript externo");

if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`Pacote conferido: ${file}, ${code.length} caracteres, nenhum item proibido.`);
