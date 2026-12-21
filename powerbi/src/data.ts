/* Linhas do relatório -> contêineres por pátio e box. Mesmas regras da importação de CSV da versão web. */
import { CONTAINER_TYPES, PATIOS, PREFIX_TO_CARRIER } from "./config";

export type Cell = string | number | boolean | Date | null | undefined;

export interface Row {
  index: number;
  container?: Cell; ort?: Cell; platz?: Cell; artikel?: Cell; bereich?: Cell;
  transportadora?: Cell; entrada?: Cell; tara?: Cell; freetime?: Cell; peso?: Cell;
}

export interface Container {
  rowIndex: number;
  plate: string; typeCode: string; carrierCode: string; client: string; artikel: string;
  weight: number | null; tara: number | null; freeTimeDays: number | null;
  entryDate: string; entryDateObj: Date | null;
  altura: number;
}

export type Yard = Record<string, Record<string, Container[]>>;

export interface YardResult { yard: Yard; counts: Record<string, number>; drawn: number; warnings: string[] }

function text(v: Cell): string {
  return v === null || v === undefined ? "" : String(v).trim();
}

export function matchTypeFromArtikel(raw: string): string | null {
  const s = raw.trim().toUpperCase();
  const has = (...parts: string[]) => parts.some(p => s.includes(p));
  const pick = (suffix: string, sizes: string[]) => {
    const size = sizes.find(x => s.includes(x));
    return size && CONTAINER_TYPES[size + suffix] ? size + suffix : null;
  };
  let code: string | null = null;
  if (has("ISOT")) code = pick("TK", ["20", "40"]);
  if (!code && has("REFR")) code = pick("RF", ["20", "40"]);
  if (!code && has("OPTP", "OPEN")) code = pick("OT", ["20", "40"]);
  if (!code && has("FLAT")) code = pick("FR", ["20", "40"]);
  if (!code && has("JUMB", "HIGH", "_HC")) code = pick("HC", ["20", "40", "45"]);
  if (!code && has("NORM", "DRY")) code = pick("DC", ["20", "40"]);
  if (code) return code;
  // Só pela metragem, quando o código ainda não está catalogado.
  if (has("45")) return "45HC";
  if (has("20")) return "20DC";
  if (has("40")) return "40DC";
  return has("CONT") ? "40DC" : null;
}

export function parseNumberFlexible(raw: Cell): number | null {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  let s = text(raw);
  if (!s) return null;
  if (s.includes(",") && s.includes(".")) s = s.replace(/\./g, "").replace(",", ".");
  else if (s.includes(",")) s = s.replace(",", ".");
  s = s.replace(/[^\d.-]/g, "");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function parseEntryDate(raw: Cell): Date | null {
  if (raw instanceof Date) return Number.isNaN(raw.getTime()) ? null : raw;
  const s = text(raw);
  if (!s) return null;
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  // Um número solto (ano ou dia) vem da hierarquia de datas e não é uma data completa.
  if (/^\d+$/.test(s)) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export function freeTimeStatus(entry: Date | null, freeTimeDays: number | null, now = Date.now()) {
  const patioDays = entry ? Math.max(0, Math.floor((now - entry.getTime()) / 86400000)) : null;
  if (patioDays === null || freeTimeDays === null) return { patioDays, label: "Não informado", state: "neutral" };
  const remaining = Math.trunc(freeTimeDays) - patioDays;
  if (remaining > 0) return { patioDays, label: `${remaining} dia(s) restante(s)`, state: "ok" };
  if (remaining === 0) return { patioDays, label: "Último dia de free time", state: "warning" };
  return { patioDays, label: `${Math.abs(remaining)} dia(s) excedido(s)`, state: "expired" };
}

export function parseWmsAddress(raw: string) {
  const parts = raw.trim().toUpperCase().split("-").filter(Boolean);
  if (parts.length < 3) return null;
  const box = parseInt(parts[1], 10), altura = parseInt(parts[2], 10);
  if (isNaN(box) || isNaN(altura)) return null;
  return { rua: parts[0], box, altura: Math.max(1, altura) };
}

/** `hasArea` diz se o campo Área (BEREICH) está no visual; sem ele, todas as linhas valem. */
export function buildYard(rows: Row[], hasArea: boolean): YardResult {
  const yard: Yard = {}, counts: Record<string, number> = {}, warnings: string[] = [];
  Object.keys(PATIOS).forEach(p => { yard[p] = {}; });
  const seen = new Set<string>();
  let drawn = 0, badDates = 0;

  rows.forEach(r => {
    const plate = text(r.container).toUpperCase();
    const patio = text(r.ort).toUpperCase();
    const platz = text(r.platz).toUpperCase();
    if (!plate || !patio.startsWith("PT")) return;
    if (hasArea && text(r.bereich).toUpperCase() !== "CT") return;

    const cfg = PATIOS[patio];
    if (!cfg) { warnings.push(`${plate}: pátio "${patio}" não configurado.`); return; }
    const addr = parseWmsAddress(platz);
    if (!addr) { warnings.push(`${plate}: endereço "${platz}" não pôde ser interpretado.`); return; }
    const zone = cfg.zones.find(z => z.ruas.includes(addr.rua));
    if (!zone || addr.box < 1 || addr.box > zone.boxes) {
      warnings.push(`${plate}: endereço ${patio}-${platz} está fora da grade e não foi desenhado.`);
      return;
    }
    const artikel = text(r.artikel).toUpperCase();
    const typeCode = matchTypeFromArtikel(artikel);
    if (!typeCode) { warnings.push(`${plate}: ID_ARTIKEL "${artikel}" não reconhecido.`); return; }
    if (seen.has(plate)) return;
    seen.add(plate);

    const entryDateObj = parseEntryDate(r.entrada);
    if (!entryDateObj && text(r.entrada)) badDates++;
    const key = `${addr.rua}|${addr.box}`;
    (yard[patio][key] = yard[patio][key] || []).push({
      rowIndex: r.index,
      plate, typeCode, artikel,
      carrierCode: PREFIX_TO_CARRIER[plate.substring(0, 4)] || "OTHER",
      client: text(r.transportadora) || "Não informada",
      weight: parseNumberFlexible(r.peso),
      tara: parseNumberFlexible(r.tara),
      freeTimeDays: parseNumberFlexible(r.freetime),
      entryDate: entryDateObj ? formatDate(entryDateObj) : text(r.entrada) || "—",
      entryDateObj,
      altura: addr.altura
    });
    counts[patio] = (counts[patio] || 0) + 1;
    drawn++;
  });

  Object.values(yard).forEach(p => Object.values(p).forEach(stack => stack.sort((a, b) => a.altura - b.altura)));
  if (badDates) {
    warnings.unshift(`${badDates} data(s) de entrada não reconhecida(s). Se o campo virou "Hierarquia de datas", troque pela coluna simples no menu do campo.`);
  }
  return { yard, counts, drawn, warnings };
}
