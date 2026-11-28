import assert from "node:assert/strict";
import test from "node:test";
import { parseSPAD } from "./spad";

const table = `<table>
  <tr><td align="left"><h2>November 28, 2026</h2></td></tr>
  <tr><td align="center"><h2 class="heading1">A daily title</h2></td></tr>
  <tr><td align="center">Page 343</td></tr>
  <tr><td align="left">"<i>A quote.</i>"</td></tr>
  <tr><td align="center">Living Clean</td></tr>
  <tr><td align="left">A body with <i>emphasis</i>.<br><br>Another paragraph.</td></tr>
  <tr><td align="center">——— &nbsp; ———</td></tr>
  <tr><td align="left">A reflection.</td></tr>
</table>`;

test("extracts only reading fields, excluding website code and hidden duplicates", () => {
  const html = `<style>body { color: red; }</style><script>const websiteCode = true;</script>
    <table><tr><td>A navigation table</td></tr></table>
    ${table}
    <!-- <div>Hidden duplicate reading --&gt;</div> -->`;
  assert.deepEqual(parseSPAD(html), {
    date: "November 28, 2026",
    title: "A daily title",
    quote: "A quote.",
    source: "Living Clean",
    reading: "A body with emphasis.\n\nAnother paragraph.",
    reflection: "A reflection.",
  });
});

test("rejects incomplete or changed pages instead of displaying their source", () => {
  assert.equal(parseSPAD("<script>const code = true;</script>"), null);
  assert.equal(parseSPAD(table.replace("——— &nbsp; ———", "")), null);
  assert.equal(parseSPAD(""), null);
});
