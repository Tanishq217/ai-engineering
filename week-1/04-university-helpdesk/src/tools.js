import { tool } from "langchain";
import { z } from "zod";
import { lookupUniversityInformation } from "./lookup.js";

export const universityInfoTool = tool(
  async ({ topic }) => {
    console.log("[tool:get_university_information]", { topic });
    const result = lookupUniversityInformation(topic);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Retrieve official university policy details for a given topic. Available topics: attendance, examination, fees, library, assignments, scholarship.",
    schema: z.object({
      topic: z
        .string()
        .trim()
        .min(1)
        .describe(
          "The policy topic to look up (for example: attendance, examination, fees, library, assignments, or scholarship)",
        ),
    }),
  },
);
