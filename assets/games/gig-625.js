// GoofGig #625 — Swing for the Sky
// A tiny everyday gig: Tap at the top of each swing to pump higher. Mistimed pumps steal your height.
registerGame({
  n: 625,
  title: "Swing for the Sky",
  desc: "Time your taps at the top of the arc — eight good pumps and you touch the sky. A mistimed pump steals your height.",
  hint: "Tap when the swing reaches the <b>top of its arc</b>. Eight good pumps and you touch the sky.",
  grades: [
    ["Sky Toucher", "You pumped past the clouds. The birds are filing complaints."],
    ["Playground Pro", "High, smooth, and barely a wobble. The swing set salutes you."],
    ["Steady Pusher", "A respectable arc — the sky noticed, if only briefly."],
    ["Wobbly Rider", "You went up. You came down. Physics did most of the work."],
    ["Ground Fan", "The swing barely left the ground. It sends its regards."]
  ],
  thumb: function (g) {
    g.fillStyle = "#dbeafe"; g.fillRect(0, 0, 300, 92);
    // sun
    g.fillStyle = "#fde047";
    g.beginPath(); g.arc(252, 20, 13, 0, 7); g.fill();
    // frame
    g.strokeStyle = "#475569"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(110, 92); g.lineTo(150, 14); g.stroke();
    g.beginPath(); g.moveTo(190, 92); g.lineTo(150, 14); g.stroke();
    // chains + seat
    g.strokeStyle = "#334155"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(150, 14); g.lineTo(128, 58); g.stroke();
    g.beginPath(); g.moveTo(150, 14); g.lineTo(172, 58); g.stroke();
    g.fillStyle = "#b45309"; g.fillRect(122, 58, 56, 7);
    // rider
    g.fillStyle = "#dc2626";
    g.beginPath(); g.arc(150, 46, 9, 0, 7); g.fill();
    g.fillStyle = "#1d4ed8";
    g.beginPath(); g.arc(150, 34, 7, 0, 7); g.fill();
    // ground
    g.fillStyle = "#86efac"; g.fillRect(0, 86, 300, 6);
    txt(g, "SWING FOR THE SKY", 150, 86, 10, "#1e3a8a");
  },
  create: function (api) {
    var LIMIT = 20, NEED = 8;
    var T = 2.2; // swing period in seconds
    var PIVOT_X = 360, PIVOT_Y = 92, LEN = 205;
    var A_MIN = 0.28, A_MAX = 1.15;
    var t0 = -1, done = false, lastNow = 0;
    var amp = A_MIN;
    var pumps = 0, good = 0, weak = 0, miss = 0;
    var bestQ = 0, points = 0, top = false;
    var flash = 0, flashText = "", flashGood = true;
    var tapCool = 0;
    function el(now) { if (!isFinite(now)) now = 0; if (t0 < 0) t0 = now; return Math.max(0, now - t0); }
    function phase(t) { return (t / T) * Math.PI * 2; }
    function angle(t) { return amp * Math.sin(phase(t)); }
    function fin() {
      if (done) return; done = true;
      var t = el(lastNow);
      var heightPct = clamp((amp - A_MIN) / (A_MAX - A_MIN), 0, 1);
      var score = clamp(Math.round(points + (top ? 4 : 0) + heightPct * 6), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Good pumps", value: clamp(good / NEED * 100, 0, 100), text: good + " / " + NEED, good: good >= 6 },
        { label: "Best pump", value: bestQ * 100, text: Math.round(bestQ * 100) + "% perfect", good: bestQ >= 0.9 },
        { label: "Mistimed taps", value: clamp((6 - miss) / 6 * 100, 0, 100), text: miss + " mistimed", good: miss === 0 },
        { label: "Height reached", value: heightPct * 100, text: Math.round(heightPct * 100) + "% of the sky", good: heightPct >= 0.8 }
      ] });
    }
    return {
      status: function () {
        if (done) return top ? "You touched the sky!" : "Swing session over!";
        return "Pumps " + good + " / " + NEED + " · Height " + Math.round(clamp((amp - A_MIN) / (A_MAX - A_MIN), 0, 1) * 100) + "%";
      },
      down: function (p, now) {
        el(now);
        if (done) return;
        if (tapCool > 0) return;
        tapCool = 0.25;
        var t = el(now);
        var s = Math.abs(Math.sin(phase(t)));
        var q = clamp((s - 0.45) / 0.55, 0, 1);
        if (s >= 0.75) {
          good++; pumps++;
          if (q > bestQ) bestQ = q;
          points += Math.round(12 * q);
          amp = clamp(amp + 0.11 + 0.05 * q, A_MIN, A_MAX);
          flash = 0.7; flashText = q >= 0.9 ? "PERFECT!" : "Nice pump!"; flashGood = true;
          sndGood();
          if (amp >= A_MAX - 0.001) { top = true; fin(); }
        } else if (s >= 0.45) {
          weak++; pumps++;
          points += 4;
          amp = clamp(amp + 0.03, A_MIN, A_MAX);
          flash = 0.7; flashText = "Weak pump"; flashGood = true;
          blip();
        } else {
          miss++;
          amp = clamp(amp - 0.09, A_MIN, A_MAX);
          flash = 0.7; flashText = "Too early!"; flashGood = false;
          sndBad();
        }
      },
      move: function (p, now) { el(now); },
      up: function (p, now) {},
      draw: function (g, dt, now) {
        var t = el(now);
        lastNow = now;
        var dark = isDark();
        if (tapCool > 0) tapCool -= dt;
        if (flash > 0) flash -= dt;
        // gentle decay so idle play loses height slowly
        amp = clamp(amp - 0.006 * dt, A_MIN, A_MAX);
        var ang = angle(t);
        var sx = PIVOT_X + Math.sin(ang) * LEN;
        var sy = PIVOT_Y + Math.cos(ang) * LEN;
        var nearPeak = Math.abs(Math.sin(phase(t))) > 0.9;
        // --- draw ---
        // sky
        g.fillStyle = dark ? "#0f2a4a" : "#bae6fd"; g.fillRect(0, 0, W, H);
        // sun
        g.fillStyle = "#fde047";
        g.beginPath(); g.arc(640, 62, 30, 0, 7); g.fill();
        g.fillStyle = "#fef08a";
        g.beginPath(); g.arc(640, 62, 22, 0, 7); g.fill();
        // clouds
        g.fillStyle = dark ? "#1e3a5f" : "#ffffff";
        var cx = ((t * 12) % 900) - 90;
        g.beginPath(); g.ellipse(cx, 70, 46, 16, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(cx + 180, 110, 56, 18, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(cx + 420, 56, 40, 14, 0, 0, 7); g.fill();
        // distant trees
        g.fillStyle = dark ? "#14532d" : "#4ade80";
        g.beginPath(); g.arc(70, 372, 34, 0, 7); g.fill();
        g.beginPath(); g.arc(660, 378, 28, 0, 7); g.fill();
        g.fillStyle = dark ? "#166534" : "#22c55e";
        g.fillRect(0, 380, W, 60);
        g.fillStyle = dark ? "#15803d" : "#16a34a";
        g.fillRect(0, 380, W, 6);
        // peak markers at the top of the arc
        var peakL = PIVOT_X - Math.sin(A_MAX) * LEN, peakR = PIVOT_X + Math.sin(A_MAX) * LEN;
        var peakY = PIVOT_Y + Math.cos(A_MAX) * LEN;
        g.strokeStyle = nearPeak ? "#f59e0b" : (dark ? "#64748b" : "#94a3b8");
        g.lineWidth = nearPeak ? 4 : 2;
        g.beginPath(); g.arc(peakL, peakY, 16, 0, 7); g.stroke();
        g.beginPath(); g.arc(peakR, peakY, 16, 0, 7); g.stroke();
        txt(g, "TOP", peakL, peakY - 26, 13, nearPeak ? "#f59e0b" : (dark ? "#94a3b8" : "#64748b"));
        txt(g, "TOP", peakR, peakY - 26, 13, nearPeak ? "#f59e0b" : (dark ? "#94a3b8" : "#64748b"));
        // swing frame
        g.strokeStyle = dark ? "#94a3b8" : "#475569"; g.lineWidth = 7;
        g.beginPath(); g.moveTo(PIVOT_X - 52, 384); g.lineTo(PIVOT_X, PIVOT_Y); g.stroke();
        g.beginPath(); g.moveTo(PIVOT_X + 52, 384); g.lineTo(PIVOT_X, PIVOT_Y); g.stroke();
        g.lineWidth = 5;
        g.beginPath(); g.moveTo(PIVOT_X - 52, 384); g.lineTo(PIVOT_X - 30, 384); g.stroke();
        g.beginPath(); g.moveTo(PIVOT_X + 30, 384); g.lineTo(PIVOT_X + 52, 384); g.stroke();
        // chains
        g.strokeStyle = "#334155"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(PIVOT_X, PIVOT_Y); g.lineTo(sx - 18, sy - 6); g.stroke();
        g.beginPath(); g.moveTo(PIVOT_X, PIVOT_Y); g.lineTo(sx + 18, sy - 6); g.stroke();
        // seat
        g.fillStyle = "#b45309";
        rr(g, sx - 26, sy - 6, 52, 10, 4); g.fill();
        // rider
        g.fillStyle = "#1d4ed8";
        g.beginPath(); g.arc(sx, sy - 34, 13, 0, 7); g.fill();
        g.fillStyle = "#fca5a5";
        g.beginPath(); g.arc(sx, sy - 34, 13, Math.PI, 0); g.fill();
        g.fillStyle = "#dc2626";
        g.beginPath(); g.arc(sx, sy - 54, 11, 0, 7); g.fill();
        g.fillStyle = "#fca5a5";
        g.beginPath(); g.arc(sx, sy - 56, 8, 0, 7); g.fill();
        // legs kicking
        var kick = Math.sin(phase(t) * 2) * 8;
        g.strokeStyle = "#1d4ed8"; g.lineWidth = 6;
        g.beginPath(); g.moveTo(sx - 8, sy - 22); g.lineTo(sx - 14, sy + 2 + kick); g.stroke();
        g.beginPath(); g.moveTo(sx + 8, sy - 22); g.lineTo(sx + 14, sy + 2 - kick); g.stroke();
        // HUD
        txt(g, "Time " + Math.ceil(Math.max(0, LIMIT - t)) + "s", 80, 28, 18, dark ? "#e2e8f0" : "#0c4a6e");
        txt(g, "Pumps " + good + "/" + NEED, 360, 28, 18, dark ? "#e2e8f0" : "#0c4a6e");
        var hp = clamp((amp - A_MIN) / (A_MAX - A_MIN), 0, 1);
        txt(g, "Height " + Math.round(hp * 100) + "%", 640, 28, 18, hp >= 0.8 ? "#16a34a" : (dark ? "#e2e8f0" : "#0c4a6e"));
        // height bar
        g.fillStyle = dark ? "#334155" : "#e2e8f0";
        g.fillRect(600, 40, 100, 8);
        g.fillStyle = "#22c55e";
        g.fillRect(600, 40, 100 * hp, 8);
        if (nearPeak && !done) txt(g, "NOW!", PIVOT_X, 150, 26, "#f59e0b");
        if (flash > 0) txt(g, flashText, PIVOT_X, 190, 24, flashGood ? "#16a34a" : "#dc2626");
        if (!done && t < 1.5) txt(g, "Tap when the swing hits the TOP of its arc!", W / 2, 420, 20, dark ? "#bae6fd" : "#075985");
        if (done) txt(g, top ? "You touched the sky!" : "Swing session over — see your score below!", W / 2, 420, 20, dark ? "#e2e8f0" : "#0c4a6e");
        // end conditions
        if (!done && t >= LIMIT) fin();
      }
    };
  }
});
