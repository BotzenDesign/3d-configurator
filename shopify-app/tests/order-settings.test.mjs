import test from "node:test";
import assert from "node:assert/strict";
import { orderGlobalSettings } from "../app/lib/order-settings.mjs";

test("infill order is 20, 40, 60, 80, 100 and other settings keep position", () => {
  const input = [
    { key: "base_setup_fee", value: 12 },
    { key: "infill_multiplier_100", value: 1.7 },
    { key: "infill_multiplier_20", value: 1 },
    { key: "infill_multiplier_40", value: 1.15 },
    { key: "infill_multiplier_60", value: 1.3 },
    { key: "infill_multiplier_80", value: 1.5 },
    { key: "material_multiplier_Y", value: 2.9 },
  ];
  const result = orderGlobalSettings(input);
  assert.deepEqual(result.map(({ key }) => key), [
    "base_setup_fee",
    "infill_multiplier_20",
    "infill_multiplier_40",
    "infill_multiplier_60",
    "infill_multiplier_80",
    "infill_multiplier_100",
    "material_multiplier_Y",
  ]);
  assert.equal(result.find((item) => item.key === "infill_multiplier_100").value, 1.7);
  assert.deepEqual(input[1], { key: "infill_multiplier_100", value: 1.7 });
});

test("handles interleaved settings and missing multiplier keys", () => {
  const keys = ["infill_multiplier_100", "unrelated", "infill_multiplier_40", "infill_multiplier_20"];
  assert.deepEqual(orderGlobalSettings(keys.map((key) => ({ key }))).map(({ key }) => key),
    ["infill_multiplier_20", "unrelated", "infill_multiplier_40", "infill_multiplier_100"]);
});
