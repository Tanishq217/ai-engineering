import test from "node:test";
import assert from "node:assert/strict";
import { initialExpenses } from "../src/data.js";
import {
  addExpenseRecord,
  getBudgetStatus,
  getCategoryExpenses,
  getExpenseBreakdown,
  getTotalExpenses,
} from "../src/expenseService.js";
import { createExpenseTools } from "../src/tools.js";
import { validateExpenseRequest } from "../src/agent.js";

test("computes deterministic totals, category breakdown, and budget status", () => {
  const total = getTotalExpenses(initialExpenses);
  assert.equal(total.totalSpent, 13500);

  const food = getCategoryExpenses("Food", initialExpenses);
  assert.equal(food.found, true);
  assert.equal(food.totalSpent, 2200);

  const rent = getCategoryExpenses("rent", initialExpenses);
  assert.equal(rent.found, false);
  assert.equal(rent.totalSpent, 0);

  const breakdown = getExpenseBreakdown(initialExpenses);
  assert.equal(breakdown.highestCategory.category, "shopping");
  assert.equal(breakdown.highestCategory.amount, 5500);
  assert.deepEqual(breakdown.breakdown, {
    shopping: 5500,
    food: 2200,
    entertainment: 2200,
    travel: 1800,
    utilities: 1800,
  });

  const budget = getBudgetStatus(8000, initialExpenses, 20000);
  assert.equal(budget.remainingBudget, 6500);
  assert.equal(budget.withinBudget, false);
  assert.equal(budget.exceedsBudgetBy, 1500);
});

test("enforces explicit authorization before mutating expenses", () => {
  const copy = initialExpenses.map((e) => ({ ...e }));
  const blocked = addExpenseRecord(
    { category: "food", amount: 500 },
    { allowWrite: false, records: copy },
  );
  assert.equal(blocked.added, false);
  assert.equal(blocked.authorizationRequired, true);
  assert.equal(copy.length, initialExpenses.length);

  const allowed = addExpenseRecord(
    { category: "Food", amount: 500 },
    { allowWrite: true, records: copy },
  );
  assert.equal(allowed.added, true);
  assert.equal(copy.length, initialExpenses.length + 1);
});

test("validates tool schemas and HTTP request payload", async () => {
  const tools = createExpenseTools({ allowWrite: false });
  const categoryTool = tools.find((t) => t.name === "get_category_expenses");
  const parsed = JSON.parse(await categoryTool.invoke({ category: "travel" }));
  assert.equal(parsed.totalSpent, 1800);

  const budgetTool = tools.find((t) => t.name === "get_budget_status");
  await assert.rejects(() => budgetTool.invoke({ proposedAmount: -100 }));

  assert.equal(validateExpenseRequest({ prompt: "" }).valid, false);
  assert.equal(
    validateExpenseRequest({ prompt: "Total?", authorizeExpenseWrite: "yes" }).valid,
    false,
  );
});
