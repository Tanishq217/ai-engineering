import { tool } from "langchain";
import { TavilySearch } from "@langchain/tavily";
import { z } from "zod";
import {
  calculateBundleTotal,
  checkStock,
  filterProducts,
  searchProduct,
} from "./catalogService.js";

const positiveNumberSchema = () =>
  z
    .number()
    .refine((value) => Number.isFinite(value) && value > 0, {
      message: "Must be a positive finite number",
    });

const searchProductTool = tool(
  async ({ productName }) => {
    console.log("[tool:search_product]", { productName });
    return JSON.stringify(searchProduct(productName));
  },
  {
    name: "search_product",
    description:
      "Look up a specific product by name in the internal store catalog to get its INR price, RAM (if applicable), and stock count.",
    schema: z.object({
      productName: z
        .string()
        .trim()
        .min(1)
        .describe("Product name to search in the internal store catalog"),
    }),
  },
);

const filterProductsTool = tool(
  async (input) => {
    console.log("[tool:filter_products]", input);
    return JSON.stringify(filterProducts(input));
  },
  {
    name: "filter_products",
    description:
      "Filter internal store catalog products by category (e.g. 'laptop' or 'accessories'), inclusive maximum price in INR, and minimum RAM in GB. Returns all matching products including out-of-stock items with their stock status.",
    schema: z.object({
      category: z
        .string()
        .trim()
        .min(1)
        .optional()
        .describe("Product category such as 'laptop' or 'accessories'"),
      maxPrice: z
        .number()
        .finite()
        .nonnegative()
        .optional()
        .describe("Inclusive maximum price in INR"),
      minRamGB: positiveNumberSchema()
        .optional()
        .describe("Minimum RAM capacity in GB (applicable to laptops)"),
    }),
  },
);

const checkStockTool = tool(
  async ({ productName }) => {
    console.log("[tool:check_stock]", { productName });
    return JSON.stringify(checkStock(productName));
  },
  {
    name: "check_stock",
    description:
      "Check whether a specific product is currently in stock in the internal store catalog.",
    schema: z.object({
      productName: z
        .string()
        .trim()
        .min(1)
        .describe("Product name to check stock availability"),
    }),
  },
);

const bundleTotalTool = tool(
  async ({ items, budget }) => {
    console.log("[tool:calculate_bundle_total]", { items, budget });
    return JSON.stringify(calculateBundleTotal(items, budget));
  },
  {
    name: "calculate_bundle_total",
    description:
      "Calculate the combined INR price and stock sufficiency for a bundle of selected store products, optionally checking against a budget.",
    schema: z.object({
      items: z
        .array(
          z.object({
            productName: z.string().trim().min(1).describe("Exact store product name"),
            quantity: z.number().int().min(1).default(1).describe("Quantity to purchase"),
          }),
        )
        .min(1)
        .describe("List of store items and quantities"),
      budget: z
        .number()
        .finite()
        .nonnegative()
        .optional()
        .describe("Optional total budget in INR"),
    }),
  },
);

let tavilyToolInstance = null;

export function getShoppingTools() {
  if (!process.env.TAVILY_API_KEY?.trim()) {
    throw new Error("TAVILY_API_KEY is missing in environment configuration");
  }

  if (!tavilyToolInstance) {
    tavilyToolInstance = new TavilySearch({
      maxResults: 5,
      topic: "general",
      searchDepth: "basic",
    });
  }

  return [
    searchProductTool,
    filterProductsTool,
    checkStockTool,
    bundleTotalTool,
    tavilyToolInstance,
  ];
}
