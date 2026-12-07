import { universityInformation } from "./data.js";

const TOPIC_ALIASES = {
  exam: "examination",
  exams: "examination",
  examinations: "examination",
  fee: "fees",
  assignment: "assignments",
  scholarships: "scholarship",
};

export function lookupUniversityInformation(rawTopic) {
  if (typeof rawTopic !== "string" || !rawTopic.trim()) {
    return {
      found: false,
      topic: "",
      message: "Topic must be a non-empty string.",
    };
  }

  const normalized = rawTopic.trim().toLowerCase();
  const canonicalTopic = TOPIC_ALIASES[normalized] || normalized;

  const match = universityInformation.find(
    (item) => item.topic.toLowerCase() === canonicalTopic,
  );

  if (!match) {
    return {
      found: false,
      topic: normalized,
      message: `No university policy record found for topic "${normalized}".`,
    };
  }

  return {
    found: true,
    topic: match.topic,
    information: match.information,
  };
}
