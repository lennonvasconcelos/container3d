import { registerHooks } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";
// O webpack resolve "./config" sem extensão; o Node precisa do ".ts".
registerHooks({ resolve: (s, c, next) => next(s === "./config" ? "./config.ts" : s, c) });
const { buildYard, freeTimeStatus, parseEntryDate, parseNumberFlexible } = await import("../src/data.ts");

const row = (o = {}) => ({ index: 0, container: "MSKU1943370", ort: "PT2", platz: "E-01-1", artikel: "CONT_JUMB_40", bereich: "CT", ...o });

test("linha válida vira contêiner no box certo", () => {
  const r = buildYard([row({ index: 7, transportadora: "GLOBALL", tara: "3.650,5", freetime: 10, entrada: "01/07/2026 21:39:03" })], true);
  const c = r.yard.PT2["E|1"][0];
  assert.deepEqual([c.rowIndex, c.typeCode, c.carrierCode, c.client, c.tara, c.freeTimeDays, c.entryDate],
    [7, "40HC", "MAERSK", "GLOBALL", 3650.5, 10, "01/07/2026 21:39:03"]);
  assert.deepEqual([r.counts, r.drawn, r.warnings], [{ PT2: 1 }, 1, []]);
});
test("área diferente de CT é ignorada só quando o campo está no visual", () => {
  assert.equal(buildYard([row({ bereich: "XX" })], true).drawn, 0);
  assert.equal(buildYard([row({ bereich: undefined })], false).drawn, 1);
});
test("placa repetida é desenhada uma vez e a pilha fica em ordem de altura", () => {
  const r = buildYard([row({ platz: "E-01-2" }), row(), row({ container: "MSCU1", platz: "E-01-1" })], true);
  assert.deepEqual(r.yard.PT2["E|1"].map(c => c.altura), [1, 2]);
});
test("problemas nos dados viram avisos", () => {
  const r = buildYard([row({ ort: "PT9" }), row({ platz: "E01" }), row({ platz: "Z-01-1" }), row({ platz: "E-09-1" }), row({ artikel: "???" })], true);
  assert.equal(r.drawn, 0);
  assert.equal(r.warnings.length, 5);
});
test("data aceita Date, texto brasileiro e avisa sobre hierarquia", () => {
  const d = new Date(2026, 4, 29, 7, 14);
  assert.equal(parseEntryDate(d), d);
  assert.equal(parseEntryDate("29/05/2026 07:14:00")!.getTime(), d.getTime());
  assert.equal(parseEntryDate(2026), null);
  assert.match(buildYard([row({ entrada: 2026 })], true).warnings[0], /Hierarquia de datas/);
});
test("números e free time", () => {
  assert.deepEqual([parseNumberFlexible("2250"), parseNumberFlexible("1.234,5"), parseNumberFlexible(""), parseNumberFlexible(null), parseNumberFlexible("abc")], [2250, 1234.5, null, null, null]);
  const now = new Date(2026, 5, 10).getTime(), d = new Date(2026, 5, 1);
  assert.equal(freeTimeStatus(d, 10, now).state, "ok");
  assert.equal(freeTimeStatus(d, 9, now).state, "warning");
  assert.equal(freeTimeStatus(d, 5, now).state, "expired");
  assert.equal(freeTimeStatus(d, null, now).state, "neutral");
});
