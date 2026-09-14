import assert from "node:assert/strict";
import fs from "node:fs";

const app = fs.readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
const primitives = fs.readFileSync(new URL("../src/features/shop/ShopPrimitives.tsx", import.meta.url), "utf8");

const entryMeta = app.match(/<div className="shop-entry-meta">[\s\S]*?<\/div>/)?.[0] ?? "";
const lootboxPrice = app.match(/<b className="shop-price lootbox-shop-price">[\s\S]*?<\/b>/)?.[0] ?? "";

assert.match(entryMeta, /shopPurchaseItemQuantity\(entry, quantity\)\)\} x<\/strong>/, "Shard and Relic offers must keep the quantity prefix without a redundant item type.");
assert.doesNotMatch(entryMeta, /\} x \{lineType\}/, "Shard and Relic offers must not spell out the shop item type beside the quantity.");
assert.match(lootboxPrice, /shopPurchaseItemQuantity\(entry, quantity\)\)\} x<\/span>/, "Lootbox offers must keep the quantity prefix without a redundant item type.");
assert.doesNotMatch(lootboxPrice, /Lootboxes/, "Lootbox offers must not spell out the shop item type beside the quantity.");

assert.match(primitives, /function useHoldRepeat\(/, "Shop quantity controls must centralize hold-repeat behavior in a reusable interaction helper.");
for (const marker of ["onPointerDown", "onPointerUp", "onPointerCancel", "onPointerLeave", "onBlur", "setInterval"]) {
  assert.match(primitives, new RegExp(marker), `Shop quantity controls must handle ${marker} for press-and-hold interactions.`);
}
assert.match(primitives, /useHoldRepeat\(/, "The shared quantity control must use the hold-repeat helper for both plus and minus buttons.");

console.log("Shop quantity control source contract passed.");
