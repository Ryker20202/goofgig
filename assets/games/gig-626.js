// GoofGig #626 — Fold the Fitted Sheet
// A tiny everyday gig: Four elastic corners, one very smug sheet. Drag each corner onto its dotted spot before the buzzer.
registerGame({
  n: 626,
  title: "Fold the Fitted Sheet",
  desc: "Four elastic corners, one very smug sheet. Drag each corner onto its dotted spot before the buzzer.",
  hint: "Press and <b>drag a corner</b> onto its dotted outline. Release close to the centre for a perfect fold!",
  grades: [
    ["Sheet Whisperer", "Four corners, four perfect folds. The fitted sheet has finally met its match."],
    ["Laundry Legend", "Nearly flat, nearly flawless. The linen cupboard salutes you."],
    ["Neat Enough", "Mostly folded, mostly flat. It fits on the shelf, and that is what counts."],
    ["Wrinkle Wrangler", "Some corners folded, some corners fought back. The sheet is winning on points."],
    ["Sheet 1, You 0", "The fitted sheet remains undefeated. It is laughing in elastic."]
  ],
  thumb: function (g) {
    g.fillStyle = "#fde68a"; g.fillRect(0, 0, 300, 92);
    g.fillStyle = "#93c5fd"; rr(g, 40, 14, 220, 64, 10); g.fill();
    g.fillStyle = "#bfdbfe";
    for (var i = 0; i < 6; i++) {
      g.beginPath(); g.arc(70 + i * 34, 34, 4, 0, 7); g.fill();
      g.beginPath(); g.arc(70 + i * 34, 58, 4, 0, 7); g.fill();
    }
    // one folded corner
    g.fillStyle = "#3b82f6"; rr(g, 216, 14, 44, 30, 8); g.fill();
    g.fillStyle = "#1d4ed8"; g.fillRect(216, 40, 44, 4);
    // dashed target outlines
    g.strokeStyle = "#1e40af"; g.lineWidth = 2; g.setLineDash([5, 4]);
    g.beginPath(); g.arc(62, 30, 12, 0, 7); g.stroke();
    g.beginPath(); g.arc(62, 62, 12, 0, 7); g.stroke();
    g.beginPath(); g.arc(238, 62, 12, 0, 7); g.stroke();
    g.setLineDash([]);
    g.fillStyle = "#f59e0b";
    g.beginPath(); g.arc(62, 30, 7, 0, 7); g.fill();
    g.beginPath(); g.arc(62, 62, 7, 0, 7); g.fill();
    g.beginPath(); g.arc(238, 62, 7, 0, 7); g.fill();
  },
  create: function (api) {
    var LIMIT = 20;
    var t0 = -1, done = false;
    var grabbed = -1, gx = 0, gy = 0;
    var bestMiss = 999, folds = 0;
    // corners: start positions around the sheet, targets on the folded pile
    var corners = [
      { sx: 130, sy: 130, tx: 250, ty: 210, folded: false, pts: 0, wob: 0 },
      { sx: 590, sy: 130, tx: 470, ty: 210, folded: false, pts: 0, wob: 2 },
      { sx: 130, sy: 350, tx: 250, ty: 330, folded: false, pts: 0, wob: 4 },
      { sx: 590, sy: 350, tx: 470, ty: 330, folded: false, pts: 0, wob: 1 }
    ];
    function el(now) { if (!isFinite(now)) now = 0; if (t0 < 0) t0 = now; return Math.max(0, now - t0); }
    function fin(score, rows) {
      if (done) return; done = true;
      score = clamp(Math.round(score), 0, 100); if (!isFinite(score)) score = 0;
      api.finish({ score: score, rows: rows });
    }
    function finishAll() {
      var total = 0;
      for (var i = 0; i < corners.length; i++) total += corners[i].pts;
      if (bestMiss === 999) bestMiss = 60;
      var acc = clamp(Math.round(100 - bestMiss * 1.6), 0, 100);
      fin(total, [
        { label: "Corners folded", value: folds * 25, text: folds + " of 4 corners", good: folds >= 3 },
        { label: "Best fold", value: acc, text: bestMiss.toFixed(0) + " px off the mark", good: bestMiss <= 12 },
        { label: "Fold points", value: total, text: total + " of 100 points", good: total >= 70 }
      ]);
    }
    function cornerAt(x, y) {
      var best = -1, bd = 48;
      for (var i = 0; i < corners.length; i++) {
        if (corners[i].folded) continue;
        var d = dist(x, y, corners[i].sx, corners[i].sy);
        if (d < bd) { bd = d; best = i; }
      }
      return best;
    }
    return {
      status: function () {
        if (done) return folds === 4 ? "Beautifully folded. The shelf will never know." : "Time's up — the sheet is still mostly a burrito.";
        return folds + " of 4 corners folded — drag a corner onto its dotted outline!";
      },
      down: function (p, now) {
        el(now);
        if (done || !p) return;
        var i = cornerAt(p.x, p.y);
        if (i >= 0) { grabbed = i; gx = p.x; gy = p.y; blip(); }
      },
      move: function (p, now) {
        if (grabbed < 0 || done || !p) return;
        gx = clamp(p.x, 20, W - 20);
        gy = clamp(p.y, 20, H - 20);
      },
      up: function (p, now) {
        if (grabbed < 0 || done) { grabbed = -1; return; }
        var c = corners[grabbed];
        var d = dist(gx, gy, c.tx, c.ty);
        if (d <= 30) {
          c.folded = true;
          c.pts = d <= 10 ? 25 : (d <= 20 ? 20 : 14);
          if (d < bestMiss) bestMiss = d;
          folds++;
          sndGood();
          if (folds === 4) finishAll();
        } else {
          sndBad();
        }
        grabbed = -1;
      },
      draw: function (g, dt, now) {
        var dark = isDark();
        var t = el(now);
        if (!done && t >= LIMIT) finishAll();
        if (done) t = Math.min(t, LIMIT);
        var timeLeft = Math.max(0, LIMIT - t);
        // ---- background: bedroom floor + bed ----
        g.fillStyle = dark ? "#1e293b" : "#fef3c7"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#334155" : "#fde68a"; g.fillRect(0, 360, W, 80);
        // bed frame
        g.fillStyle = dark ? "#78350f" : "#b45309"; rr(g, 70, 96, 580, 300, 14); g.fill();
        g.fillStyle = dark ? "#92400e" : "#d97706"; rr(g, 70, 96, 580, 26, 14); g.fill();
        // mattress
        g.fillStyle = dark ? "#e2e8f0" : "#ffffff"; rr(g, 84, 118, 552, 264, 10); g.fill();
        // ---- the sheet ----
        g.fillStyle = dark ? "#1d4ed8" : "#93c5fd"; rr(g, 100, 130, 520, 240, 12); g.fill();
        g.fillStyle = dark ? "#3b82f6" : "#bfdbfe";
        for (var dx = 140; dx <= 580; dx += 44) {
          for (var dy = 160; dy <= 340; dy += 44) {
            g.beginPath(); g.arc(dx, dy, 4, 0, 7); g.fill();
          }
        }
        // fold targets (dashed outlines on the folded pile)
        for (var i = 0; i < corners.length; i++) {
          var c = corners[i];
          g.strokeStyle = c.folded ? "#16a34a" : (dark ? "#fbbf24" : "#1e40af");
          g.lineWidth = 2.5; g.setLineDash(c.folded ? [] : [6, 5]);
          g.beginPath(); g.arc(c.tx, c.ty, 24, 0, 7); g.stroke();
          g.setLineDash([]);
          if (c.folded) {
            g.fillStyle = dark ? "#2563eb" : "#3b82f6";
            rr(g, c.tx - 22, c.ty - 18, 44, 36, 8); g.fill();
            g.fillStyle = dark ? "#1e40af" : "#1d4ed8"; g.fillRect(c.tx - 22, c.ty + 12, 44, 6);
            txt(g, "OK", c.tx, c.ty, 13, "#ffffff");
          }
        }
        // ---- corners (elastic tabs) ----
        for (var j = 0; j < corners.length; j++) {
          var cc = corners[j];
          if (cc.folded) continue;
          var cx = cc.sx, cy = cc.sy;
          if (grabbed === j) { cx = gx; cy = gy; }
          else { cx += Math.sin(t * 1.8 + cc.wob) * 3; cy += Math.cos(t * 1.5 + cc.wob) * 2; }
          // elastic band from sheet edge to corner
          g.strokeStyle = dark ? "#60a5fa" : "#2563eb"; g.lineWidth = 4;
          g.beginPath(); g.moveTo(clamp(cc.sx, 100, 620), clamp(cc.sy, 130, 370)); g.lineTo(cx, cy); g.stroke();
          // corner tab
          g.fillStyle = grabbed === j ? "#f59e0b" : "#fbbf24";
          g.beginPath(); g.arc(cx, cy, 20, 0, 7); g.fill();
          g.fillStyle = "#92400e";
          g.beginPath(); g.arc(cx, cy, 12, 0, 7); g.fill();
          g.fillStyle = "#fde68a";
          g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
          if (grabbed === j) {
            // guide line to target
            g.strokeStyle = "#f59e0b"; g.lineWidth = 2; g.setLineDash([4, 4]);
            g.beginPath(); g.moveTo(cx, cy); g.lineTo(cc.tx, cc.ty); g.stroke();
            g.setLineDash([]);
            txt(g, dist(cx, cy, cc.tx, cc.ty).toFixed(0) + " px", cx, cy - 30, 13, dark ? "#fde68a" : "#92400e");
          }
        }
        // ---- HUD ----
        g.fillStyle = dark ? "#0f172a" : "#ffffff"; rr(g, 14, 12, 240, 30, 8); g.fill();
        txt(g, folds + " / 4 corners folded", 134, 28, 15, dark ? "#f8fafc" : "#0f172a");
        txt(g, Math.ceil(timeLeft) + "s", 360, 30, 20, dark ? "#f8fafc" : "#0f172a");
        g.fillStyle = dark ? "#334155" : "#e2e8f0"; rr(g, 250, 44, 220, 8, 4); g.fill();
        g.fillStyle = timeLeft <= 5 ? "#dc2626" : "#2563eb"; rr(g, 250, 44, 220 * (timeLeft / LIMIT), 8, 4); g.fill();
        txt(g, "drag a corner onto its dotted spot — closer is better", 360, 70, 13, dark ? "#cbd5e1" : "#475569");
        if (grabbed < 0 && t < 3 && !done) {
          txt(g, "Grab a yellow corner and drag it to its dotted spot!", 360, 402, 18, dark ? "#fde68a" : "#92400e");
        }
        if (done) {
          txt(g, folds === 4 ? "Perfectly folded. Frame it." : "Time's up! The sheet wins this round.", 360, 402, 20, dark ? "#fde68a" : "#92400e");
        }
      }
    };
  }
});
