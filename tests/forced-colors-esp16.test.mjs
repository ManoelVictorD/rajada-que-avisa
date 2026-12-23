import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// Gate ESP-16 (2026-12-23): cores forcadas reais no CSS carregado,
// com foco visivel e estado em cores do sistema, nunca so por fundo.
const css = readFileSync(new URL("../web/styles.css", import.meta.url), "utf8");

test("bloco forced-colors com cores do sistema e foco", () => {
  assert.ok(css.includes("@media (forced-colors: active)"));
  const bloco = css.slice(css.indexOf("@media (forced-colors: active)"));
  assert.ok(bloco.length > 400);
  for (const trecho of ["outline: 3px solid Highlight", ":focus-visible",
    "CanvasText", "ButtonText", "LinkText", "GrayText",
    "forced-color-adjust: auto"]) {
    assert.ok(bloco.includes(trecho), trecho);
  }
  assert.ok(!css.includes("forced-color-adjust: none"));
});
