(() => {
  "use strict";
  const D = window.WS, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ramp = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, p) => a + (b - a) * p, eio = (p) => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, ein = (p) => p * p * p, eout = (p) => 1 - Math.pow(1 - p, 3), small = () => innerWidth <= 820, qs = new URLSearchParams(location.search), T = {}, M = {}, ORDER = [];
  let total = 0;
  D.SEQ.forEach(([kind, name, len]) => {
    const o = { kind, name, len, a: total, b: total + len };
    (kind === "hold" ? T : M)[name] = o, ORDER.push(o), total += len;
  });
  const HOLDS = ORDER.filter((o) => o.kind === "hold");
  HOLDS.forEach((h, i) => {
    h.i = i, Object.assign(h, D.HOLD[h.name]);
  });
  const SB = /* @__PURE__ */ new Set(["shade", "hero", "sky", "seatmap", "divein", "thisway", "seat", "business", "first", "pass", "booked", "italy", "footer"]), segAt = (t) => ORDER.find((o) => t < o.b) || ORDER[ORDER.length - 1];
  function holdNear(t) {
    const s = segAt(t);
    if (s.kind === "hold") return s;
    const i = ORDER.indexOf(s);
    return (t - s.a) / s.len < 0.5 ? ORDER[i - 1] : ORDER[i + 1];
  }
  const film = $("#film"), cam = $("#cam"), DPR = window.devicePixelRatio || 1, QUAL = (() => {
    const sw = Math.max(screen.width || 0, innerWidth), sh = Math.max(screen.height || 0, innerHeight), need = Math.max(sw, sh * 16 / 9) * DPR, handheld = small() || matchMedia("(pointer: coarse)").matches, conn = navigator.connection || {}, slow = !!conn.saveData || /2g|3g/.test(conn.effectiveType || "") || (navigator.deviceMemory || 8) <= 2, forced = ["4k", "2k", "sd"].includes(qs.get("q")) ? qs.get("q") : null, size = forced || (slow ? "sd" : handheld ? "2k" : need >= 2800 ? "4k" : "2k"), probe = document.createElement("video"), can = (c) => {
      try {
        return !!probe.canPlayType(`video/mp4; codecs="${c}"`);
      } catch {
        return !1;
      }
    }, hevc = can("hvc1.1.6.L153.B0") || can("hvc1.1.6.L150.B0"), clips = (size === "4k" ? ["-4k", "-2k", "-sd"] : size === "2k" ? ["-2k", "-sd"] : ["-sd"]).filter((f) => f === "-sd" || hevc);
    return { size, forced: !!forced, handheld, need: Math.round(need), hevc, img: { "4k": "-4k", "2k": "", sd: "-m" }[size], clips, bad: /* @__PURE__ */ new Set() };
  })(), L = [];
  function el(tag, cls, id, parent) {
    const d = document.createElement(tag);
    return cls && (d.className = cls), id && (d.id = id), (parent || film).appendChild(d), d;
  }
  function plate(name, o, tf, parent, file) {
    const d = el("div", "pl", "pl-" + name, parent), i = new Image();
    i.alt = "", i.decoding = "async", i.dataset.src = `assets/img/${file || name}${QUAL.img}.webp`, d.appendChild(i);
    const l = { el: d, o, tf, img: i, pg: parent && parent._l };
    return L.push(l), l;
  }
  function group(name, o, tf, origin) {
    const g = el("div", "g", "g-" + name);
    origin && (g.style.transformOrigin = origin);
    const l = { el: g, o, tf };
    return g._l = l, L.push(l), g;
  }
  const vids = {};
  function clipLayer(file, parent) {
    const d = el("div", "pl", "v-" + file, parent), v = document.createElement("video");
    return v.muted = !0, v.playsInline = !0, v.setAttribute("playsinline", ""), v.setAttribute("muted", ""), v.preload = "none", v.disablePictureInPicture = !0, v.style.display = "none", d.appendChild(v), vids[file] = { wrap: d, v, state: "idle", want: 0, busy: !1, moves: [] }, v.addEventListener("seeked", () => {
      const c = vids[file];
      c.busy = !1, pump(c);
    }), d;
  }
  const fin = (m, t, p0 = 0.2, p1 = 0.7) => ramp(t, m.a + p0 * m.len, m.a + p1 * m.len), at = (m, p) => m.a + p * m.len;
  plate("sky", (t) => t < M.push.a - 0.02 ? 0 : 1 - fin(M.flyin, t), (t) => `scale(${lerp(1.12, 1, eout(ramp(t, M.push.a, M.push.b)))})`), plate("flyby", (t) => fin(M.flyin, t) * (1 - fin(M.climb, t))), plate("climb", (t) => fin(M.climb, t) * (1 - fin(M.tip, t)));
  const T8 = { x: 6, y: 2.78, r: -8, s: 1.34 }, T10 = { x: 12.97, y: 2.78, r: -8, s: 1.45 }, T0 = { x: 0, y: 0, r: 0, s: 1 }, TZ = { x: -2, y: -0.5, r: 0, s: 4.4 }, mix = (A, B, p) => `translate(${lerp(A.x, B.x, p)}%,${lerp(A.y, B.y, p)}%) rotate(${lerp(A.r, B.r, p)}deg) scale(${lerp(A.s, B.s, p)})`, gPlane = group("plane", (t) => fin(M.tip, t) * (1 - ramp(t, at(M.zoom, 0.66), at(M.zoom, 0.9))), (t) => t < M.turn.b ? mix(T0, T8, eio(ramp(t, M.turn.a, M.turn.b))) : t < M.roof.b ? mix(T8, T10, eio(ramp(t, M.roof.a, M.roof.b))) : mix(T10, TZ, eio(ramp(t, M.zoom.a, M.zoom.b))), "52% 50.5%");
  plate("top", (t) => 1 - ramp(t, at(M.roof, 0.2), at(M.roof, 0.5)), null, gPlane), clipLayer("roof", gPlane), plate("cutaway", (t) => ramp(t, at(M.roof, 0.2), at(M.roof, 0.5)), null, gPlane), plate("roofshadow", (t) => ramp(t, at(M.roof, 0.2), at(M.roof, 0.5)) * (1 - ramp(t, at(M.roof, 0.62), M.roof.b)), null, gPlane), plate("roofcut", (t) => ramp(t, at(M.roof, 0.2), at(M.roof, 0.5)) * (1 - ramp(t, at(M.roof, 0.8), M.roof.b)), (t) => {
    const p = eio(ramp(t, at(M.roof, 0.62), M.roof.b));
    return `translate(${p * 4}%,${-p * 34}%) scale(${1 + p * 0.32})`;
  }, gPlane), plate("seatmap", (t) => ramp(t, at(M.zoom, 0.6), at(M.zoom, 0.86)) * (1 - fin(M.dive, t)), (t) => `scale(${lerp(1.1, 1, eout(ramp(t, at(M.zoom, 0.5), M.zoom.b)))})`), plate("dive2", (t) => fin(M.dive, t) * (1 - fin(M.glide, t))), plate("welcome", (t) => fin(M.glide, t) * (1 - fin(M.lead, t)), null, null, "welcome_fix"), plate("lead", (t) => fin(M.lead, t) * (1 - ramp(t, at(M.sit, 0.1), at(M.sit, 0.7))), (t) => `scale(${1 + 0.12 * eio(ramp(t, M.sit.a, M.sit.b))})`);
  const gSeat = group("seat", (t) => ramp(t, at(M.sit, 0.2), at(M.sit, 0.8)) * (1 - fin(M.walk1, t)), (t) => `scale(${lerp(1.08, 1, eout(ramp(t, M.sit.a, M.sit.b)))})`), seatPl = { economy: plate("seat27", () => 1, null, gSeat), mezze: plate("meal", () => 1, null, gSeat), machboos: plate("meal2", () => 1, null, gSeat, "meal_machboos"), garden: plate("meal3", () => 1, null, gSeat, "meal_garden"), business: plate("seatB", () => 1, null, gSeat, "seat"), first: plate("seatF", () => 1, null, gSeat, "suite") };
  Object.values(seatPl).forEach((l) => {
    l.manual = !0, l.el.style.transition = "opacity .7s, visibility 0s";
  }), plate("biz", (t) => fin(M.walk1, t) * (1 - fin(M.walk2, t)), null, null, "seat"), plate("suite", (t) => fin(M.walk2, t) * (1 - ramp(t, at(M.back, 0.2), at(M.back, 0.8))));
  const gFoot = group("foot", (t) => t >= M.push2.a - 0.02 ? 1 : 0, (t) => `scale(${lerp(1.14, 1, eout(ramp(t, M.push2.a, M.push2.b)))})`);
  plate("footer", () => 1, null, gFoot);
  const footC = plate("footerC", () => 0, null, gFoot, "footer_clean");
  footC.manual = !0;
  const footFx = el("div", "ffx", null, gFoot), foot = { state: "idle", fish: [], t: 0 }, ARCH = "polygon(48.5% 4.6%,50% 4.2%,52% 4.4%,53.4% 5.6%,55% 7.6%,55.9% 9%,55.9% 14%,56.4% 18%,56% 22%,55.9% 26%,55.8% 30%,55.6% 34%,55.2% 38%,54.8% 42%,54.4% 46%,54.2% 50%,54% 54%,53.6% 57%,53.4% 60%,53.2% 64%,42% 64%,42.2% 58%,42.4% 54%,42.8% 50%,43.2% 46%,43.6% 42%,44% 38%,44.3% 34%,44.6% 30%,44.9% 26%,45.3% 22%,45.5% 18%,45.8% 15.5%,46.8% 14%,47.4% 12.5%,47.6% 10%,47.8% 6%)";
  function footInit() {
    if (foot.state !== "idle") return;
    foot.state = "loading";
    const get = (src) => new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i), i.onerror = no, i.src = src;
    });
    Promise.all([get(footC.img.dataset.src), get("assets/img/plane_side.webp"), get("assets/img/fish.webp")]).then(([c, pl, fi]) => {
      footC.img.src = c.src, delete footC.img.dataset.src, setVis(footC.el, 1);
      const arch = el("div", "arch", null, footFx);
      arch.style.clipPath = ARCH, pl.className = "fplane", arch.appendChild(pl), foot.plane = pl;
      const n = small() ? 10 : 18;
      let s = 11;
      const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < n; i++) {
        const im = fi.cloneNode();
        im.className = "ffish";
        const z = 0.55 + rnd() * 0.9;
        im.style.width = 2.5 * z + "%", im.style.opacity = Math.min(1, 0.62 + z * 0.3), footFx.appendChild(im), foot.fish.push({ el: im, x: rnd() * 110 - 5, y: 77 + rnd() * 19, y0: 0, v: (1.2 + rnd() * 2.2) * (rnd() < 0.3 ? -1 : 1) * (0.6 + z * 0.4), ph: rnd() * 6.3, px: 0, py: 0 });
      }
      foot.fish.forEach((f) => f.y0 = f.y), foot.state = "ready";
    }).catch(() => {
      foot.state = "none";
    });
  }
  let ptr = null, camX = 0, camY = 0;
  addEventListener("pointermove", (e) => {
    ptr = [e.clientX, e.clientY];
  }, { passive: !0 });
  function footTick(dt) {
    foot.t += dt;
    const T02 = foot.t, c = T02 % 15 / 9;
    foot.plane.style.transform = `translate3d(${(34 + c * 23) * W / 100}px,${(33 - c * 5) * H / 100}px,0)`;
    const mx = ptr ? (ptr[0] - camX) / W * 100 : -99, my = ptr ? (ptr[1] - camY) / H * 100 : -99;
    for (const f of foot.fish) {
      const dx = f.x - mx, dy = (f.y - my) * 0.5625, d2 = dx * dx + dy * dy;
      if (d2 < 60) {
        const k = (60 - d2) / 60 * 34 / Math.sqrt(d2 + 0.5);
        f.px += dx * k * dt, f.py += dy * k * dt;
      }
      f.px *= 1 - 2.2 * dt, f.py *= 1 - 2.6 * dt, f.x += (f.v + f.px) * dt, f.y = clamp(f.y + f.py * dt + (f.y0 - f.y) * 0.5 * dt, 74, 98), f.x > 106 ? f.x = -6 : f.x < -6 && (f.x = 106);
      const dir2 = f.v + f.px >= 0 ? 1 : -1;
      f.el.style.transform = `translate3d(${f.x * W / 100}px,${(f.y + Math.sin(T02 * 1.3 + f.ph) * 0.5) * H / 100}px,0) scaleX(${dir2})`;
    }
  }
  const shiftOn = () => small() ? 0 : 1, gWin = group("win", (t) => t <= M.push.b ? 1 : t < M.back.a || t >= M.push2.b ? 0 : ramp(t, at(M.back, 0.2), at(M.back, 0.8)), (t) => {
    if (t <= M.push.b) return `scale(${1 + 6 * ein(ramp(t, M.push.a, M.push.b))})`;
    const sh = eio(ramp(t, M.back.a, M.back.b)) * (1 - eio(ramp(t, M.down.a, at(M.down, 0.7)))) * shiftOn();
    return `translate(${sh * 24}%,0) scale(${1 + sh * 0.16 + 6 * ein(ramp(t, M.push2.a, M.push2.b))})`;
  }, "47.6% 51%");
  plate("winframe", (t) => t >= M.push.a - 0.05 && t <= M.push.b ? 1 : 0, null, gWin, "window-frame"), plate("desframe", (t) => t >= M.push2.a - 0.05 && t <= M.push2.b ? 1 : 0, null, gWin, "descent-frame"), plate("shade", (t) => t < M.back.a ? 1 - fin(M.lift, t, 0.2, 0.5) : ramp(t, at(M.down, 0.5), at(M.down, 0.8)) * (1 - ramp(t, at(M.up, 0.2), at(M.up, 0.5))), null, gWin), plate("window", (t) => t < M.back.a ? fin(M.lift, t, 0.2, 0.5) * (1 - ramp(t, at(M.push, 0.12), at(M.push, 0.37))) : 1 - ramp(t, at(M.down, 0.5), at(M.down, 0.8)), null, gWin), clipLayer("shade", gWin), plate("descent", (t) => ramp(t, at(M.up, 0.45), at(M.up, 0.85)) * (1 - ramp(t, at(M.push2, 0.12), at(M.push2, 0.37))), null, gWin), ["flyin", "climb", "tip", "dive", "glide", "lead", "walk1", "walk2"].forEach((f) => clipLayer(f));
  const helloWrap = el("div", "pl", "v-hello"), hello = document.createElement("video");
  hello.playsInline = !0, hello.setAttribute("playsinline", ""), hello.muted = !0, hello.preload = "none", helloWrap.appendChild(hello), Object.entries(D.CLIPS).forEach(([move, c]) => {
    const m = M[move];
    vids[c.f].moves.push({ m, rev: !!c.rev, span: c.span || 1 });
  }), L.forEach((l) => {
    let a = null, b = null;
    for (let t = 0; t <= total; t += 0.05) l.o(t) > 1e-3 && (a === null && (a = t), b = t);
    l.from = a === null ? 1e9 : a, l.to = b === null ? -1 : b;
  }), L.forEach((l) => {
    l.pg && (l.from = Math.max(l.from, l.pg.from), l.to = Math.min(l.to, l.pg.to));
  }), Object.values(seatPl).forEach((l) => {
    l.from = M.sit.a, l.to = M.walk1.b;
  });
  function loadPlates(t, eager) {
    L.forEach((l) => {
      l.img && l.img.dataset.src && (eager || t > l.from - 2.6 && t < l.to + 1.6) && (l.img.src = l.img.dataset.src, delete l.img.dataset.src);
    });
  }
  function pump(c) {
    if (!(c.state !== "ready" || c.busy) && !(Math.abs(c.want - c.v.currentTime) < 0.012)) {
      c.busy = !0;
      try {
        c.v.currentTime = c.want;
      } catch {
        c.busy = !1;
      }
    }
  }
  const got = {};
  function fetchFilm(file) {
    return got[file] || (got[file] = (async () => {
      for (const suf of QUAL.clips)
        if (!(suf !== "-sd" && QUAL.bad.has(suf)))
          try {
            const r = await fetch(`assets/film/${file}${suf}.mp4`);
            if (!r.ok) throw 0;
            const t0 = performance.now(), blob = await r.blob(), secs = (performance.now() - t0) / 1e3;
            if (!QUAL.forced && blob.size > 8e5 && secs > 0.25) {
              const rate = blob.size / 1e6 / secs;
              (suf === "-4k" && rate < 0.6 || suf === "-2k" && rate < 0.2) && QUAL.bad.add(suf);
            }
            return { suf, blob };
          } catch {
          }
      throw "net";
    })());
  }
  let fetching = !1;
  async function prefetch() {
    if (fetching || location.protocol === "file:" || QUAL.size === "sd") return;
    fetching = !0;
    const reach = QUAL.handheld ? 6 : 1e9;
    for (; ; ) {
      const t = tS, next = Object.entries(vids).filter(([f]) => !got[f]).map(([f, c]) => [f, Math.min(...c.moves.map(({ m }) => t < m.a ? m.a - t : t > m.b ? (t - m.b) * 1.5 + 2 : 0))]).filter((q) => q[1] <= reach).sort((x, y) => x[1] - y[1])[0];
      if (!next) break;
      try {
        await fetchFilm(next[0]);
      } catch {
      }
    }
    fetching = !1;
  }
  async function loadClip(file) {
    const c = vids[file];
    if (c.state === "idle") {
      c.state = "loading";
      for (let tries = 0; tries < 3; tries++) {
        let suf = null;
        try {
          try {
            const g = await fetchFilm(file);
            suf = g.suf, c.url = URL.createObjectURL(g.blob), c.v.src = c.url;
          } catch {
            if (delete got[file], location.protocol !== "file:") throw "net";
            suf = QUAL.clips.find((f) => f === "-sd" || !QUAL.bad.has(f)), c.url = null, c.v.src = `assets/film/${file}${suf}.mp4`;
          }
          await new Promise((ok, no) => {
            c.v.addEventListener("loadedmetadata", ok, { once: !0 }), c.v.addEventListener("error", () => no("play"), { once: !0 }), c.v.load();
          });
          let primed = !0;
          try {
            await c.v.play(), c.v.pause();
          } catch {
            primed = !1;
          }
          if (c.v.readyState < 2 && await new Promise((r) => {
            c.v.addEventListener("loadeddata", r, { once: !0 }), setTimeout(r, primed ? 4e3 : 1500);
          }), c.v.readyState < 2 || !c.v.videoWidth) throw "play";
          c.size = suf, c.dur = c.v.duration, c.state = "ready", c.v.style.display = "block", c.busy = !1, dirty = !0;
          return;
        } catch (e) {
          try {
            c.v.removeAttribute("src"), c.v.load();
          } catch {
          }
          if (c.url && (URL.revokeObjectURL(c.url), c.url = null), e === "net") {
            setTimeout(() => {
              c.state === "failed" && (c.state = "idle");
            }, 5e3);
            break;
          }
          if (e !== "play" || !suf || suf === "-sd") break;
          QUAL.bad.add(suf), delete got[file];
        }
      }
      c.state = "failed";
    }
  }
  function unloadClip(file) {
    const c = vids[file];
    c.state === "ready" && (c.v.pause(), c.v.removeAttribute("src"), c.v.load(), c.url && URL.revokeObjectURL(c.url), c.v.style.display = "none", c.state = "idle");
  }
  function clipsNear(t) {
    Object.entries(vids).forEach(([file, c]) => {
      const d = Math.min(...c.moves.map(({ m }) => t < m.a ? m.a - t : t > m.b ? t - m.b : 0));
      d < 2.4 ? loadClip(file) : d > 5 && unloadClip(file);
    });
  }
  function drawClips(t) {
    for (const file in vids) {
      const c = vids[file];
      let o = 0;
      if (c.state === "ready") for (const { m, rev, span } of c.moves) {
        const end = m.a + span * m.len;
        if (t > m.a + 5e-4 && t < end) {
          const p = ramp(t, m.a, m.a + span * m.len * 0.93);
          o = 1 - ramp(t, m.a + span * m.len * 0.93, end), c.want = clamp((rev ? 1 - p : p) * c.dur, 0, c.dur - 0.05), pump(c);
        }
      }
      setVis(c.wrap, o);
    }
  }
  function setVis(e, o) {
    e._o !== o && (e._o = o, e.style.opacity = o, e.style.visibility = o > 1e-3 ? "visible" : "hidden");
  }
  const scs = {}, pins = {};
  $$(".sc").forEach((s) => scs[s.dataset.s] = s);
  function pinSet(name) {
    const d = el("div", "ps", null, $("#pins"));
    return d.dataset.s = name, pins[name] = d, d;
  }
  function pin(set, html, x, y, cls, tag = "div") {
    const d = el(tag, cls, null, set);
    return d.innerHTML = html, d.style.left = x + "%", d.style.top = y + "%", d;
  }
  let S = Object.assign({}, { code: "FCO", dep: 15, ret: 22, pax: 1, flight: 0, cabin: "economy", seat: "27A", meal: null, wifi: !1, bag: !1, film: null, name: "", paid: !1, opt: "table" });
  try {
    Object.assign(S, JSON.parse(sessionStorage.getItem("ws") || "{}"));
  } catch {
  }
  const save = () => {
    try {
      sessionStorage.setItem("ws", JSON.stringify(S));
    } catch {
    }
  }, day = (n) => {
    const d = /* @__PURE__ */ new Date();
    return d.setDate(d.getDate() + n), d;
  }, dfmt = (n, long) => day(n).toLocaleDateString("en-GB", long ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short" }), hm = (m) => (m = (m % 1440 + 1440) % 1440, String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0")), mins = (s) => +s.slice(0, 2) * 60 + +s.slice(3), aed = (n) => "AED " + Math.round(n).toLocaleString("en-US"), fare = (cabin = S.cabin, flight = S.flight, code = S.code) => Math.round((D.CITIES[code].base + D.FLIGHTS[flight].add) * D.CABINS[cabin].mult / 10) * 10, extras = () => (S.wifi ? D.EXTRA.wifi : 0) + (S.bag ? D.EXTRA.bag : 0), totalFare = () => fare() * S.pax + extras(), seatObj = (id) => D.SEATS.find((q) => q.id === id);
  Object.values(D.DEFAULT_SEAT).forEach((id) => {
    seatObj(id).taken = !1;
  });
  function seatPos(q) {
    if (q.cabin === "first") return "Private suite";
    if (q.cabin === "business") return "Window \xB7 flat bed";
    const l = q.id.slice(-1);
    return l === "A" ? "Window \xB7 left" : l === "K" ? "Window \xB7 right" : "DG".includes(l) ? "Aisle" : "Middle";
  }
  function fixSeat() {
    const q = seatObj(S.seat);
    (!q || q.cabin !== S.cabin || q.taken) && (S.seat = D.DEFAULT_SEAT[S.cabin]);
  }
  function bind() {
    fixSeat();
    const c = D.CITIES[S.code], f = D.FLIGHTS[S.flight], cab = D.CABINS[S.cabin], q = seatObj(S.seat), dep = mins(f.dep), mealName = S.meal ? D.MEALS.find((m) => m.id === S.meal).short : null, bagKg = cab.bag + (S.bag ? 23 : 0), v = {
      city: c.city,
      code: S.code,
      depart: dfmt(S.dep),
      departLong: dfmt(S.dep, !0),
      ret: dfmt(S.ret),
      paxText: S.pax + (S.pax > 1 ? " adults" : " adult"),
      flightNo: f.no[S.code],
      dep: f.dep,
      arr: hm(dep + c.mins - 180),
      dur: c.dur,
      gate: f.gate,
      board: hm(dep - 40),
      cabinName: cab.name,
      cabinDeck: cab.name + " \xB7 " + cab.deck.toLowerCase(),
      deck: cab.deck,
      legroom: cab.legroom,
      fare: aed(fare()),
      total: aed(totalFare()),
      seat: S.seat,
      seatRow: S.seat.replace(/\D/g, ""),
      seatPos: seatPos(q),
      summary: [mealName, bagKg + " kg", S.wifi ? "Wi-Fi" : null, q.win ? "Window" : null].filter(Boolean).join(" \xB7 "),
      barLine: [S.seat, cab.name, mealName].filter(Boolean).join(" \xB7 "),
      stayText: "Stay in " + cab.name,
      paidEyebrow: S.paid ? "Paid \xB7 booking EK \xB7 7QK2LM" : "Not paid yet \xB7 booking EK \xB7 7QK2LM",
      paidHead: S.paid ? "You\u2019re<br>booked." : "Almost<br>there."
    };
    $$("[data-b]").forEach((e) => {
      const k2 = e.dataset.b;
      k2 in v && e._v !== v[k2] && (e._v = v[k2], e.innerHTML = v[k2]);
    }), $$("#cityChips .chip").forEach((b) => b.classList.toggle("on", b.dataset.code === S.code)), $$("#flightCards .fl").forEach((b, i) => {
      b.classList.toggle("on", i === S.flight);
      const ff = D.FLIGHTS[i], d0 = mins(ff.dep);
      b.innerHTML = `<small>${ff.no[S.code]} \xB7 non-stop \xB7 ${c.dur}</small><b>${ff.dep} \u2192 ${hm(d0 + c.mins - 180)}</b><span>${aed(fare("economy", i))}</span>`;
    }), $$("#cabinChips .chip, .tag[data-cabin]").forEach((b) => {
      b.classList.toggle("on", b.dataset.cabin === S.cabin);
      const s = $("small", b);
      s && (s.textContent = "from " + aed(fare(b.dataset.cabin)));
    }), $$(".st").forEach((b) => {
      const s = b._q;
      b.className = "st" + (s.cabin !== S.cabin ? " off" : s.taken ? " taken" : s.id === S.seat ? " mine" : "");
    }), $$(".tag[data-seat]").forEach((e) => e.firstChild.textContent = S.seat), $$("[data-up]").forEach((b) => {
      const k2 = b.dataset.up, diff = fare(k2) - fare();
      b.disabled = k2 === S.cabin, b.textContent = k2 === S.cabin ? "This is your cabin \u2713" : diff >= 0 ? `Upgrade \xB7 + ${aed(diff)}` : `Switch \xB7 \u2212 ${aed(-diff)}`;
    }), $$(".classes").forEach((w) => $$("button", w).forEach((b) => {
      $("small", b).textContent = "from " + aed(fare(b.dataset.c));
    }));
    const pn = $("#pname");
    document.activeElement !== pn && (pn.value = S.name), $("#pay").disabled = S.paid, S.paid && ($("#pay").innerHTML = "Paid \u2713"), $("#barAlt").style.display = S.cabin === "first" ? "none" : "";
    const k = S.cabin === "premium" ? "economy" : S.cabin;
    Object.entries(seatPl).forEach(([n, l]) => setVis(l.el, n === k || k === "economy" && n === S.meal ? 1 : 0)), drawHotspots(), drawOpt(), save(), dirty = !0;
  }
  function build() {
    const rail = $("#rail");
    HOLDS.filter((h) => h.ch).forEach((h) => {
      const b = el("button", null, null, rail);
      b.innerHTML = `<span>${h.ch}</span><i></i>`, b.dataset.go = h.name, b.title = h.ch;
    }), Object.entries(D.CITIES).forEach(([code, c]) => {
      const b = el("button", "chip", null, $("#cityChips"));
      b.textContent = c.city, b.dataset.code = code, b.onclick = () => {
        S.code = code, bind();
      };
    }), D.FLIGHTS.forEach((f, i) => {
      const b = el("button", "card fl", null, $("#flightCards"));
      b.onclick = () => {
        S.flight = i, bind();
      };
    }), Object.entries(D.CABINS).forEach(([k, c]) => {
      const b = el("button", "chip", null, $("#cabinChips"));
      b.innerHTML = `${c.name}<small></small>`, b.dataset.cabin = k, b.onclick = () => pickCabin(k);
    }), $$(".classes").forEach((w) => Object.entries(D.CABINS).forEach(([k, c]) => {
      const b = el("button", k === w.dataset.classes ? "on" : "", null, w);
      b.dataset.c = k, b.innerHTML = `${c.name}<small></small>`, b.onclick = () => goTo(k === "business" ? "business" : k === "first" ? "first" : "seat");
    }));
    let p = pinSet("shade");
    const g = pin(p, "", 50, 55, "grab");
    dragShade(g), p = pinSet("facts"), pin(p, "Wingspan<small>79.8 m</small>", 82.4, 71.4, "tag"), pin(p, "Length<small>72.7 m</small>", 69.9, 27.2, "tag"), pin(p, "Range<small>15,000 km</small>", 11.4, 84.2, "tag"), p = pinSet("flights"), p.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 100 56.25" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"><path d="M7 36.84 L23.5 35 M81 27.3 L87.3 26.44" stroke="#C9A45C" stroke-width=".28" stroke-dasharray=".25 .8" stroke-linecap="round" fill="none"/></svg>'), pin(p, "", 7, 65.5, "dotp"), pin(p, "", 87.3, 47, "dotp r"), pin(p, 'Dubai<small>DXB \xB7 <span data-b="dep">08:45</span></small>', 7, 67.5, "tag").style.transform = "translate(-50%,0)", pin(p, '<span data-b="city">Rome</span><small><span data-b="code">FCO</span> \xB7 <span data-b="arr">12:10</span></small>', 87.3, 44.6, "tag"), p = pinSet("cabin"), [["business", 49, 50.5], ["economy", 63, 47], ["first", 77.7, 43.3], ["premium", 68, 60]].forEach(([k, x, y]) => {
      const b = pin(p, `${D.CABINS[k].name}<small></small>`, x, y, "tag", "button");
      b.dataset.cabin = k, k === "premium" && (b.style.transform = "translate(-50%,0)"), b.onclick = () => pickCabin(k);
    }), p = pinSet("seatmap"), D.SEATS.forEach((q) => {
      const b = pin(p, "", q.x, q.y, "st", "button");
      b.style.width = q.w + "%", b.style.height = q.h * 16 / 9 + "%", b._q = q, b.title = q.id, b.setAttribute("aria-label", "Seat " + q.id), b.onclick = () => {
        q.taken || q.cabin !== S.cabin || (S.seat = q.id, bind());
      };
    }), p = pinSet("divein"), pin(p, "<span>27A</span><small>Your seat</small>", 31.7, 40.8, "tag").dataset.seat = 1, p = pinSet("thisway"), pin(p, "<span>27A</span><small>Your seat</small>", 33.1, 55.8, "tag").dataset.seat = 1, pinSet("seat"), [["table", "Meal"], ["screen", "Films"], ["bags", "Bags"], ["view", "View"]].forEach(([k, n]) => {
      const b = el("button", "chip", null, $("#optChips"));
      b.textContent = n, b.dataset.opt = k, b.onclick = () => {
        S.opt = k, bind();
      };
    });
  }
  function pickCabin(k) {
    S.cabin !== k && (S.cabin = k, fixSeat(), bind());
  }
  const OPT_LABEL = { table: ["Your table", "Choose your meal"], screen: ["ice entertainment", "6,500 channels"], bags: ["Baggage", ""], view: ["Your view", "Live route map"] };
  function drawHotspots() {
    const p = pins.seat, hs = D.HOTSPOTS[S.cabin];
    p.innerHTML = "", Object.entries(hs).forEach(([k, [x, y]]) => {
      const b = pin(p, "+", x, y, "hot" + (k === S.opt ? " on" : ""), "button");
      if (b.setAttribute("aria-label", OPT_LABEL[k][0]), b.onclick = () => {
        S.opt = k, bind();
      }, !small()) {
        const sub = k === "bags" ? D.CABINS[S.cabin].bag + " kg included" : OPT_LABEL[k][1];
        pin(p, `${OPT_LABEL[k][0]}<small>${sub}</small>`, x, y, "tag " + (x > 70 ? "sideL" : "side")).style.pointerEvents = "none";
      }
    }), $$("#optChips .chip").forEach((b) => b.classList.toggle("on", b.dataset.opt === S.opt));
  }
  function drawOpt() {
    const c = $("#optCard"), cab = D.CABINS[S.cabin];
    let h = "";
    if (S.opt === "table")
      h = '<div class="k">On your table</div><h4>Choose your meal</h4>' + D.MEALS.map((m) => `<button class="o${S.meal === m.id ? " on" : ""}" data-meal="${m.id}"><div>${m.name}<small>${m.sub}</small></div></button>`).join("") + `<button class="o sq${S.wifi ? " on" : ""}" data-x="wifi"><div>Wi-Fi, whole flight<small>Stream and message</small></div><u>+ ${aed(D.EXTRA.wifi)}</u></button>`;
    else if (S.opt === "screen")
      h = '<div class="k">On your screen</div><h4>Line up a film</h4>' + D.FILMS.map((f) => `<button class="o${S.film === f ? " on" : ""}" data-film="${f}"><div>${f}<small>Ready when you sit down</small></div></button>`).join("");
    else if (S.opt === "bags")
      h = `<div class="k">In the hold</div><h4>Your bags</h4><p>${cab.bag} kg of checked baggage is included in ${cab.name}.</p><button class="o sq${S.bag ? " on" : ""}" data-x="bag" style="margin-top:.8rem"><div>One more bag<small>23 kg</small></div><u>+ ${aed(D.EXTRA.bag)}</u></button>`;
    else {
      const q = seatObj(S.seat);
      h = `<div class="k">Out of your window</div><h4>Seat ${S.seat}</h4><p>${q.win ? "A window seat. Sunrise over the Gulf after take-off, and the Italian coast on the way down." : "Not a window seat. You can still change it before you pay."}</p><button class="o" data-go="seatmap" style="margin-top:.8rem"><div>Choose another seat<small>Back to the open cabin</small></div></button>`;
    }
    c._h !== h && (c._h = h, c.innerHTML = h);
  }
  $("#optCard").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    b && (b.dataset.meal ? (S.meal = S.meal === b.dataset.meal ? null : b.dataset.meal, bind()) : b.dataset.film ? (S.film = S.film === b.dataset.film ? null : b.dataset.film, bind(), S.film && toast(`\u201C${S.film}\u201D is lined up on your screen.`)) : b.dataset.x && (S[b.dataset.x] = !S[b.dataset.x], bind()));
  });
  const pop = $("#pop");
  function openPop(kind) {
    const B = $("#popB");
    let title = "";
    if (kind === "cities")
      title = "Where we fly", B.innerHTML = Object.entries(D.CITIES).map(([code, c]) => `<button class="o${code === S.code ? " on" : ""}" data-code="${code}"><div>${c.city}<small>${code} \xB7 ${c.dur} \xB7 ${c.km} km</small></div><u>from ${aed(fare("economy", 0, code))}</u></button>`).join("") + "<p>This concept flies from Dubai to Italy. More places can be added the same way.</p>", B.onclick = (e) => {
        const b = e.target.closest("[data-code]");
        b && (S.code = b.dataset.code, bind(), closePop(), (holdNear(tT).i > T.pass.i || holdNear(tT).i < T.search.i) && goTo("search"));
      };
    else if (kind === "depart" || kind === "return") {
      const isRet = kind === "return", min = isRet ? S.dep + 1 : 1, cur = isRet ? S.ret : S.dep;
      title = isRet ? "Coming back" : "Leaving on";
      const first = day(1), pad = (first.getDay() + 6) % 7;
      let h = '<div class="days">' + ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => `<button disabled><small>${d}</small></button>`).join("") + "<i></i>".repeat(pad);
      for (let n = 1; n <= 35 - pad; n++) {
        const d = day(n);
        h += `<button data-n="${n}" class="${n === cur ? "on" : ""}" ${n < min ? "disabled" : ""}><span>${d.getDate()}<small>${d.toLocaleDateString("en-GB", { month: "short" })}</small></span></button>`;
      }
      B.innerHTML = h + "</div>", B.onclick = (e) => {
        const b = e.target.closest("[data-n]");
        b && (isRet ? S.ret = +b.dataset.n : (S.dep = +b.dataset.n, S.ret <= S.dep && (S.ret = S.dep + 7)), bind(), closePop());
      };
    } else if (kind === "pax") {
      title = "Travellers";
      const draw = () => B.innerHTML = `<div class="step"><span>Adults</span><div><button data-d="-1" aria-label="One fewer">\u2212</button><span>${S.pax}</span><button data-d="1" aria-label="One more">+</button></div></div><p>Up to four people on one booking. Seats are kept together.</p>`;
      draw(), B.onclick = (e) => {
        const b = e.target.closest("[data-d]");
        b && (S.pax = clamp(S.pax + +b.dataset.d, 1, 4), bind(), draw());
      };
    }
    $("#popT").textContent = title, pop.classList.add("on"), pop.setAttribute("aria-hidden", "false");
  }
  function closePop() {
    pop.classList.remove("on"), pop.setAttribute("aria-hidden", "true");
  }
  pop.addEventListener("click", (e) => {
    e.target === pop && closePop();
  }), $("#popX").onclick = closePop;
  let toastT;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg, t.classList.add("on"), clearTimeout(toastT), toastT = setTimeout(() => t.classList.remove("on"), 3200);
  }
  const NOTES = { wallet: "This is a concept: nothing is charged and nothing is saved.", signup: "Sign-up is switched off on this concept site." };
  let vw = 0, vh = 0, W = 0, H = 0, pan = 0;
  const fxv = (h, p) => (Array.isArray(h.fx) ? lerp(h.fx[0], h.fx[1], p) : h.fx) + (h.name === "seatmap" ? pan : 0);
  function fxAt(t) {
    const s = segAt(t);
    if (s.kind === "hold") return fxv(s, (t - s.a) / s.len);
    const i = ORDER.indexOf(s);
    return lerp(fxv(ORDER[i - 1], 1), fxv(ORDER[i + 1], 0), eio((t - s.a) / s.len));
  }
  function measure() {
    vw = innerWidth, vh = $("#stage").clientHeight || innerHeight, vw / vh > 16 / 9 ? (W = vw, H = vw * 9 / 16) : (H = vh, W = vh * 16 / 9), cam.style.width = W + "px", cam.style.height = H + "px", $("#track").style.height = (total + 1) * vh + "px", dirty = !0;
  }
  let tT = 0, tS = 0, dirty = !0, lastHold = null, lastChk = 0;
  function render(t) {
    for (const l of L)
      if (l.manual || setVis(l.el, l.o(t)), l.tf && l.el._o > 0) {
        const s = l.tf(t);
        l._tf !== s && (l._tf = s, l.el.style.transform = s);
      }
    drawClips(t);
    for (const h2 of HOLDS) {
      const s = scs[h2.name], last = h2.i === HOLDS.length - 1, oin = h2.i === 0 ? 1 : ramp(t, h2.a - 0.16, h2.a - 0.02), oout = last ? 1 : 1 - ramp(t, h2.b + 0.02, h2.b + 0.16), o = Math.min(oin, oout);
      s && (setVis(s, o), o > 0 && (s.style.transform = `translate3d(0,${((1 - oin) * 22 - (1 - oout) * 16).toFixed(1)}px,0)`)), pins[h2.name] && setVis(pins[h2.name], o), h2.name === "welcome" && helloAt(o);
    }
    const x = clamp(vw / 2 - fxAt(t) * W, vw - W, 0), y = (vh - H) / 2;
    camX = x, camY = y, cam.style.transform = `translate3d(${Math.round(x * DPR) / DPR}px,${Math.round(y * DPR) / DPR}px,0)`;
    const h = holdNear(t);
    if (h !== lastHold) {
      lastHold = h, document.body.dataset.th = h.th, document.body.dataset.sb = SB.has(h.name) ? 1 : 0;
      const ch = [...HOLDS].reverse().find((q) => q.ch && q.i <= h.i);
      $$("#rail button").forEach((b) => b.classList.toggle("on", b.dataset.go === ch.name)), $("#bar").classList.toggle("on", ["seat", "business", "first"].includes(h.name)), soundScene(h);
    }
  }
  let lastNow = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - lastNow) / 1e3 || 0);
    lastNow = now, tS > M.push2.a - 2.5 && footInit(), foot.state === "ready" && tS > M.push2.a && footTick(dt);
    {
      tT = clamp((window.scrollY || 0) / vh, 0, total);
      const d = tT - tS;
      Math.abs(d) > 4e-4 ? (tS += d * 0.2, dirty = !0) : d && (tS = tT, dirty = !0);
    }
    dirty && (dirty = !1, render(tS)), now - lastChk > 300 && (lastChk = now, loadPlates(tS), clipsNear(tS), prefetch(), snapCheck(now));
  }
  const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 0.85, smoothWheel: !0 });
  let lastMove = 0, dir = 1, auto = !1, hands = !1;
  lenis.on("scroll", (e) => {
    lastMove = performance.now(), e.direction && (dir = e.direction);
  }), ["wheel", "touchstart", "pointerdown", "keydown"].forEach((ev) => addEventListener(ev, () => {
    auto = !1, ev !== "wheel" && ev !== "keydown" && (hands = !0);
  }, { passive: !0 })), ["touchend", "touchcancel", "pointerup", "pointercancel"].forEach((ev) => addEventListener(ev, () => {
    hands = !1, lastMove = performance.now();
  }, { passive: !0 }));
  const ease = (x) => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  function glide(t, dur) {
    auto = !0, lenis.scrollTo(t * vh, { duration: dur, easing: ease, onComplete: () => {
      auto = !1;
    } });
  }
  function snapCheck(now) {
    if (auto || hands || now - lastMove < 280 || pop.classList.contains("on")) return;
    const s = segAt(tT);
    if (s.kind !== "move") return;
    const i = ORDER.indexOf(s), p = (tT - s.a) / s.len, target = (dir >= 0 ? p > 0.1 : p > 0.9) ? ORDER[i + 1].a + 0.03 : ORDER[i - 1].b - 0.03;
    glide(target, clamp(Math.abs(target - tT) * 2.4, 0.5, 3.4));
  }
  function goTo(name) {
    const h = T[name];
    if (!h) return;
    closeMenu(), closePop();
    const target = h.a + Math.min(0.06, h.len * 0.2), dist = Math.abs(target - tT);
    if (!(dist < 0.02))
      if (dist > 4.2) {
        const v = $("#veil");
        v.classList.add("on"), auto = !0, setTimeout(() => {
          lenis.scrollTo(target * vh, { immediate: !0, force: !0 }), tT = tS = target, loadPlates(target), clipsNear(target), render(target), setTimeout(() => {
            v.classList.remove("on"), auto = !1;
          }, 260);
        }, 340);
      } else glide(target, clamp(dist * 2.4, 0.7, 9));
  }
  function tour() {
    closeMenu();
    const target = T.search.a + 0.05;
    if (tT >= target) return goTo("shade");
    auto = !0, lenis.scrollTo(target * vh, { duration: clamp((target - tT) * 2.7, 4, 30), easing: (x) => x, onComplete: () => {
      auto = !1;
    } });
  }
  addEventListener("keydown", (e) => {
    if (e.target.matches("input")) return;
    if (e.key === "Escape") {
      closePop(), closeMenu();
      return;
    }
    const down = ["ArrowDown", "PageDown", " "].includes(e.key), up = ["ArrowUp", "PageUp"].includes(e.key);
    if (!down && !up) return;
    e.preventDefault();
    const h = holdNear(tT), n = HOLDS[clamp(h.i + (down ? 1 : -1), 0, HOLDS.length - 1)];
    goTo(n.name);
  });
  function dragShade(g) {
    let y0 = null, s0 = 0;
    g.addEventListener("pointerdown", (e) => {
      y0 = e.clientY, s0 = scrollY, g.setPointerCapture(e.pointerId);
    }), g.addEventListener("pointermove", (e) => {
      y0 !== null && (lenis.scrollTo(Math.max(0, s0 + (y0 - e.clientY) * 2.6), { immediate: !0 }), dir = 1);
    }), ["pointerup", "pointercancel"].forEach((ev) => g.addEventListener(ev, () => {
      y0 = null;
    }));
  }
  (() => {
    let x0 = null, p0 = 0;
    const st = $("#stage");
    st.addEventListener("touchstart", (e) => {
      if (!small() || holdNear(tT).name !== "seatmap" || e.target.closest(".seatc,.legend")) {
        x0 = null;
        return;
      }
      x0 = e.touches[0].clientX, p0 = pan;
    }, { passive: !0 }), st.addEventListener("touchmove", (e) => {
      x0 !== null && (pan = clamp(p0 + (x0 - e.touches[0].clientX) / W, -0.3, 0.34), dirty = !0);
    }, { passive: !0 });
  })();
  let soundOn = !1, ac, hum, wind, helloState = "idle", helloSeen = !1;
  function helloLoad() {
    if (helloState !== "idle") return;
    helloState = "loading";
    const list = QUAL.clips.filter((f) => f === "-sd" || !QUAL.bad.has(f));
    let i = 0;
    const next = () => {
      if (i >= list.length) {
        helloState = "failed";
        return;
      }
      hello.src = `assets/film/hello${list[i++]}.mp4`, hello.load();
    };
    hello.addEventListener("loadedmetadata", () => {
      helloState = "ready", dirty = !0;
    }), hello.addEventListener("error", () => {
      helloState !== "failed" && (helloState = "loading", next());
    }), next();
  }
  hello.addEventListener("ended", () => {
    setVis(helloWrap, 0), $("#voiceT").textContent = soundOn ? "Hear her again" : "Hear her say it";
  });
  function helloPlay(withSound) {
    if (helloState !== "ready") return;
    hello.muted = !withSound, hello.volume = 0.85, hello.currentTime = 0;
    const p = hello.play();
    p && p.then(() => setVis(helloWrap, 1)).catch(() => {
      hello.muted = !0, hello.play().then(() => setVis(helloWrap, 1)).catch(() => {
      });
    });
  }
  function helloAt(o) {
    o > 0 && helloLoad(), o > 0.95 && !helloSeen && helloState === "ready" && (helloSeen = !0, helloPlay(soundOn)), o < 0.5 && helloSeen && (helloSeen = !1, hello.pause(), setVis(helloWrap, 0));
  }
  function noise(ctx) {
    const b = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), d = b.getChannelData(0);
    let l = 0;
    for (let i = 0; i < d.length; i++)
      l = l * 0.985 + (Math.random() * 2 - 1) * 0.08, d[i] = l;
    const s = ctx.createBufferSource();
    return s.buffer = b, s.loop = !0, s;
  }
  function soundScene(h) {
    if (!ac) return;
    const out = ["sky", "flyby", "facts", "search", "flights", "cabin", "seatmap", "footer"].includes(h.name), now = ac.currentTime;
    hum.gain.setTargetAtTime(soundOn ? out ? 0.25 : 0.9 : 0, now, 0.5), wind.gain.setTargetAtTime(soundOn && out ? 0.5 : 0, now, 0.5);
  }
  function setSound(on) {
    soundOn = on;
    const b = $("#snd");
    if (b.setAttribute("aria-pressed", on), $("span", b).textContent = on ? "Sound on" : "Sound off", on && !ac)
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const n1 = noise(ac), lp = ac.createBiquadFilter();
        lp.type = "lowpass", lp.frequency.value = 260, hum = ac.createGain(), hum.gain.value = 0, n1.connect(lp).connect(hum).connect(ac.destination), n1.start();
        const n2 = noise(ac), bp = ac.createBiquadFilter();
        bp.type = "bandpass", bp.frequency.value = 900, bp.Q.value = 0.4, wind = ac.createGain(), wind.gain.value = 0, n2.connect(bp).connect(wind).connect(ac.destination), n2.start();
      } catch {
        ac = null;
      }
    ac && (on && ac.resume(), soundScene(lastHold || HOLDS[0])), on || (hello.muted = !0);
  }
  $("#snd").onclick = () => setSound(!soundOn), $("#voice").onclick = () => {
    soundOn || setSound(!0), helloState === "ready" ? helloPlay(!0) : toast("Her voice is still loading. Try again in a moment.");
  };
  const menu = $("#menu");
  function closeMenu() {
    menu.classList.remove("on"), menu.setAttribute("aria-hidden", "true");
  }
  $("#menuBtn").onclick = () => {
    menu.classList.add("on"), menu.setAttribute("aria-hidden", "false");
  }, $("#menuClose").onclick = closeMenu, document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-go],[data-pop],[data-note],[data-up]");
    if (a) {
      if (a.dataset.go)
        e.preventDefault(), goTo(a.dataset.go);
      else if (a.dataset.pop)
        closeMenu(), openPop(a.dataset.pop);
      else if (a.dataset.note) toast(NOTES[a.dataset.note]);
      else if (a.dataset.up) {
        const k = a.dataset.up;
        S.cabin = k, fixSeat(), bind(), toast(`You are in ${D.CABINS[k].name} now. Your seat is ${S.seat}.`);
      }
    }
  }), $("#tour").onclick = tour, $("#tour2").onclick = () => goTo("shade"), $("#pname").addEventListener("input", (e) => {
    S.name = e.target.value, save();
  }), $("#pay").onclick = () => {
    const b = $("#pay");
    S.paid || (b.classList.add("busy"), b.innerHTML = "One moment\u2026", setTimeout(() => {
      b.classList.remove("busy"), S.paid = !0, bind(), goTo("booked"), toast("Sample payment complete. Nothing was charged.");
    }, 1300));
  }, (() => {
    const w = $(".bpw"), c = $("#bp");
    !w || matchMedia("(hover:none)").matches || (w.addEventListener("pointermove", (e) => {
      const r = w.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = `rotate(-2.5deg) rotateY(${x * 14}deg) rotateX(${-y * 12}deg)`;
    }), w.addEventListener("pointerleave", () => {
      c.style.transform = "";
    }));
  })(), setInterval(() => {
    const b = $$("#live b");
    !b.length || lastHold !== T.hero || (b[0].textContent = (4e4 + Math.round((Math.random() - 0.5) * 60)).toLocaleString("en-US"), b[1].textContent = 908 + Math.round(Math.random() * 8));
  }, 1400);
  function waitImg(l) {
    return new Promise((ok) => {
      if (l.img.dataset.src && (l.img.src = l.img.dataset.src, delete l.img.dataset.src), l.img.complete && l.img.naturalWidth) return ok();
      l.img.onload = l.img.onerror = ok;
    });
  }
  async function start() {
    build(), bind(), measure(), addEventListener("resize", measure);
    const bar = $("#load i b"), first = L.filter((l) => l.img && ["pl-shade", "pl-window"].includes(l.el.id));
    let done = 0;
    const tick = () => {
      bar.style.width = ++done / (first.length + 2) * 100 + "%";
    };
    await Promise.all([
      ...first.map((l) => waitImg(l).then(tick)),
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(tick),
      Promise.race([loadClip("shade"), new Promise((r) => setTimeout(r, 3500))]).then(tick)
    ]);
    const jump = qs.get("at");
    if (jump && T[jump]) {
      const t0 = T[jump].a + Math.min(0.06, T[jump].len * 0.2);
      scrollTo(0, t0 * vh), tT = tS = t0;
    }
    loadPlates(tS), clipsNear(tS), render(tS), $("#load").classList.add("off");
    const loop = (now) => {
      lenis.raf(now), frame(now), requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  "scrollRestoration" in history && (history.scrollRestoration = "manual"), window.__ws = { T, M, S: () => S, goTo, vids, total, at: () => tS, L, QUAL, got, set: (o) => {
    Object.assign(S, o), bind();
  } }, start();
})();
