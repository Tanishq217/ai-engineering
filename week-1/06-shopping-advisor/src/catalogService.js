import { CURRENCY, products } from "./catalog.js";

const CATEGORY_ALIASES = {
  laptops: "laptop",
  notebook: "laptop",
  notebooks: "laptop",
  accessory: "accessories",
  peripheral: "accessories",
  peripherals: "accessories",
};

export function parseRamGB(ramValue) {
  if (typeof ramValue !== "string") return null;
  const match = ramValue.trim().match(/^(\d+)\s*gb$/i);
  return match ? Number(match[1]) : null;
}

function formatProduct(item) {
  return {
    ...item,
    currency: CURRENCY,
    inStock: item.stock > 0,
  };
}

function findMatchingProducts(rawName) {
  if (typeof rawName !== "string" || !rawName.trim()) {
    return [];
  }

  const query = rawName.trim().toLowerCase();
  const exact = products.filter((item) => item.name.toLowerCase() === query);
  if (exact.length > 0) return exact;

  return products.filter((item) => item.name.toLowerCase().includes(query));
}

export function searchProduct(productName) {
  if (typeof productName !== "string" || !productName.trim()) {
    return {
      found: false,
      message: "productName must be a non-empty string.",
    };
  }

  const matches = findMatchingProducts(productName);
  if (matches.length === 0) {
    return {
      found: false,
      query: productName.trim(),
      message: `No product matching "${productName.trim()}" was found in the store catalog.`,
    };
  }

  if (matches.length === 1) {
    return {
      found: true,
      product: formatProduct(matches[0]),
    };
  }

  return {
    found: true,
    matches: matches.map(formatProduct),
  };
}

export function filterProducts({ category, maxPrice, minRamGB } = {}) {
  if (
    maxPrice !== undefined &&
    (typeof maxPrice !== "number" || !Number.isFinite(maxPrice) || maxPrice < 0)
  ) {
    return { error: "maxPrice must be a non-negative finite number", products: [] };
  }

  if (
    minRamGB !== undefined &&
    (typeof minRamGB !== "number" || !Number.isFinite(minRamGB) || minRamGB <= 0)
  ) {
    return { error: "minRamGB must be a positive finite number", products: [] };
  }

  let normalizedCategory;
  if (typeof category === "string" && category.trim()) {
    const rawCat = category.trim().toLowerCase();
    normalizedCategory = CATEGORY_ALIASES[rawCat] || rawCat;
  }

  const matched = products.filter((item) => {
    if (normalizedCategory && item.category.toLowerCase() !== normalizedCategory) {
      return false;
    }

    if (maxPrice !== undefined && item.price > maxPrice) {
      return false;
    }

    if (minRamGB !== undefined) {
      const itemRam = parseRamGB(item.ram);
      if (itemRam === null || itemRam < minRamGB) {
        return false;
      }
    }

    return true;
  });

  return {
    currency: CURRENCY,
    count: matched.length,
    products: matched.map(formatProduct),
  };
}

export function checkStock(productName) {
  if (typeof productName !== "string" || !productName.trim()) {
    return {
      found: false,
      message: "productName must be a non-empty string.",
    };
  }

  const matches = findMatchingProducts(productName);
  if (matches.length === 0) {
    return {
      found: false,
      query: productName.trim(),
      message: `Product "${productName.trim()}" not found in store catalog.`,
    };
  }

  if (matches.length === 1) {
    const item = matches[0];
    return {
      found: true,
      name: item.name,
      price: item.price,
      currency: CURRENCY,
      stock: item.stock,
      inStock: item.stock > 0,
    };
  }

  return {
    found: true,
    matches: matches.map((item) => ({
      name: item.name,
      price: item.price,
      currency: CURRENCY,
      stock: item.stock,
      inStock: item.stock > 0,
    })),
  };
}

export function calculateBundleTotal(items, budget) {
  if (!Array.isArray(items) || items.length === 0) {
    return { valid: false, error: "items must be a non-empty array" };
  }

  if (
    budget !== undefined &&
    (typeof budget !== "number" || !Number.isFinite(budget) || budget < 0)
  ) {
    return { valid: false, error: "budget must be a non-negative finite number" };
  }

  const lineItems = [];
  const requestedCounts = new Map();
  let totalPrice = 0;

  for (const entry of items) {
    const matches = findMatchingProducts(entry?.productName);
    if (matches.length === 0) {
      return {
        valid: false,
        error: `Unknown product "${entry?.productName ?? ""}"`,
      };
    }
    if (matches.length > 1) {
      return {
        valid: false,
        error: `Ambiguous product "${entry.productName}"; specify exact name`,
      };
    }

    const quantity = entry?.quantity ?? 1;
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity <= 0) {
      return {
        valid: false,
        error: `Invalid quantity for "${matches[0].name}"`,
      };
    }

    const product = matches[0];
    const nextQty = (requestedCounts.get(product.id) || 0) + quantity;
    requestedCounts.set(product.id, nextQty);

    const lineTotal = product.price * quantity;
    totalPrice += lineTotal;

    lineItems.push({
      name: product.name,
      unitPrice: product.price,
      quantity,
      lineTotal,
      availableStock: product.stock,
      sufficientStock: nextQty <= product.stock,
    });
  }

  const allInStock = lineItems.every((item) => item.sufficientStock);

  const summary = {
    valid: true,
    currency: CURRENCY,
    items: lineItems,
    totalPrice,
    allInStock,
  };

  if (budget !== undefined) {
    summary.budget = budget;
    summary.withinBudget = totalPrice <= budget;
    summary.remainingAfterBundle = budget - totalPrice;
  }

  return summary;
}
