import test from "node:test";
import assert from "node:assert/strict";
import { lookupUniversityInformation } from "../src/lookup.js";
import { universityInfoTool } from "../src/tools.js";
import { validateHelpdeskRequest } from "../src/agent.js";

test("looks up valid topics with normalization and aliases", () => {
  const attendance = lookupUniversityInformation("  ATTENDANCE ");
  assert.equal(attendance.found, true);
  assert.match(attendance.information, /75%/);

  const exams = lookupUniversityInformation("exams");
  assert.equal(exams.found, true);
  assert.equal(exams.topic, "examination");
  assert.match(exams.information, /December 15/);
});

test("returns not found for unknown topics", () => {
  const res = lookupUniversityInformation("wifi");
  assert.equal(res.found, false);
  assert.match(res.message, /No university policy/);
});

test("tool validates input schema and returns serialized lookup", async () => {
  const raw = await universityInfoTool.invoke({ topic: "library" });
  const parsed = JSON.parse(raw);
  assert.equal(parsed.found, true);
  assert.match(parsed.information, /8 AM to 10 PM/);

  await assert.rejects(() => universityInfoTool.invoke({ topic: 123 }));
});

test("validates HTTP prompt input", () => {
  assert.equal(validateHelpdeskRequest({ prompt: "   " }).valid, false);
  assert.equal(validateHelpdeskRequest({ prompt: "When are exams?" }).valid, true);
});
