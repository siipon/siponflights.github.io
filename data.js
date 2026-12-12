window.WS = {};
WS.SEQ = [
  ["hold", "shade", 0.35],
  ["move", "lift", 1.3],
  ["hold", "hero", 0.5],
  ["move", "push", 1.4],
  ["hold", "sky", 0.35],
  ["move", "flyin", 1.3],
  ["hold", "flyby", 0.45],
  ["move", "climb", 1.3],
  ["hold", "facts", 0.5],
  ["move", "tip", 1.3],
  ["hold", "search", 0.7],
  ["move", "turn", 0.7],
  ["hold", "flights", 0.7],
  ["move", "roof", 1.5],
  ["hold", "cabin", 0.7],
  ["move", "zoom", 0.9],
  ["hold", "seatmap", 0.8],
  ["move", "dive", 1.3],
  ["hold", "divein", 0.25],
  ["move", "glide", 1.3],
  ["hold", "welcome", 0.8],
  ["move", "lead", 1.3],
  ["hold", "thisway", 0.6],
  ["move", "sit", 0.7],
  ["hold", "seat", 1],
  ["move", "walk1", 1.3],
  ["hold", "business", 0.7],
  ["move", "walk2", 1.3],
  ["hold", "first", 0.7],
  ["move", "back", 0.7],
  ["hold", "pass", 0.9],
  ["move", "down", 1],
  ["hold", "booked", 0.6],
  ["move", "up", 1],
  ["hold", "italy", 0.5],
  ["move", "push2", 1.4],
  ["hold", "footer", 0.6]
];
WS.HOLD = {
  shade: { th: "d", fx: 0.476, ch: "Window" },
  hero: { th: "d", fx: 0.476 },
  sky: { th: "l", fx: 0.5, ch: "Sky" },
  flyby: { th: "l", fx: [0.36, 0.6] },
  facts: { th: "l", fx: [0.3, 0.6], ch: "A380" },
  search: { th: "l", fx: [0.38, 0.56], ch: "Book" },
  flights: { th: "l", fx: [0.44, 0.66] },
  cabin: { th: "l", fx: [0.54, 0.7], ch: "Cabin" },
  seatmap: { th: "d", fx: 0.42, ch: "Seat" },
  divein: { th: "l", fx: 0.3 },
  welcome: { th: "l", fx: 0.68, ch: "Welcome" },
  thisway: { th: "l", fx: 0.56 },
  seat: { th: "d", fx: 0.36, ch: "Your seat" },
  business: { th: "d", fx: 0.5, ch: "Cabins" },
  first: { th: "d", fx: 0.56 },
  pass: { th: "d", fx: 0.34, ch: "Pass" },
  booked: { th: "d", fx: 0.476 },
  italy: { th: "d", fx: 0.476 },
  footer: { th: "d", fx: 0.5, ch: "Arrival" }
};
WS.CLIPS = {
  lift: { f: "shade" },
  flyin: { f: "flyin" },
  climb: { f: "climb" },
  tip: { f: "tip" },
  roof: { f: "roof", span: 0.62 },
  dive: { f: "dive" },
  glide: { f: "glide" },
  lead: { f: "lead" },
  walk1: { f: "walk1" },
  walk2: { f: "walk2" },
  down: { f: "shade", rev: true },
  up: { f: "shade", span: 0.85 }
};
WS.CITIES = {
  FCO: { city: "Rome", dur: "6 h 25", mins: 385, km: "4,340", base: 2450 },
  MXP: { city: "Milan", dur: "6 h 45", mins: 405, km: "4,700", base: 2590 },
  VCE: { city: "Venice", dur: "6 h 20", mins: 380, km: "4,470", base: 2520 },
  BLQ: { city: "Bologna", dur: "6 h 35", mins: 395, km: "4,540", base: 2380 }
};
WS.FLIGHTS = [
  { no: { FCO: "EK 097", MXP: "EK 205", VCE: "EK 135", BLQ: "EK 093" }, dep: "08:45", add: 0, gate: "B14" },
  { no: { FCO: "EK 095", MXP: "EK 091", VCE: "EK 137", BLQ: "EK 094" }, dep: "14:20", add: 160, gate: "A07" },
  { no: { FCO: "EK 099", MXP: "EK 101", VCE: "EK 139", BLQ: "EK 096" }, dep: "02:15", add: -160, gate: "C21" }
];
WS.CABINS = {
  economy: { name: "Economy", mult: 1, deck: "Main deck", legroom: "81 cm", bag: 30 },
  premium: { name: "Premium Economy", mult: 1.67, deck: "Main deck", legroom: "102 cm", bag: 35 },
  business: { name: "Business", mult: 3.63, deck: "Upper deck", legroom: "Flat bed, 198 cm", bag: 40 },
  first: { name: "First", mult: 5, deck: "Upper deck", legroom: "Private suite", bag: 50 }
};
WS.MEALS = [
  { id: "mezze", short: "Mezze", name: "Arabic mezze", sub: "Hummus \xB7 moutabel \xB7 lamb kofta" },
  { id: "machboos", short: "Machboos", name: "Chicken machboos", sub: "Saffron rice \xB7 daqoos" },
  { id: "garden", short: "Garden plate", name: "Garden plate", sub: "Vegan \xB7 gluten free" }
];
WS.FILMS = ["A night in Rome", "The long way home", "Desert songs", "Kitchen stories"];
WS.EXTRA = { wifi: 75, bag: 240 };
(function() {
  const colsTop = [61.8, 58.5, 55.5, 52.2, 48.8, 45.5, 42, 38.5, 34.5, 31, 27.2];
  const colsBot = [66.5, 61.8, 58.5, 55.5, 52.4, 48.8, 45.3, 41.8, 38.5, 34.5, 30.5, 27];
  const rowsTop = [["A", 32], ["B", 36], ["C", 39.7], ["D", 43.3]], rowsBot = [["G", 53.8], ["H", 57.8], ["J", 62.2], ["K", 66.2]];
  const seats = [];
  colsTop.forEach((x, i) => rowsTop.forEach(([l, y]) => seats.push({ id: 21 + i + l, x, y, w: 3.3, h: 3.7, cabin: 21 + i <= 22 ? "premium" : "economy", win: l === "A" })));
  colsBot.forEach((x, i) => rowsBot.forEach(([l, y]) => seats.push({ id: 20 + i + l, x, y, w: 3.3, h: 3.7, cabin: 20 + i <= 22 ? "premium" : "economy", win: l === "K" })));
  [["6A", 13.2, 38.6], ["7A", 18.9, 38.6], ["6K", 11.8, 60.6], ["7K", 17.4, 60.6]].forEach(([id, x, y]) => seats.push({ id, x, y, w: 5.4, h: 13, cabin: "business", win: true }));
  [["2A", 76.2, 38], ["1A", 86, 38], ["2K", 76.4, 61.2], ["1K", 85.6, 61.2]].forEach(([id, x, y]) => seats.push({ id, x, y, w: 8.2, h: 16, cabin: "first", win: true }));
  let s = 7;
  const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  seats.forEach((q) => {
    q.taken = q.id !== "27A" && rnd() < (q.cabin === "economy" ? 0.34 : 0.2);
  });
  WS.SEATS = seats;
})();
WS.DEFAULT_SEAT = { economy: "27A", premium: "22A", business: "6A", first: "2A" };
WS.HOTSPOTS = {
  economy: { view: [17.5, 42], screen: [49.9, 44.3], bags: [80.5, 16], table: [47, 81.3] },
  premium: { view: [17.5, 42], screen: [49.9, 44.3], bags: [80.5, 16], table: [47, 81.3] },
  business: { view: [28.8, 42.6], screen: [52.5, 46.3], bags: [63, 14.2], table: [78.5, 86.3] },
  first: { view: [35, 34.5], screen: [18.5, 32], bags: [88, 50], table: [60.5, 51] }
};
