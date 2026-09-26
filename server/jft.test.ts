import assert from "node:assert/strict";
import test from "node:test";
import { parseJFT } from "./jft";

test("extracts a JFT reading from the current page format", () => {
  const html = `
    <table>
      <tr><td align="left"><h2>September 26, 2026</h2></td></tr>
      <tr><td align="center"><h2 class="heading1">Seeing ourselves in others</h2></td></tr>
      <tr><td align="center">Page 280<br><br></td></tr>
      <tr><td align="left">"<i><i>A short quote &amp; reflection.</i></i>"<br><br></td></tr>
      <tr><td align="center">Basic Text, p. 38<br><br></td></tr>
      <tr><td align="left">This is the first paragraph, with <i>italic emphasis</i> inside.<br><br>This is the second paragraph.<br><br></td></tr>
      <tr><td align="left"><b>Just for Today: </b>I will reflect today.<br><br></td></tr>
    </table>
    <!-- <div class="quote_body">This must not appear in the reading.</div> -->
  `;

  assert.deepEqual(parseJFT(html), {
    date: "September 26, 2026",
    title: "Seeing ourselves in others",
    page: "280",
    quote: "A short quote & reflection.",
    source: "Basic Text, p. 38",
    reading: "This is the first paragraph, with italic emphasis inside.\n\nThis is the second paragraph.",
    justForToday: "I will reflect today.",
  });
});

test("accepts the older heading and short reading format", () => {
  const html = `<h2>July 26, 2026</h2><h1>A title</h1>
    <table><tr><td align="left">"<i>A quote.</i>"</td></tr>
    <tr><td align="center">Basic Text</td></tr>
    <tr><td align="left">Be patient.</td></tr>
    <tr><td align="left"><b>Just for Today: </b>Try again.</td></tr></table>`;
  assert.equal(parseJFT(html)?.reading, "Be patient.");
});

test("rejects missing and incomplete source pages", () => {
  assert.equal(parseJFT(""), null);
  assert.equal(parseJFT("<h2>Today</h2><h1>Title</h1>"), null);
});