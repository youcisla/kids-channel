#!/usr/bin/env node
// Build one character reference sheet per Season 1 style using the SAME cast rig.
// Fails the build if the static trait manifest or any rendered sheet misses a required trait.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { assertCastTraits, CAST_TRAITS, TRAIT_HEX } from "../lib/cast.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "design", "style_sheets");
const PYTHON = process.env.CAST_PYTHON || "C:/Users/Y.CHEHBOUB/AppData/Local/Python/pythoncore-3.14-64/python.exe";
fs.mkdirSync(OUT, { recursive: true });

const styles = [
  { key: "A", code: "satire-punch-explainer" },
  { key: "B", code: "casually-minimal-doodle" },
  { key: "C", code: "desktop-stickman-studio" },
  { key: "D", code: "stick-qa-history" },
];

function hexToRgb(hex) {
  const s = hex.replace("#", "");
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}

try { assertCastTraits(); } catch (e) { console.error("CAST TRAIT GATE FAILED (static):", e.message); process.exit(1); }
const traitPayload = CAST_TRAITS.map(tr => ({ id: tr.id, who: tr.who, trait: tr.trait, minPx: tr.minPx, rgb: hexToRgb(TRAIT_HEX[tr.colorKey]) }));

let failed = false;
for (const s of styles) {
  const rel = `design/style_sheets.html?style=${s.key}`;
  const out = path.join(OUT, `${s.code}.jpg`);
  const shot = spawnSync(process.execPath, [path.join(__dirname, "shot.mjs"), rel, "--out", out, "--w", "1920", "--h", "1080"], { cwd: ROOT, encoding: "utf-8" });
  if (shot.status !== 0) { console.error(`Sheet ${s.key} render failed:`, shot.stderr || shot.stdout); failed = true; continue; }
  const gate = spawnSync(PYTHON, [path.join(__dirname, "check_cast_traits.py"), out, JSON.stringify(traitPayload)], { cwd: ROOT, encoding: "utf-8" });
  let rep; try { rep = JSON.parse(gate.stdout.trim()); } catch { console.error(`Sheet ${s.key} gate unreadable:`, gate.stderr || gate.stdout); failed = true; continue; }
  if (!rep.ok || gate.status !== 0) { console.error(`CAST TRAIT GATE FAILED (${s.code}):`, rep.missing.join("; ")); failed = true; }
  else console.log(`CAST SHEET OK  ${s.code}  ${rep.results.length} traits verified -> ${path.relative(ROOT, out)}`);
}
if (failed) process.exit(1);
console.log("All four style sheets passed the cast trait gate.");
