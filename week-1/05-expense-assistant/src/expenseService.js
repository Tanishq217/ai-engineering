import { CURRENCY, expenses, monthlyBudget } from "./data.js";

export function getTotalExpenses(records = expenses) {
  const totalSpent = records.reduce((sum, item) => sum + item.amount, 0);
  return {
    currency: CURRENCY,
    totalSpent,
    transactionCount: records.length,
  };
}

export function getCategoryExpenses(rawCategory, records = expenses) {
  if (typeof rawCategory !== "string" || !rawCategory.trim()) {
    return {
      found: false,
      category: "",
      currency: CURRENCY,
      totalSpent: 0,
      transactionCount: 0,
      message: "Category must be a non-empty string.",
    };
  }

  const normalized = rawCategory.trim().toLowerCase();
  const matching = records.filter(
    (item) => item.category.toLowerCase() === normalized,
  );

  if (matching.length === 0) {
    return {
      found: false,
      category: normalized,
      currency: CURRENCY,
      totalSpent: 0,
      transactionCount: 0,
      message: `No recorded expenses found for category "${normalized}".`,
    };
  }

  const totalSpent = matching.reduce((sum, item) => sum + item.amount, 0);
  return {
    found: true,
    category: normalized,
    currency: CURRENCY,
    totalSpent,
    transactionCount: matching.length,
  };
}

export function getExpenseBreakdown(records = expenses) {
  const totalsByCategory = {};

  for (const item of records) {
    const key = item.category.toLowerCase();
    totalsByCategory[key] = (totalsByCategory[key] || 0) + item.amount;
  }

  const sortedEntries = Object.entries(totalsByCategory).sort(
    ([, a], [, b]) => b - a,
  );

  const breakdown = Object.fromEntries(sortedEntries);
  const totalSpent = records.reduce((sum, item) => sum + item.amount, 0);
  const highestCategory =
    sortedEntries.length > 0
      ? { category: sortedEntries[0][0], amount: sortedEntries[0][1] }
      : null;

  return {
    currency: CURRENCY,
    totalSpent,
    highestCategory,
    breakdown,
  };
}

export function getBudgetStatus(
  proposedAmount,
  records = expenses,
  budget = monthlyBudget,
) {
  const { totalSpent } = getTotalExpenses(records);
  const remainingBudget = budget - totalSpent;

  const status = {
    currency: CURRENCY,
    monthlyBudget: budget,
    totalSpent,
    remainingBudget,
    isOverBudget: remainingBudget < 0,
  };

  if (proposedAmount !== undefined) {
    if (typeof proposedAmount !== "number" || !Number.isFinite(proposedAmount) || proposedAmount <= 0) {
      return {
        ...status,
        error: "proposedAmount must be a positive finite number",
      };
    }

    const projectedTotal = totalSpent + proposedAmount;
    const remainingAfterPurchase = budget - projectedTotal;
    const exceedsBudgetBy = Math.max(0, projectedTotal - budget);

    return {
      ...status,
      proposedAmount,
      projectedTotal,
      remainingAfterPurchase,
      withinBudget: projectedTotal <= budget,
      exceedsBudgetBy,
    };
  }

  return status;
}

export function addExpenseRecord(
  { category, amount },
  { allowWrite = false, records = expenses } = {},
) {
  if (allowWrite !== true) {
    return {
      added: false,
      authorizationRequired: true,
      message:
        "Expense addition was blocked because explicit application authorization (authorizeExpenseWrite: true) was not provided. In-memory expense updates reset on server restart.",
    };
  }

  if (typeof category !== "string" || !category.trim()) {
    return { added: false, error: "category must be a non-empty string" };
  }

  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return { added: false, error: "amount must be a positive finite number" };
  }

  const nextId =
    records.length > 0 ? Math.max(...records.map((item) => item.id)) + 1 : 1;

  const newEntry = {
    id: nextId,
    category: category.trim().toLowerCase(),
    amount,
  };

  records.push(newEntry);

  return {
    added: true,
    currency: CURRENCY,
    expense: newEntry,
    note: "Added to in-memory storage only; changes reset on server restart.",
  };
}
