import { test } from "node:test";
import assert from "node:assert/strict";
import { distanceKm, parseCoords } from "../lib/geo.js";
import { isOpenNow } from "../lib/hours.js";

test("distance: Kochi to Kottayam is about 50 km", () => {
  const km = distanceKm(9.9312, 76.2673, 9.5916, 76.5222);
  assert.ok(km > 45 && km < 50, `got ${km}`);
});

test("reads numbers and Google Maps links", () => {
  const expected = { lat: 9.6175, lng: 76.4301 };
  assert.deepEqual(parseCoords("9.6175, 76.4301"), expected);
  assert.deepEqual(parseCoords("https://www.google.com/maps/@9.6175,76.4301,15z"), expected);
  assert.deepEqual(parseCoords("https://www.google.com/maps/place/x/@9.1,76.1,15z/data=!3d9.6175!4d76.4301"), expected);
  assert.deepEqual(parseCoords("https://maps.google.com/?q=9.6175,76.4301"), expected);
  assert.equal(parseCoords("https://maps.app.goo.gl/abc"), null);
  assert.equal(parseCoords("999, 999"), null);
});

test("open and closed follow Kerala time", () => {
  const shop = { open_time: "11:00", close_time: "20:00", closed_day: -1 };
  assert.equal(isOpenNow(shop, new Date("2026-12-11T05:30:00Z")), true); // 11:00 IST
  assert.equal(isOpenNow(shop, new Date("2026-12-11T14:30:00Z")), false); // 20:00 IST
  assert.equal(isOpenNow({ ...shop, closed_day: 5 }, new Date("2026-12-11T07:00:00Z")), false); // Friday
});
