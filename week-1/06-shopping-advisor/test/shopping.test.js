import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateBundleTotal,
  checkStock,
  filterProducts,
  parseRamGB,
  searchProduct,
} from "../src/catalogService.js";
import { validateShoppingRequest } from "../src/agent.js";

test("parses RAM values and excludes accessories when minRamGB is set", () => {
  assert.equal(parseRamGB("16GB"), 16);
  assert.equal(parseRamGB(undefined), null);

  const res = filterProducts({ minRamGB: 16 });
  assert.equal(res.products.some((p) => p.category === "accessories"), false);
  assert.deepEqual(
    res.products.map((p) => p.name),
    ["ASUS Vivobook", "MacBook Air", "Dell Inspiron"],
  );
});

test("filters laptops with inclusive maxPrice and exposes stock state", () => {
  const res = filterProducts({ category: "laptops", maxPrice: 60000 });
  assert.equal(res.count, 3);

  const dell = res.products.find((p) => p.name === "Dell Inspiron");
  assert.equal(dell.stock, 0);
  assert.equal(dell.inStock, false);
});

test("searches products and checks stock accurately", () => {
  const mac = searchProduct("macbook air");
  assert.equal(mac.found, true);
  assert.equal(mac.product.price, 90000);

  const dellStock = checkStock("Dell Inspiron");
  assert.equal(dellStock.found, true);
  assert.equal(dellStock.inStock, false);

  const unknown = checkStock("iPad Pro");
  assert.equal(unknown.found, false);
});

test("computes bundle total and budget fit deterministically", () => {
  const bundle = calculateBundleTotal(
    [
      { productName: "ASUS Vivobook", quantity: 1 },
      { productName: "Logitech Mouse", quantity: 1 },
      { productName: "Mechanical Keyboard", quantity: 1 },
    ],
    60000,
  );
  assert.equal(bundle.valid, true);
  assert.equal(bundle.totalPrice, 60000);
  assert.equal(bundle.withinBudget, true);
  assert.equal(bundle.allInStock, true);

  const outOfStockBundle = calculateBundleTotal([
    { productName: "Dell Inspiron", quantity: 1 },
  ]);
  assert.equal(outOfStockBundle.allInStock, false);
});

test("validates HTTP request payload", () => {
  assert.equal(validateShoppingRequest({ prompt: "" }).valid, false);
  assert.equal(validateShoppingRequest({ prompt: "MacBook price?" }).valid, true);
});
