import assert from "node:assert/strict";
import test from "node:test";
import { unzipSync, strFromU8 } from "fflate";
import { buildTimeWorkbook } from "../src/lib/workbook";

test("sample and pro workbooks produce valid 5-sheet xlsx archives with formulas", () => {
  const sample = buildTimeWorkbook({ sampleOnly: true, staffCount: 10, viewerCount: 4, billingCycle: "annual" });
  const pro = buildTimeWorkbook({ sampleOnly: false, staffCount: 10, viewerCount: 4, billingCycle: "annual" });

  assert.ok(sample.byteLength > 2000);
  assert.ok(pro.byteLength > sample.byteLength);

  const sz = unzipSync(sample);
  const pz = unzipSync(pro);
  const wbXml = strFromU8(pz["xl/workbook.xml"]);
  assert.match(wbXml, /Inputs/);
  assert.match(wbXml, /Rate Comparison/);
  assert.match(wbXml, /Team &amp; Viewer Matrix/);
  assert.match(wbXml, /Full Directory/);
  assert.match(wbXml, /Timesheet &amp; Invoicing Scorecard/);

  const rateXml = strFromU8(pz["xl/worksheets/sheet2.xml"]);
  const formulaCount = (rateXml.match(/<f>/g) || []).length;
  assert.ok(formulaCount >= 90, `expected >= 90 formulas in sheet2, got ${formulaCount}`);
  assert.ok(Object.keys(sz).includes("xl/worksheets/sheet1.xml"));
});
