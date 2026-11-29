// GoofGig #623 — Scan the Parcels
// A tiny everyday gig: Eight parcels ride the belt. Fire the scanner as each one passes under the red light.
registerGame({
  n: 623,
  title: "Scan the Parcels",
  desc: "Eight parcels ride the belt. Fire the scanner as each one passes under the red light — a scan too early is a scan wasted.",
  hint: "Tap to fire the <b>scanner</b> when a parcel is under the <b>red arch</b>. Dead center is a perfect scan.",
  grades: [
    ["Postmaster General", "Every parcel scanned dead center. The depot salutes you."],
    ["Express Courier", "Nearly flawless — one parcel slipped past the beam."],
    ["Steady Sorter", "Most parcels scanned. The mail keeps moving."],
    ["Belt Watcher", "You scanned a lot of air and a little cardboard."],
    ["Lost Parcel Office", "The parcels left without ever meeting the scanner."]
  ],
  thumb: function (g) {
    g.fillStyle = "#eef4fb"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#334155"; g.fillRect(0, 62, 300, 14);
    g.fillStyle = "#94a3b8";
    for (var i = 0; i < 6; i++) { g.beginPath(); g.arc(20 + i * 52, 69, 4, 0, 7); g.fill(); }
    // parcels on the belt
    var cols = ["#b45309", "#92400e", "#78350f"];
    for (var j = 0; j < 3; j++) {
      var px = 52 + j * 84;
      g.fillStyle = cols[j]; rr(g, px, 34, 46, 30, 3); g.fill();
      g.fillStyle = "#fde68a"; g.fillRect(px + 19, 34, 8, 30);
      g.fillStyle = "#fffbeb"; g.fillRect(px + 6, 42, 12, 12);
    }
    // scanner arch
    g.fillStyle = "#dc2626"; g.fillRect(196, 6, 8, 56); g.fillRect(236, 6, 8, 56); g.fillRect(196, 6, 48, 8);
    g.fillStyle = "#ef4444"; g.beginPath(); g.arc(220, 20, 6, 0, 7); g.fill();
    g.fillStyle = "rgba(239,68,68,.18)"; g.fillRect(206, 22, 28, 40);
    txt(g, "SCAN", 220, 4, 9, "#991b1b");
  },
  create: function (api) {
    var LIMIT = 24, TOTAL = 8, ARCH_X = 520, BELT_Y = 300;
    var t0 = -1, done = false;
    var parcels = [], nextSpawn = 0, spawned = 0;
    var scanned = 0, perfect = 0, missed = 0, empty = 0, points = 0;
    var flash = 0, flashTxt = "", flashCol = "#16a34a", cool = 0;
    var SPEEDS = [96, 104, 100, 110, 92, 106, 98, 102];
    var SIZES = [[52, 40], [60, 46], [46, 36], [64, 42], [50, 44], [58, 38], [48, 40], [62, 46]];
    var COLS = ["#b45309", "#92400e", "#78350f", "#a16207", "#7c2d12", "#854d0e", "#713f12", "#9a3412"];
    function el(now) { if (!isFinite(now)) now = 0; if (t0 < 0) t0 = now; return Math.max(0, now - t0); }
    function fin() {
      if (done) return; done = true;
      var score = clamp(Math.round(points / TOTAL), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Parcels scanned", value: scanned / TOTAL * 100, text: scanned + " / " + TOTAL, good: scanned >= 6 },
        { label: "Perfect scans", value: perfect / TOTAL * 100, text: perfect + " perfect", good: perfect >= 4 },
        { label: "Missed parcels", value: (TOTAL - missed) / TOTAL * 100, text: missed + " lost", good: missed === 0 },
        { label: "Empty scans", value: clamp((4 - empty) / 4 * 100, 0, 100), text: empty + " wasted", good: empty === 0 }
      ] });
    }
    function spawn(i) {
      parcels.push({ x: -70, w: SIZES[i][0], h: SIZES[i][1], col: COLS[i], v: SPEEDS[i], id: i, state: "ride" });
    }
    function fireScan() {
      if (done || cool > 0) return;
      cool = 0.35; audio();
      var best = null, bestD = 1e9;
      for (var i = 0; i < parcels.length; i++) {
        var p = parcels[i];
        if (p.state !== "ride") continue;
        var d = Math.abs(p.x - ARCH_X);
        if (d < bestD) { bestD = d; best = p; }
      }
      flash = 0.5;
      if (!best || bestD > 46) {
        empty++; flashTxt = "Nothing there!"; flashCol = "#dc2626"; sndBad(); return;
      }
      best.state = "scanned";
      var pts = bestD <= 14 ? 100 : (bestD <= 28 ? 80 : 55);
      points += pts; scanned++;
      if (pts === 100) { perfect++; flashTxt = "PERFECT!"; flashCol = "#16a34a"; sndGood(); }
      else if (pts === 80) { flashTxt = "Good scan"; flashCol = "#2563eb"; sndGood(); }
      else { flashTxt = "Edge scan"; flashCol = "#d97706"; sndGood(); }
    }
    return {
      status: function () {
        if (done) return "Shift over!";
        return "Scanned " + scanned + " / " + TOTAL + " · " + missed + " lost";
      },
      down: function (p, now) { el(now); fireScan(); },
      move: function (p, now) {},
      up: function (p, now) {},
      draw: function (g, dt, now) {
        var t = el(now);
        var dark = isDark();
        if (cool > 0) cool -= dt;
        if (flash > 0) flash -= dt;
        // spawn schedule
        while (spawned < TOTAL && t >= nextSpawn) { spawn(spawned); spawned++; nextSpawn += 1.9; }
        // move parcels, drop missed ones
        for (var i = 0; i < parcels.length; i++) {
          var p = parcels[i];
          if (p.state === "ride") {
            p.x += p.v * dt;
            if (p.x - p.w / 2 > 700) { p.state = "lost"; missed++; sndBad(); }
          }
        }
        var resolved = scanned + missed;
        // wall + floor
        g.fillStyle = dark ? "#1e293b" : "#eef4fb"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "rgba(255,255,255,.06)" : "rgba(255,255,255,.7)"; g.fillRect(0, BELT_Y + 46, W, H - BELT_Y - 46);
        // belt
        g.fillStyle = dark ? "#334155" : "#475569"; g.fillRect(0, BELT_Y + 18, W, 28);
        g.fillStyle = dark ? "#1e293b" : "#94a3b8";
        for (var r = 0; r < 12; r++) { g.beginPath(); g.arc(30 + r * 60, BELT_Y + 32, 6, 0, 7); g.fill(); }
        g.fillStyle = dark ? "#64748b" : "#cbd5e1"; g.fillRect(0, BELT_Y + 18, W, 4);
        // scanner arch
        var archGlow = flash > 0 ? flash : 0;
        g.fillStyle = "rgba(220,38,38,.10)"; g.fillRect(ARCH_X - 46, 60, 92, BELT_Y - 42);
        g.fillStyle = "#dc2626"; g.fillRect(ARCH_X - 46, 60, 10, BELT_Y - 42); g.fillRect(ARCH_X + 36, 60, 10, BELT_Y - 42);
        g.fillRect(ARCH_X - 46, 60, 92, 12);
        g.fillStyle = archGlow > 0 ? "#f87171" : "#ef4444";
        g.beginPath(); g.arc(ARCH_X, 78, 9, 0, 7); g.fill();
        if (archGlow > 0) {
          g.fillStyle = "rgba(239,68,68," + (archGlow * 0.5) + ")";
          g.fillRect(ARCH_X - 46, 72, 92, BELT_Y - 54);
        }
        txt(g, "SCANNER", ARCH_X, 52, 13, dark ? "#fca5a5" : "#991b1b");
        // parcels
        for (var j = 0; j < parcels.length; j++) {
          var q = parcels[j];
          if (q.state === "lost") continue;
          var qy = BELT_Y + 18 - q.h;
          g.fillStyle = q.col; rr(g, q.x - q.w / 2, qy, q.w, q.h, 4); g.fill();
          g.fillStyle = "#fde68a"; g.fillRect(q.x - 4, qy, 8, q.h);
          g.fillStyle = "#fffbeb"; g.fillRect(q.x - q.w / 2 + 6, qy + 6, 14, 12);
          g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 1;
          g.strokeRect(q.x - q.w / 2 + 6.5, qy + 6.5, 13, 11);
          if (q.state === "scanned") {
            g.strokeStyle = "#16a34a"; g.lineWidth = 3;
            g.beginPath(); g.arc(q.x, qy + q.h / 2, Math.max(q.w, q.h) / 2 + 8, 0, 7); g.stroke();
            g.fillStyle = "#16a34a"; txt(g, "✓", q.x + q.w / 2 + 2, qy - 4, 16, "#16a34a");
          }
        }
        // HUD
        var remain = Math.max(0, LIMIT - t);
        txt(g, "Time " + Math.ceil(remain) + "s", 90, 30, 18, dark ? "#e2e8f0" : "#334155");
        txt(g, "Scanned " + scanned + "/" + TOTAL, 360, 30, 18, dark ? "#e2e8f0" : "#334155");
        txt(g, "Lost " + missed, 620, 30, 18, missed > 0 ? "#dc2626" : (dark ? "#e2e8f0" : "#334155"));
        if (flash > 0) txt(g, flashTxt, ARCH_X, 140, 26, flashCol);
        if (!done && spawned === 0 && t < 1.2) txt(g, "Tap when a parcel is under the red arch!", W / 2, 400, 20, dark ? "#fca5a5" : "#991b1b");
        if (done) txt(g, "Shift over — see your score below!", W / 2, 400, 20, dark ? "#e2e8f0" : "#334155");
        // end conditions
        if (!done && resolved >= TOTAL) fin();
        if (!done && t >= LIMIT) fin();
      }
    };
  }
});
