// Copia o código do Three.js para .three/ sem os comentários dos shaders, que levariam dezenas de endereços da web para dentro do pacote.
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const out = join(root, ".three");
rmSync(out, { recursive: true, force: true });
cpSync(join(root, "node_modules/three/src"), out, { recursive: true });
writeFileSync(join(out, "package.json"), JSON.stringify({ type: "module", sideEffects: false }));

for (const f of readdirSync(out, { recursive: true }).filter(f => f.endsWith(".glsl.js"))) {
  const file = join(out, f);
  writeFileSync(file, readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, ""));
}
