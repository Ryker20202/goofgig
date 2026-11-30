// GoofGig #624 — Guide the Ladybug
// A tiny everyday gig: Steer the ladybug across the leaf. Sip every dewdrop, dodge the spiders.
registerGame({
  n: 624,
  title: "Guide the Ladybug",
  desc: "Steer the ladybug across the leaf. Sip every dewdrop, dodge the spiders, and don't dawdle.",
  hint: "Move your pointer to steer the <b>ladybug</b>. Sip every <b>dewdrop</b>, dodge the <b>spiders</b>.",
  grades: [
    ["Leaf Royalty", "Every dewdrop sipped, not a single spider met. The leaf is yours."],
    ["Dew Sommelier", "A refined palate and quick feet — nearly flawless."],
    ["Steady Crawler", "Most dewdrops sipped, a few spiders said hello."],
    ["Wobbly Wanderer", "You found the dewdrops eventually. So did the spiders."],
    ["Spider Snack", "The spiders had a lovely afternoon. You were the menu."]
  ],
  thumb: function (g) {
    g.fillStyle = "#dcfce7"; g.fillRect(0, 0, 300, 92);
    // leaf
    g.fillStyle = "#22c55e";
    g.beginPath(); g.ellipse(150, 52, 132, 40, 0, 0, 7); g.fill();
    g.strokeStyle = "#16a34a"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(24, 52); g.lineTo(276, 52); g.stroke();
    // dewdrops
    var drops = [[60, 34], [110, 66], [190, 30], [240, 66]];
    for (var i = 0; i < drops.length; i++) {
      g.fillStyle = "#bae6fd";
      g.beginPath(); g.arc(drops[i][0], drops[i][1], 7, 0, 7); g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(drops[i][0] - 2, drops[i][1] - 2, 2, 0, 7); g.fill();
    }
    // ladybug
    g.fillStyle = "#dc2626";
    g.beginPath(); g.arc(150, 48, 14, 0, 7); g.fill();
    g.fillStyle = "#111827";
    g.beginPath(); g.arc(150, 36, 6, 0, 7); g.fill();
    g.fillStyle = "#111827";
    g.beginPath(); g.arc(144, 46, 2.5, 0, 7); g.fill();
    g.beginPath(); g.arc(157, 51, 2.5, 0, 7); g.fill();
    g.beginPath(); g.arc(147, 56, 2.5, 0, 7); g.fill();
    g.strokeStyle = "#111827"; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(150, 54); g.lineTo(150, 62); g.stroke();
    txt(g, "GUIDE THE LADYBUG", 150, 86, 10, "#166534");
  },
  create: function (api) {
    var LIMIT = 20, TOTAL = 10;
    var t0 = -1, done = false;
    var bug = { x: 360, y: 340, tx: 360, ty: 340, r: 16 };
    var drops = [], spiders = [];
    var collected = 0, hits = 0, streak = 0, bestStreak = 0;
    var invuln = 0, hitFlash = 0, sipFlash = 0;
    var DROP_R = 11;
    function el(now) { if (!isFinite(now)) now = 0; if (t0 < 0) t0 = now; return Math.max(0, now - t0); }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    // scatter dewdrops, kept clear of the start spot and of each other
    for (var i = 0; i < TOTAL; i++) {
      var d, ok, tries = 0;
      do {
        d = { x: rnd(50, 670), y: rnd(70, 400), got: false, wob: rnd(0, 6) };
        ok = dist(d.x, d.y, bug.x, bug.y) > 120;
        for (var j = 0; j < drops.length && ok; j++) {
          if (dist(d.x, d.y, drops[j].x, drops[j].y) < 70) ok = false;
        }
        tries++;
      } while (!ok && tries < 40);
      drops.push(d);
    }
    var LANES = [110, 200, 300, 380];
    var SPV = [86, -102, 74, -92];
    for (var s = 0; s < 4; s++) {
      spiders.push({ x: rnd(80, 640), y: LANES[s], v: SPV[s], ph: rnd(0, 6) });
    }
    function fin() {
      if (done) return; done = true;
      var t = el(lastNow);
      var remain = Math.max(0, LIMIT - t);
      var score = clamp(Math.round(collected * 10 - hits * 5 + (collected >= TOTAL ? Math.ceil(remain) : 0)), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Dewdrops sipped", value: collected / TOTAL * 100, text: collected + " / " + TOTAL, good: collected >= 8 },
        { label: "Spider bumps", value: clamp((4 - hits) / 4 * 100, 0, 100), text: hits + " bump" + (hits === 1 ? "" : "s"), good: hits === 0 },
        { label: "Best streak", value: bestStreak / TOTAL * 100, text: bestStreak + " in a row", good: bestStreak >= 6 },
        { label: "Time left", value: remain / LIMIT * 100, text: Math.ceil(remain) + "s left", good: remain >= 5 }
      ] });
    }
    var lastNow = 0;
    function steer(p) {
      if (!p) return;
      bug.tx = clamp(p.x, 24, W - 24);
      bug.ty = clamp(p.y, 56, H - 24);
    }
    return {
      status: function () {
        if (done) return "Leaf tour over!";
        return "Dewdrops " + collected + " / " + TOTAL + " · Bumps " + hits;
      },
      down: function (p, now) { el(now); audio(); steer(p); },
      move: function (p, now) { el(now); steer(p); },
      up: function (p, now) {},
      draw: function (g, dt, now) {
        var t = el(now);
        lastNow = now;
        var dark = isDark();
        if (invuln > 0) invuln -= dt;
        if (hitFlash > 0) hitFlash -= dt;
        if (sipFlash > 0) sipFlash -= dt;
        // steer the ladybug toward the pointer
        var dx = bug.tx - bug.x, dy = bug.ty - bug.y;
        var d = Math.hypot(dx, dy);
        var SPD = 300;
        if (d > 2) {
          var step = Math.min(d, SPD * dt);
          bug.x += dx / d * step;
          bug.y += dy / d * step;
        }
        bug.x = clamp(bug.x, 24, W - 24);
        bug.y = clamp(bug.y, 56, H - 24);
        // spiders patrol their lanes
        for (var s = 0; s < spiders.length; s++) {
          var sp = spiders[s];
          sp.x += sp.v * dt;
          if (sp.x < 30) { sp.x = 30; sp.v = Math.abs(sp.v); }
          if (sp.x > W - 30) { sp.x = W - 30; sp.v = -Math.abs(sp.v); }
          sp.ph += dt * 6;
        }
        // sip dewdrops
        for (var i = 0; i < drops.length; i++) {
          var dr = drops[i];
          if (!dr.got && dist(bug.x, bug.y, dr.x, dr.y) < bug.r + DROP_R) {
            dr.got = true; collected++; streak++;
            if (streak > bestStreak) bestStreak = streak;
            sipFlash = 0.4; sndGood();
          }
        }
        // spider bumps
        if (invuln <= 0) {
          for (var k = 0; k < spiders.length; k++) {
            var q = spiders[k];
            if (dist(bug.x, bug.y, q.x, q.y) < bug.r + 14) {
              hits++; streak = 0; invuln = 1.2; hitFlash = 0.6;
              sndBad();
              bug.x = clamp(bug.x + (bug.x < q.x ? -50 : 50), 24, W - 24);
              bug.y = clamp(bug.y - 30, 56, H - 24);
              break;
            }
          }
        }
        // --- draw ---
        // leaf background
        g.fillStyle = dark ? "#14532d" : "#bbf7d0"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#166534" : "#86efac";
        g.beginPath(); g.ellipse(W / 2, H / 2 + 20, 380, 220, 0, 0, 7); g.fill();
        g.strokeStyle = dark ? "#22c55e" : "#16a34a"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(20, H / 2 + 20); g.lineTo(W - 20, H / 2 + 20); g.stroke();
        g.lineWidth = 2;
        for (var v = 0; v < 5; v++) {
          var vx = 130 + v * 120;
          g.beginPath(); g.moveTo(vx, H / 2 + 20); g.lineTo(vx + 60, H / 2 - 90); g.stroke();
          g.beginPath(); g.moveTo(vx, H / 2 + 20); g.lineTo(vx + 60, H / 2 + 130); g.stroke();
        }
        // dewdrops
        for (var m = 0; m < drops.length; m++) {
          var dp = drops[m];
          if (dp.got) continue;
          var bob = Math.sin(t * 2 + dp.wob) * 2;
          g.fillStyle = "rgba(186,230,253,.9)";
          g.beginPath(); g.arc(dp.x, dp.y + bob, DROP_R, 0, 7); g.fill();
          g.fillStyle = "#ffffff";
          g.beginPath(); g.arc(dp.x - 3.5, dp.y + bob - 3.5, 3, 0, 7); g.fill();
        }
        // spiders
        for (var n = 0; n < spiders.length; n++) {
          var sd = spiders[n];
          var wig = Math.sin(sd.ph) * 3;
          g.strokeStyle = "#111827"; g.lineWidth = 2;
          for (var leg = -1; leg <= 1; leg++) {
            g.beginPath(); g.moveTo(sd.x - 8, sd.y + leg * 6);
            g.lineTo(sd.x - 20, sd.y + leg * 10 + wig); g.stroke();
            g.beginPath(); g.moveTo(sd.x + 8, sd.y + leg * 6);
            g.lineTo(sd.x + 20, sd.y + leg * 10 - wig); g.stroke();
          }
          g.fillStyle = "#1f2937";
          g.beginPath(); g.arc(sd.x, sd.y, 12, 0, 7); g.fill();
          g.fillStyle = "#111827";
          g.beginPath(); g.arc(sd.x + (sd.v > 0 ? 9 : -9), sd.y - 2, 6, 0, 7); g.fill();
          g.fillStyle = "#ef4444";
          g.beginPath(); g.arc(sd.x - 4, sd.y - 3, 1.8, 0, 7); g.fill();
          g.beginPath(); g.arc(sd.x + 4, sd.y - 3, 1.8, 0, 7); g.fill();
        }
        // ladybug
        var blink = invuln > 0 && Math.floor(t * 12) % 2 === 0;
        if (!blink) {
          var face = d > 4 ? Math.atan2(dy, dx) : -Math.PI / 2;
          g.save();
          g.translate(bug.x, bug.y);
          g.rotate(face + Math.PI / 2);
          g.strokeStyle = "#111827"; g.lineWidth = 2;
          for (var lg = -1; lg <= 1; lg++) {
            g.beginPath(); g.moveTo(-13, lg * 7); g.lineTo(-21, lg * 10); g.stroke();
            g.beginPath(); g.moveTo(13, lg * 7); g.lineTo(21, lg * 10); g.stroke();
          }
          g.fillStyle = "#dc2626";
          g.beginPath(); g.arc(0, 0, bug.r, 0, 7); g.fill();
          g.fillStyle = "#111827";
          g.beginPath(); g.arc(0, -12, 8, 0, 7); g.fill();
          g.beginPath(); g.arc(-6, -2, 3, 0, 7); g.fill();
          g.beginPath(); g.arc(7, 4, 3, 0, 7); g.fill();
          g.beginPath(); g.arc(-2, 9, 3, 0, 7); g.fill();
          g.strokeStyle = "#111827"; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(0, -6); g.lineTo(0, 14); g.stroke();
          g.fillStyle = "#ffffff";
          g.beginPath(); g.arc(-3, -13, 1.5, 0, 7); g.fill();
          g.beginPath(); g.arc(3, -13, 1.5, 0, 7); g.fill();
          g.restore();
        }
        // HUD
        var remain = Math.max(0, LIMIT - t);
        txt(g, "Time " + Math.ceil(remain) + "s", 80, 28, 18, dark ? "#e2e8f0" : "#14532d");
        txt(g, "Dewdrops " + collected + "/" + TOTAL, 360, 28, 18, dark ? "#e2e8f0" : "#14532d");
        txt(g, "Bumps " + hits, 640, 28, 18, hits > 0 ? "#dc2626" : (dark ? "#e2e8f0" : "#14532d"));
        if (sipFlash > 0) txt(g, "Slurp!", bug.x, bug.y - 34, 20, "#0284c7");
        if (hitFlash > 0) txt(g, "Ouch! Spider!", W / 2, 90, 24, "#dc2626");
        if (!done && t < 1.5) txt(g, "Move your pointer — the ladybug follows!", W / 2, 410, 20, dark ? "#bbf7d0" : "#166534");
        if (done) txt(g, "Leaf tour over — see your score below!", W / 2, 410, 20, dark ? "#e2e8f0" : "#14532d");
        // end conditions
        if (!done && collected >= TOTAL) fin();
        if (!done && t >= LIMIT) fin();
      }
    };
  }
});
