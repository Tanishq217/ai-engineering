import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCareerPrompt,
  extractFinalText,
  validateCareerRequest,
} from "../src/agent.js";

test("allows empty currentSkills array and optional weeksAvailable", () => {
  const res = validateCareerRequest({
    targetRole: "AI Engineer",
    currentSkills: [],
    experienceLevel: "Beginner",
    location: "India",
    weeksAvailable: 6,
  });
  assert.equal(res.valid, true);
  assert.equal(res.data.weeksAvailable, 6);
});

test("rejects non-array skills, blank skill strings, and invalid weeksAvailable", () => {
  assert.equal(
    validateCareerRequest({
      targetRole: "Backend Developer",
      currentSkills: "Node.js",
      experienceLevel: "Fresher",
      location: "India",
    }).valid,
    false,
  );

  assert.equal(
    validateCareerRequest({
      targetRole: "Backend Developer",
      currentSkills: ["Node.js", ""],
      experienceLevel: "Fresher",
      location: "India",
    }).valid,
    false,
  );

  assert.equal(
    validateCareerRequest({
      targetRole: "Backend Developer",
      currentSkills: ["Node.js"],
      experienceLevel: "Fresher",
      location: "India",
      weeksAvailable: 0,
    }).valid,
    false,
  );
});

test("builds beginner-friendly prompt when currentSkills is empty", () => {
  const prompt = buildCareerPrompt({
    targetRole: "AI Engineer",
    currentSkills: [],
    experienceLevel: "Fresher",
    location: "India",
  });
  assert.match(prompt, /None \(beginner\)/);
  assert.match(prompt, /4 weeks/);
});

test("extracts text from last message cleanly", () => {
  assert.equal(
    extractFinalText([{ content: "tool" }, { content: "Roadmap ready" }]),
    "Roadmap ready",
  );
});
