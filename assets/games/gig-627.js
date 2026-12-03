// GoofGig #627 — Remember the List
// A tiny everyday gig: Memorize the list in 5 seconds, then grab every item off the shelves. No second chances.
registerGame({
  n: 627,
  title: "Remember the List",
  desc: "Memorize the list in 5 seconds, then grab every item off the shelves. No second chances.",
  hint: "Memorize the <b>5-item list</b> in 5 seconds, then tap those items on the shelves. Wrong grabs cost points!",
  grades: [
    ["List Legend", "Every item, zero wrong grabs. The supermarket should hire you."],
    ["Sharp Shopper", "Nearly perfect. One aisle over and you'd be employee of the month."],
    ["Decent Haul", "Most of the list made it home. The rest is still on aisle three."],
    ["Forgetful Basket", "Half the list, half the glory. The milk is judging you."],
    ["Left the List at Home", "The shelves won this round. Bring a pen next time."]
  ],
  thumb: function (g) {
    g.fillStyle = "#fde68a"; g.fillRect(0, 0, 300, 92);
    // paper list
    g.fillStyle = "#ffffff"; rr(g, 12, 10, 110, 72, 6); g.fill();
    g.strokeStyle = "#94a3b8"; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = "#dc2626"; g.fillRect(22, 22, 8, 8);
    g.fillStyle = "#16a34a"; g.fillRect(22, 40, 8, 8);
    g.fillStyle = "#d97706"; g.fillRect(22, 58, 8, 8);
    g.fillStyle = "#94a3b8";
    g.fillRect(36, 24, 66, 4); g.fillRect(36, 42, 54, 4); g.fillRect(36, 60, 72, 4);
    // shelf items
    g.fillStyle = "#b45309"; g.fillRect(140, 66, 148, 6);
    g.fillStyle = "#ef4444"; g.beginPath(); g.arc(165, 50, 13, 0, 7); g.fill();
    g.fillStyle = "#f8fafc"; g.fillRect(200, 34, 22, 30);
    g.fillStyle = "#2563eb"; g.fillRect(200, 34, 22, 8);
    g.fillStyle = "#f59e0b"; g.beginPath(); g.moveTo(252, 62); g.lineTo(262, 34); g.lineTo(272, 62); g.closePath(); g.fill();
    g.fillStyle = "#16a34a"; g.beginPath(); g.arc(262, 32, 6, 0, 7); g.fill();
    // check mark on the apple
    g.strokeStyle = "#16a34a"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(156, 42); g.lineTo(163, 50); g.lineTo(176, 34); g.stroke();
    txt(g, "5 items!", 150, 14, 13, "#92400e");
  },
  create: function (api) {
    var MEMO = 5, LIMIT = 25;
    var t0 = -1, done = false;
    var KINDS = ["milk", "bread", "apple", "fish", "flower", "egg", "cheese", "carrot", "cup", "sock", "book", "key"];
    var NAMES = { milk: "Milk", bread: "Bread", apple: "Apple", fish: "Fish", flower: "Flowers", egg: "Eggs", cheese: "Cheese", carrot: "Carrots", cup: "Mug", sock: "Socks", book: "Book", key: "Keys" };
    var targets = [], shelf = [], picked = {}, correct = 0, wrong = 0, early = false, timeLeftAtEnd = 0;
    // shuffle a copy of KINDS, take 5 targets, shelf = all 12 shuffled
    var bag = KINDS.slice();
    for (var i = bag.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = bag[i]; bag[i] = bag[j]; bag[j] = tmp; }
    targets = bag.slice(0, 5);
    shelf = bag.slice();
    function el(now) { if (!isFinite(now)) now = 0; if (t0 < 0) t0 = now; return Math.max(0, now - t0); }
    function isTarget(k) { for (var i = 0; i < targets.length; i++) if (targets[i] === k) return true; return false; }
    function cellPos(idx) {
      var col = idx % 4, row = Math.floor(idx / 4);
      return { x: 60 + 75 + col * 150, y: 110 + 45 + row * 92 };
    }
    function fin(score, rows) {
      if (done) return; done = true;
      score = clamp(Math.round(score), 0, 100); if (!isFinite(score)) score = 0;
      api.finish({ score: score, rows: rows });
    }
    function finishAll() {
      var bonus = early ? Math.round(timeLeftAtEnd) : 0;
      var score = correct * 16 - wrong * 6 + bonus;
      fin(score, [
        { label: "Items found", value: correct * 20, text: correct + " of 5 on the list", good: correct >= 4 },
        { label: "Wrong grabs", value: clamp(100 - wrong * 25, 0, 100), text: wrong === 0 ? "No wrong grabs" : wrong + " wrong grab" + (wrong > 1 ? "s" : ""), good: wrong === 0 },
        { label: "Time to spare", value: early ? clamp(Math.round(timeLeftAtEnd / 20 * 100), 0, 100) : 0, text: early ? Math.ceil(timeLeftAtEnd) + "s left on the clock" : "The clock ran out", good: early && timeLeftAtEnd >= 5 }
      ]);
    }
    function drawItem(g, kind, x, y, s) {
      var u = s / 26;
      if (kind === "milk") {
        g.fillStyle = "#f8fafc"; rr(g, x - 11 * u, y - 12 * u, 22 * u, 24 * u, 2); g.fill();
        g.fillStyle = "#2563eb"; g.fillRect(x - 11 * u, y - 12 * u, 22 * u, 7 * u);
        g.fillStyle = "#93c5fd"; g.fillRect(x - 6 * u, y + 2 * u, 12 * u, 6 * u);
      } else if (kind === "bread") {
        g.fillStyle = "#d97706"; rr(g, x - 14 * u, y - 9 * u, 28 * u, 18 * u, 8); g.fill();
        g.strokeStyle = "#92400e"; g.lineWidth = 2 * u;
        g.beginPath(); g.moveTo(x - 6 * u, y - 5 * u); g.lineTo(x - 2 * u, y + 5 * u); g.stroke();
        g.beginPath(); g.moveTo(x + 2 * u, y - 5 * u); g.lineTo(x + 6 * u, y + 5 * u); g.stroke();
      } else if (kind === "apple") {
        g.fillStyle = "#dc2626"; g.beginPath(); g.arc(x, y + 2 * u, 12 * u, 0, 7); g.fill();
        g.strokeStyle = "#78350f"; g.lineWidth = 2.5 * u;
        g.beginPath(); g.moveTo(x, y - 9 * u); g.lineTo(x + 2 * u, y - 14 * u); g.stroke();
        g.fillStyle = "#16a34a"; g.beginPath(); g.ellipse(x + 7 * u, y - 10 * u, 6 * u, 3.5 * u, -0.5, 0, 7); g.fill();
      } else if (kind === "fish") {
        g.fillStyle = "#38bdf8";
        g.beginPath(); g.ellipse(x, y, 13 * u, 8 * u, 0, 0, 7); g.fill();
        g.beginPath(); g.moveTo(x - 11 * u, y); g.lineTo(x - 21 * u, y - 8 * u); g.lineTo(x - 21 * u, y + 8 * u); g.closePath(); g.fill();
        g.fillStyle = "#0f172a"; g.beginPath(); g.arc(x + 7 * u, y - 2 * u, 1.8 * u, 0, 7); g.fill();
      } else if (kind === "flower") {
        g.strokeStyle = "#16a34a"; g.lineWidth = 2.5 * u;
        g.beginPath(); g.moveTo(x, y + 4 * u); g.lineTo(x, y + 14 * u); g.stroke();
        g.fillStyle = "#ec4899";
        for (var p = 0; p < 5; p++) {
          var a = p * 1.2566 - 1.5708;
          g.beginPath(); g.arc(x + Math.cos(a) * 8 * u, y - 2 * u + Math.sin(a) * 8 * u, 5 * u, 0, 7); g.fill();
        }
        g.fillStyle = "#facc15"; g.beginPath(); g.arc(x, y - 2 * u, 5 * u, 0, 7); g.fill();
      } else if (kind === "egg") {
        g.fillStyle = "#fef3c7"; g.beginPath(); g.ellipse(x, y, 11 * u, 13 * u, 0, 0, 7); g.fill();
        g.fillStyle = "#f59e0b"; g.beginPath(); g.arc(x, y + 2 * u, 5.5 * u, 0, 7); g.fill();
      } else if (kind === "cheese") {
        g.fillStyle = "#facc15";
        g.beginPath(); g.moveTo(x - 14 * u, y + 9 * u); g.lineTo(x + 14 * u, y + 9 * u); g.lineTo(x + 14 * u, y - 7 * u); g.closePath(); g.fill();
        g.fillStyle = "#eab308";
        g.beginPath(); g.arc(x - 4 * u, y + 3 * u, 2.5 * u, 0, 7); g.fill();
        g.beginPath(); g.arc(x + 6 * u, y + 4 * u, 2 * u, 0, 7); g.fill();
      } else if (kind === "carrot") {
        g.fillStyle = "#16a34a";
        g.beginPath(); g.moveTo(x, y - 12 * u); g.lineTo(x - 6 * u, y - 20 * u); g.lineTo(x - 1 * u, y - 12 * u); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(x, y - 12 * u); g.lineTo(x + 6 * u, y - 20 * u); g.lineTo(x + 1 * u, y - 12 * u); g.closePath(); g.fill();
        g.fillStyle = "#f97316";
        g.beginPath(); g.moveTo(x - 8 * u, y - 10 * u); g.lineTo(x + 8 * u, y - 10 * u); g.lineTo(x, y + 14 * u); g.closePath(); g.fill();
      } else if (kind === "cup") {
        g.fillStyle = "#2563eb"; rr(g, x - 10 * u, y - 10 * u, 20 * u, 20 * u, 3); g.fill();
        g.strokeStyle = "#2563eb"; g.lineWidth = 3 * u;
        g.beginPath(); g.arc(x + 13 * u, y, 6 * u, -1.4, 1.4); g.stroke();
        g.fillStyle = "#f8fafc"; g.fillRect(x - 6 * u, y - 2 * u, 12 * u, 3 * u);
      } else if (kind === "sock") {
        g.fillStyle = "#16a34a"; rr(g, x - 8 * u, y - 14 * u, 13 * u, 22 * u, 4); g.fill();
        g.fillStyle = "#22c55e"; rr(g, x - 8 * u, y + 2 * u, 20 * u, 9 * u, 4); g.fill();
        g.fillStyle = "#f8fafc"; g.fillRect(x - 8 * u, y - 14 * u, 13 * u, 4 * u);
      } else if (kind === "book") {
        g.fillStyle = "#dc2626"; rr(g, x - 11 * u, y - 13 * u, 22 * u, 26 * u, 2); g.fill();
        g.fillStyle = "#f8fafc"; g.fillRect(x - 7 * u, y - 9 * u, 14 * u, 3 * u);
        g.fillRect(x - 7 * u, y - 3 * u, 14 * u, 3 * u);
        g.fillRect(x - 7 * u, y + 3 * u, 10 * u, 3 * u);
      } else if (kind === "key") {
        g.strokeStyle = "#d97706"; g.lineWidth = 4 * u;
        g.beginPath(); g.arc(x - 6 * u, y - 6 * u, 7 * u, 0, 7); g.stroke();
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + 13 * u, y + 13 * u); g.stroke();
        g.beginPath(); g.moveTo(x + 9 * u, y + 9 * u); g.lineTo(x + 13 * u, y + 5 * u); g.stroke();
        g.beginPath(); g.moveTo(x + 12 * u, y + 12 * u); g.lineTo(x + 16 * u, y + 8 * u); g.stroke();
      }
    }
    return {
      status: function () {
        if (done) return correct === 5 ? "Full basket! Every item from the list." : "Time's up — the list wins this round.";
        return correct + " of 5 found — tap the items that were on the list!";
      },
      down: function (p, now) {
        var t = el(now);
        if (done || !p || t < MEMO) return;
        for (var i = 0; i < shelf.length; i++) {
          var pos = cellPos(i), k = shelf[i];
          if (picked[k]) continue;
          if (dist(p.x, p.y, pos.x, pos.y) < 58) {
            if (isTarget(k)) {
              picked[k] = "good"; correct++; sndGood();
              if (correct === 5) { early = true; timeLeftAtEnd = Math.max(0, LIMIT - t); finishAll(); }
            } else {
              picked[k] = "bad"; wrong++; sndBad();
            }
            return;
          }
        }
      },
      move: function (p, now) {},
      up: function (p, now) {},
      draw: function (g, dt, now) {
        var dark = isDark();
        var t = el(now);
        if (!done && t >= LIMIT) { timeLeftAtEnd = 0; early = false; finishAll(); }
        if (done) t = Math.min(t, LIMIT);
        var timeLeft = Math.max(0, LIMIT - t);
        // ---- background: shop ----
        g.fillStyle = dark ? "#1e293b" : "#fef9c3"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#334155" : "#fde68a"; g.fillRect(0, 396, W, 44);
        // ---- HUD ----
        g.fillStyle = dark ? "#0f172a" : "#ffffff"; rr(g, 14, 12, 330, 30, 8); g.fill();
        txt(g, correct + " / 5 found   •   " + wrong + " wrong", 179, 28, 15, dark ? "#f8fafc" : "#0f172a");
        txt(g, Math.ceil(timeLeft) + "s", 360, 30, 20, dark ? "#f8fafc" : "#0f172a");
        g.fillStyle = dark ? "#334155" : "#e2e8f0"; rr(g, 250, 44, 220, 8, 4); g.fill();
        g.fillStyle = timeLeft <= 5 ? "#dc2626" : "#16a34a"; rr(g, 250, 44, 220 * (timeLeft / LIMIT), 8, 4); g.fill();
        if (t < MEMO) {
          // ---- memorize phase: the paper list ----
          txt(g, "MEMORIZE THE LIST!", 360, 78, 22, dark ? "#fde68a" : "#92400e");
          g.fillStyle = dark ? "#f8fafc" : "#ffffff"; rr(g, 220, 96, 280, 260, 10); g.fill();
          g.strokeStyle = dark ? "#64748b" : "#94a3b8"; g.lineWidth = 2; g.stroke();
          txt(g, "REMEMBER THE LIST", 360, 122, 17, dark ? "#0f172a" : "#1e293b");
          g.strokeStyle = "#f59e0b"; g.lineWidth = 2;
          g.beginPath(); g.moveTo(240, 138); g.lineTo(480, 138); g.stroke();
          for (var li = 0; li < targets.length; li++) {
            var ly = 168 + li * 36;
            drawItem(g, targets[li], 268, ly, 26);
            txt(g, NAMES[targets[li]], 330, ly, 19, dark ? "#0f172a" : "#1e293b");
            g.fillStyle = "#94a3b8"; g.fillRect(400, ly - 1, 60, 3);
          }
          var memoLeft = Math.max(0, MEMO - t);
          g.fillStyle = dark ? "#334155" : "#e2e8f0"; rr(g, 260, 372, 200, 8, 4); g.fill();
          g.fillStyle = "#f59e0b"; rr(g, 260, 372, 200 * (memoLeft / MEMO), 8, 4); g.fill();
          txt(g, "The list hides in " + Math.ceil(memoLeft) + "s — remember all 5!", 360, 402, 16, dark ? "#fde68a" : "#92400e");
        } else {
          // ---- grab phase: the shelves ----
          txt(g, "Find the 5 items from the list!", 360, 74, 18, dark ? "#fde68a" : "#92400e");
          for (var si = 0; si < shelf.length; si++) {
            var pos = cellPos(si), k = shelf[si];
            g.fillStyle = dark ? "#0f172a" : "#ffffff"; rr(g, pos.x - 66, pos.y - 40, 132, 80, 10); g.fill();
            g.strokeStyle = picked[k] === "good" ? "#16a34a" : (picked[k] === "bad" ? "#dc2626" : (dark ? "#475569" : "#cbd5e1"));
            g.lineWidth = picked[k] ? 3 : 1.5; g.stroke();
            drawItem(g, k, pos.x, pos.y - 6, 34);
            if (picked[k] === "good") {
              g.strokeStyle = "#16a34a"; g.lineWidth = 4;
              g.beginPath(); g.moveTo(pos.x - 12, pos.y + 24); g.lineTo(pos.x - 3, pos.y + 32); g.lineTo(pos.x + 14, pos.y + 14); g.stroke();
            } else if (picked[k] === "bad") {
              g.strokeStyle = "#dc2626"; g.lineWidth = 4;
              g.beginPath(); g.moveTo(pos.x - 10, pos.y + 16); g.lineTo(pos.x + 10, pos.y + 32); g.stroke();
              g.beginPath(); g.moveTo(pos.x + 10, pos.y + 16); g.lineTo(pos.x - 10, pos.y + 32); g.stroke();
            }
          }
          // shelf boards
          g.fillStyle = dark ? "#78350f" : "#b45309";
          for (var r = 0; r < 3; r++) g.fillRect(40, 148 + r * 92, 640, 6);
          if (done) {
            txt(g, correct === 5 ? "Full basket! Every item from the list." : "Time's up! You found " + correct + " of 5.", 360, 402, 20, dark ? "#fde68a" : "#92400e");
          } else if (t < MEMO + 2) {
            txt(g, "The list is gone — trust your memory!", 360, 402, 16, dark ? "#cbd5e1" : "#475569");
          }
        }
      }
    };
  }
});
