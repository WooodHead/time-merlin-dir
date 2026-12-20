import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { estimateTimeCost, itemBySlug, items, pricedItems } from "../src/lib/catalog";

test("catalog holds 130+ unique tools with local logos and previews", () => {
  assert.ok(items.length >= 130, `expected >= 130 items, got ${items.length}`);
  assert.ok(pricedItems.length >= 30, `expected >= 30 priced items, got ${pricedItems.length}`);
  const slugs = new Set<string>();
  for (const it of items) {
    assert.ok(!slugs.has(it.slug), `duplicate slug: ${it.slug}`);
    slugs.add(it.slug);
    assert.ok(fs.existsSync(path.join(process.cwd(), "public", it.logo)), `missing logo: ${it.logo}`);
    assert.ok(fs.existsSync(path.join(process.cwd(), "public", it.preview)), `missing preview: ${it.preview}`);
  }
});

test("Everhour enforces 5-seat minimum and bills paid viewers", () => {
  const ev = itemBySlug.get("everhour")!;
  const est3 = estimateTimeCost(ev, 3, 0, "annual");
  assert.equal(est3.monthlyUsd, 42.5);
  assert.equal(est3.billedSeats, 5);
  const est10v4 = estimateTimeCost(ev, 10, 4, "annual");
  assert.equal(est10v4.monthlyUsd, 119);
});

test("TrackingTime and ActiveCollab include free client viewers", () => {
  const tt = itemBySlug.get("trackingtime")!;
  assert.equal(estimateTimeCost(tt, 10, 0, "annual").monthlyUsd, 45);
  assert.equal(estimateTimeCost(tt, 10, 12, "annual").monthlyUsd, 45);
  const ac = itemBySlug.get("activecollab")!;
  assert.equal(estimateTimeCost(ac, 3, 10, "annual").monthlyUsd, 12.5);
});

test("ProofHub flat cap and Kimai OSS return expected amounts", () => {
  const ph = itemBySlug.get("proofhub")!;
  assert.equal(estimateTimeCost(ph, 50, 20, "annual").monthlyUsd, 89);
  const km = itemBySlug.get("kimai")!;
  assert.equal(estimateTimeCost(km, 50, 20, "annual").monthlyUsd, 0);
});
