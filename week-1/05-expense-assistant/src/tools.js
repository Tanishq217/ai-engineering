import { tool } from "langchain";
import { z } from "zod";
import {
  addExpenseRecord,
  getBudgetStatus,
  getCategoryExpenses,
  getExpenseBreakdown,
  getTotalExpenses,
} from "./expenseService.js";

const positiveNumberSchema = () =>
  z
    .number()
    .refine((value) => Number.isFinite(value) && value > 0, {
      message: "Must be a positive finite number",
    });

export function createExpenseTools({ allowWrite = false } = {}) {
  const totalExpensesTool = tool(
    async () => {
      console.log("[tool:get_total_expenses]", {});
      return JSON.stringify(getTotalExpenses());
    },
    {
      name: "get_total_expenses",
      description:
        "Calculate the total expenditure in INR and transaction count across all recorded expenses.",
      schema: z.object({}),
    },
  );

  const categoryExpensesTool = tool(
    async ({ category }) => {
      console.log("[tool:get_category_expenses]", { category });
      return JSON.stringify(getCategoryExpenses(category));
    },
    {
      name: "get_category_expenses",
      description:
        "Get total spending in INR for a specific expense category (such as food, travel, shopping, entertainment, or utilities).",
      schema: z.object({
        category: z
          .string()
          .trim()
          .min(1)
          .describe("Expense category name to query"),
      }),
    },
  );

  const expenseBreakdownTool = tool(
    async () => {
      console.log("[tool:get_expense_breakdown]", {});
      return JSON.stringify(getExpenseBreakdown());
    },
    {
      name: "get_expense_breakdown",
      description:
        "Return spending grouped and sorted by category in INR along with the highest spending category.",
      schema: z.object({}),
    },
  );

  const budgetStatusTool = tool(
    async ({ proposedAmount }) => {
      console.log("[tool:get_budget_status]", {
        proposedAmount: proposedAmount ?? null,
      });
      return JSON.stringify(getBudgetStatus(proposedAmount));
    },
    {
      name: "get_budget_status",
      description:
        "Return the monthly budget, total spent, and remaining balance in INR. Optionally accepts proposedAmount to check if a planned purchase fits the remaining budget.",
      schema: z.object({
        proposedAmount: positiveNumberSchema()
          .optional()
          .describe("Optional proposed expense amount in INR to test against remaining budget"),
      }),
    },
  );

  const addExpenseTool = tool(
    async ({ category, amount }) => {
      console.log("[tool:add_expense]", { category, amount, allowWrite });
      return JSON.stringify(
        addExpenseRecord({ category, amount }, { allowWrite }),
      );
    },
    {
      name: "add_expense",
      description:
        "Add a new expense record to in-memory storage when the user explicitly requests adding an expense and application authorization is granted.",
      schema: z.object({
        category: z
          .string()
          .trim()
          .min(1)
          .describe("Expense category name"),
        amount: positiveNumberSchema().describe("Positive expense amount in INR"),
      }),
    },
  );

  return [
    totalExpensesTool,
    categoryExpensesTool,
    expenseBreakdownTool,
    budgetStatusTool,
    addExpenseTool,
  ];
}
