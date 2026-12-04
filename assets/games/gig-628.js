// GoofGig #628 — Swipe the Notifications
// A tiny everyday gig: Alerts keep piling up. Swipe each one the way its arrow points — left to dismiss, right to keep. Don't let them stack up!
registerGame({
  n: 628,
  title: "Swipe the Notifications",
  desc: "Alerts keep piling up. Swipe each one the way its arrow points — left to dismiss, right to keep. Don't let them stack up!",
  hint: "Drag each card <b>left or right</b> following its arrow. A wrong swipe or a card left too long costs points!",
  grades: [
    ["Notification Ninja", "Every alert handled, zero slips. Your lock screen fears you."],
    ["Inbox Zero Hero", "Nearly clean. One stray alert is still hiding somewhere."],
    ["Swipe Savvy", "Most alerts cleared. Your thumb is learning fast."],
    ["Thumb Tired", "Half the pile survived. The badges are multiplying."],
    ["Drowned in Alerts", "The notifications won. Maybe turn on Do Not Disturb?"]
  ],
  thumb: function (g) {
    g.fillStyle = "#dbeafe"; g.fillRect(0, 0, 300, 92);
    // phone
    g.fillStyle = "#1e293b"; rr(g, 96, 6, 108, 80, 10); g.fill();
    g.fillStyle = "#f8fafc"; rr(g, 101, 11, 98, 70, 7); g.fill();
    // tilted notification card
    g.save(); g.translate(150, 46); g.rotate(-0.12);
    g.fillStyle = "#ffffff"; rr(g, -62, -18, 124, 36, 8); g.fill();
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = "#2563eb"; rr(g, -54, -11, 22, 22, 5); g.fill();
    g.fillStyle = "#ffffff"; g.fillRect(-50, -4, 14, 3); g.fillRect(-50, 2, 10, 3);
    g.fillStyle = "#94a3b8"; g.fillRect(-26, -8, 52, 4); g.fillRect(-26, 2, 36, 4);
    g.restore();
    // arrows
    g.fillStyle = "#dc2626"; g.beginPath(); g.moveTo(52, 46); g.lineTo(72, 34); g.lineTo(72, 42); g.lineTo(88, 42); g.lineTo(88, 50); g.lineTo(72, 50); g.lineTo(72, 58); g.closePath(); g.fill();
    g.fillStyle = "#16a34a"; g.beginPath(); g.moveTo(248, 46); g.lineTo(228, 34); g.lineTo(228, 42); g.lineTo(212, 42); g.lineTo(212, 50); g.lineTo(228, 50); g.lineTo(228, 58); g.closePath(); g.fill();
    txt(g, "SWIPE!", 150, 84, 13, "#1e40af");
  },
  create: function (api) {
    var LIMIT = 20;
    var t0 = -1, done = false;
    var CARD_W = 520, CARD_H = 150, CARD_Y = 215;
    var KINDS = [
      { app: "Mail", color: "#2563eb", from: "Mail", msg: "Your package shipped this morning" },
      { app: "Chat", color: "#16a34a", from: "Sam", msg: "Call when you can, it's urgent-ish" },
      { app: "Calendar", color: "#dc2626", from: "Calendar", msg: "Dentist tomorrow at 9:00 sharp" },
      { app: "Bank", color: "#059669", from: "Bank", msg: "Your statement is ready to view" },
      { app: "Weather", color: "#0284c7", from: "Weather", msg: "Rain starts at 6, bring an umbrella" },
      { app: "Photos", color: "#d97706", from: "Photos", msg: "New memories from last weekend" },
      { app: "Music", color: "#db2777", from: "Music", msg: "Your mix of the week is ready" },
      { app: "Fitness", color: "#7c3aed", from: "Fitness", msg: "You are 2,000 steps from your goal" },
      { app: "Mail", color: "#2563eb", from: "Shop", msg: "Flash sale ends tonight, hurry!" },
      { app: "Chat", color: "#16a34a", from: "Group Chat", msg: "12 new messages while you were away" },
      { app: "Calendar", color: "#dc2626", from: "Calendar", msg: "Team lunch moved to 12:30" },
      { app: "Weather", color: "#0284c7", from: "Weather", msg: "Sunny all weekend, plan something" }
    ];
    var correct = 0, wrong = 0, missed = 0, streak = 0, bestStreak = 0, total = 0;
    var card = null, nextKind = -1, nextAt = 0, dragging = false, dragX = 0, dragId = -1;
    function el(now) { if (!isFinite(now)) now = 0; if (t0 < 0) t0 = now; return Math.max(0, now - t0); }
    function pickKind() { return Math.floor(Math.random() * KINDS.length); }
    function cardLife(t) { return 3.5 - (t / LIMIT) * 1.3; }
    function spawnCard(t) {
      var k = nextKind >= 0 ? nextKind : pickKind();
      nextKind = pickKind();
      card = {
        kind: k, dir: Math.random() < 0.5 ? -1 : 1,
        born: t, life: cardLife(t), state: "in", enterT: 0, leaveT: 0, leaveDir: 0
      };
    }
    function curScore() {
      var bonus = Math.max(0, bestStreak - 2) * 2;
      return clamp(Math.round(correct * 8 + bonus - wrong * 4 - missed * 4), 0, 100);
    }
    function fin() {
      if (done) return; done = true;
      var shown = Math.max(1, total);
      api.finish({
        score: curScore(),
        rows: [
          { label: "Cleared right", value: clamp(Math.round(correct / shown * 100), 0, 100), text: correct + " of " + total + " swiped the right way", good: correct >= 8 },
          { label: "Best streak", value: clamp(bestStreak * 12, 0, 100), text: bestStreak + " correct in a row", good: bestStreak >= 5 },
          { label: "Wrong swipes", value: clamp(100 - wrong * 20, 0, 100), text: wrong === 0 ? "No wrong swipes" : wrong + " wrong direction" + (wrong > 1 ? "s" : ""), good: wrong === 0 },
          { label: "Missed alerts", value: clamp(100 - missed * 20, 0, 100), text: missed === 0 ? "Nothing slipped away" : missed + " timed out", good: missed === 0 }
        ]
      });
    }
    function resolve(dir, t) {
      if (!card || card.state !== "idle") return;
      total++;
      if (dir === card.dir) {
        correct++; streak++; if (streak > bestStreak) bestStreak = streak;
        sndGood(); blip();
      } else {
        wrong++; streak = 0; sndBad();
      }
      card.state = "leaving"; card.leaveDir = dir; card.leaveT = 0;
      nextAt = t + 0.3;
    }
    function drawIcon(g, kind, x, y, s) {
      var k = KINDS[kind], u = s / 64;
      g.fillStyle = k.color; rr(g, x - 32 * u, y - 32 * u, 64 * u, 64 * u, 12 * u); g.fill();
      g.fillStyle = "#ffffff";
      if (k.app === "Mail") {
        g.fillRect(x - 18 * u, y - 12 * u, 36 * u, 24 * u);
        g.fillStyle = k.color;
        g.beginPath(); g.moveTo(x - 18 * u, y - 12 * u); g.lineTo(x, y + 2 * u); g.lineTo(x + 18 * u, y - 12 * u); g.closePath(); g.fill();
      } else if (k.app === "Chat") {
        g.beginPath(); g.arc(x, y - 4 * u, 17 * u, 0, 7); g.fill();
        g.beginPath(); g.moveTo(x - 12 * u, y + 10 * u); g.lineTo(x - 4 * u, y + 20 * u); g.lineTo(x + 2 * u, y + 10 * u); g.closePath(); g.fill();
        g.fillStyle = k.color;
        g.beginPath(); g.arc(x - 7 * u, y - 4 * u, 2.5 * u, 0, 7); g.fill();
        g.beginPath(); g.arc(x + 7 * u, y - 4 * u, 2.5 * u, 0, 7); g.fill();
      } else if (k.app === "Calendar") {
        g.fillRect(x - 17 * u, y - 14 * u, 34 * u, 30 * u);
        g.fillStyle = k.color; g.fillRect(x - 17 * u, y - 14 * u, 34 * u, 9 * u);
        g.fillStyle = "#ffffff"; g.fillRect(x - 10 * u, y - 20 * u, 4 * u, 8 * u); g.fillRect(x + 6 * u, y - 20 * u, 4 * u, 8 * u);
      } else if (k.app === "Bank") {
        g.beginPath(); g.arc(x, y, 17 * u, 0, 7); g.fill();
        g.fillStyle = k.color; txt(g, "$", x, y + 7 * u, 24, k.color);
      } else if (k.app === "Weather") {
        g.beginPath(); g.arc(x - 6 * u, y - 6 * u, 11 * u, 0, 7); g.fill();
        g.beginPath(); g.arc(x + 8 * u, y - 2 * u, 9 * u, 0, 7); g.fill();
        g.fillRect(x - 16 * u, y - 2 * u, 32 * u, 12 * u);
      } else if (k.app === "Photos") {
        g.fillRect(x - 17 * u, y - 13 * u, 34 * u, 26 * u);
        g.fillStyle = k.color;
        g.beginPath(); g.moveTo(x - 17 * u, y + 13 * u); g.lineTo(x - 4 * u, y - 6 * u); g.lineTo(x + 6 * u, y + 6 * u); g.lineTo(x + 12 * u, y - 2 * u); g.lineTo(x + 17 * u, y + 13 * u); g.closePath(); g.fill();
        g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x + 8 * u, y - 7 * u, 3.5 * u, 0, 7); g.fill();
      } else if (k.app === "Music") {
        g.beginPath(); g.arc(x - 8 * u, y + 8 * u, 7 * u, 0, 7); g.fill();
        g.beginPath(); g.arc(x + 10 * u, y + 4 * u, 7 * u, 0, 7); g.fill();
        g.fillRect(x - 2 * u, y - 18 * u, 4 * u, 26 * u);
        g.fillRect(x + 16 * u, y - 18 * u, 4 * u, 22 * u);
        g.fillRect(x - 2 * u, y - 18 * u, 18 * u, 4 * u);
      } else if (k.app === "Fitness") {
        g.beginPath(); g.moveTo(x, y - 18 * u); g.lineTo(x + 15 * u, y - 4 * u); g.lineTo(x + 15 * u, y + 12 * u); g.lineTo(x, y + 20 * u); g.lineTo(x - 15 * u, y + 12 * u); g.lineTo(x - 15 * u, y - 4 * u); g.closePath(); g.fill();
        g.fillStyle = k.color;
        g.beginPath(); g.moveTo(x, y + 12 * u); g.lineTo(x - 8 * u, y - 2 * u); g.lineTo(x - 2 * u, y - 2 * u); g.lineTo(x, y - 8 * u); g.lineTo(x + 3 * u, y - 2 * u); g.lineTo(x + 8 * u, y - 2 * u); g.closePath(); g.fill();
      }
    }
    function drawArrow(g, dir, x, y, s, color) {
      g.fillStyle = color;
      g.beginPath();
      if (dir < 0) {
        g.moveTo(x - 14 * s, y); g.lineTo(x + 2 * s, y - 12 * s); g.lineTo(x + 2 * s, y - 5 * s);
        g.lineTo(x + 14 * s, y - 5 * s); g.lineTo(x + 14 * s, y + 5 * s); g.lineTo(x + 2 * s, y + 5 * s); g.lineTo(x + 2 * s, y + 12 * s);
      } else {
        g.moveTo(x + 14 * s, y); g.lineTo(x - 2 * s, y - 12 * s); g.lineTo(x - 2 * s, y - 5 * s);
        g.lineTo(x - 14 * s, y - 5 * s); g.lineTo(x - 14 * s, y + 5 * s); g.lineTo(x - 2 * s, y + 5 * s); g.lineTo(x - 2 * s, y + 12 * s);
      }
      g.closePath(); g.fill();
    }
    return {
      status: function () {
        if (done) return correct + " cleared right — " + (wrong + missed === 0 ? "a spotless lock screen!" : "the pile had other plans.");
        return "Swipe each card the way its arrow points — " + correct + " cleared!";
      },
      down: function (p, now) {
        var t = el(now);
        if (done || !p || !card || card.state !== "idle") return;
        var cx = 360 + dragX;
        if (Math.abs(p.x - cx) < CARD_W / 2 && Math.abs(p.y - CARD_Y) < CARD_H / 2 + 10) {
          dragging = true; dragId = 1; dragX = p.x - 360; dragX = clamp(dragX, -160, 160);
        }
      },
      move: function (p, now) {
        if (done || !dragging || !p) return;
        dragX = clamp(p.x - 360, -200, 200);
      },
      up: function (p, now) {
        var t = el(now);
        if (!dragging) return;
        dragging = false;
        if (Math.abs(dragX) > 90) resolve(dragX > 0 ? 1 : -1, t);
        dragX = 0;
      },
      draw: function (g, dt, now) {
        var dark = isDark();
        var t = el(now);
        if (!done && t >= LIMIT) { fin(); }
        if (done) t = Math.min(t, LIMIT);
        var timeLeft = Math.max(0, LIMIT - t);
        // ---- background: desk ----
        g.fillStyle = dark ? "#0f172a" : "#e0f2fe"; g.fillRect(0, 0, W, H);
        g.fillStyle = dark ? "#1e293b" : "#bae6fd"; g.fillRect(0, 360, W, 80);
        // ---- HUD ----
        txt(g, Math.ceil(timeLeft) + "s", 360, 30, 22, dark ? "#f8fafc" : "#0f172a");
        txt(g, "Score " + curScore(), 90, 30, 18, dark ? "#f8fafc" : "#0f172a");
        txt(g, streak >= 2 ? "Streak x" + streak : "", 630, 30, 18, "#dc2626");
        g.fillStyle = dark ? "#334155" : "#e2e8f0"; rr(g, 250, 42, 220, 8, 4); g.fill();
        g.fillStyle = timeLeft <= 5 ? "#dc2626" : "#16a34a"; rr(g, 250, 42, 220 * (timeLeft / LIMIT), 8, 4); g.fill();
        // ---- phone ----
        g.fillStyle = dark ? "#020617" : "#1e293b"; rr(g, 80, 56, 560, 336, 28); g.fill();
        g.fillStyle = dark ? "#1e293b" : "#f8fafc"; rr(g, 92, 68, 536, 312, 18); g.fill();
        g.fillStyle = dark ? "#334155" : "#cbd5e1"; rr(g, 330, 62, 60, 6, 3); g.fill();
        // edge hints on the phone screen
        g.fillStyle = "rgba(220,38,38,0.12)"; g.fillRect(92, 68, 34, 312);
        g.fillStyle = "rgba(22,163,74,0.12)"; g.fillRect(594, 68, 34, 312);
        txt(g, "DISMISS", 109, 360, 11, "#dc2626");
        txt(g, "KEEP", 611, 360, 11, "#16a34a");
        // ---- card lifecycle ----
        if (!done) {
          if (!card && t >= nextAt) spawnCard(t);
          if (card) {
            if (card.state === "in") {
              card.enterT += dt;
              if (card.enterT >= 0.25) card.state = "idle";
            } else if (card.state === "idle") {
              if (t - card.born > card.life) {
                missed++; total++; streak = 0; sndBad();
                card.state = "leaving"; card.leaveDir = 0; card.leaveT = 0;
                nextAt = t + 0.3;
              }
            } else if (card.state === "leaving") {
              card.leaveT += dt;
              if (card.leaveT >= 0.3) { card = null; dragX = 0; }
            }
          }
        }
        // ---- draw the card ----
        if (card) {
          var k = KINDS[card.kind];
          var enterP = card.state === "in" ? clamp(card.enterT / 0.25, 0, 1) : 1;
          var cx = 360, cy = CARD_Y;
          var offX = 0, offY = 0, rot = 0, alpha = 1;
          if (card.state === "in") offY = (1 - enterP) * -160;
          else if (card.state === "leaving") {
            var lp = clamp(card.leaveT / 0.3, 0, 1);
            if (card.leaveDir === 0) { offY = -lp * 260; alpha = 1 - lp; }
            else { offX = card.leaveDir * lp * 620; rot = card.leaveDir * lp * 0.35; alpha = 1 - lp * 0.6; }
          } else if (dragging) { offX = dragX; rot = dragX * 0.0009; }
          g.save();
          g.globalAlpha = alpha;
          g.translate(cx + offX, cy + offY);
          g.rotate(rot);
          g.fillStyle = dark ? "#f1f5f9" : "#ffffff"; rr(g, -CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 16); g.fill();
          g.strokeStyle = card.dir < 0 ? "#dc2626" : "#16a34a"; g.lineWidth = 3; g.stroke();
          drawIcon(g, card.kind, -CARD_W / 2 + 52, 0, 64);
          txt(g, k.from, -CARD_W / 2 + 96, -28, 20, dark ? "#0f172a" : "#1e293b");
          txt(g, k.msg, -CARD_W / 2 + 96, 6, 16, dark ? "#334155" : "#475569");
          txt(g, "now", -CARD_W / 2 + 96, 34, 13, dark ? "#64748b" : "#94a3b8");
          // arrow badge
          var ac = card.dir < 0 ? "#dc2626" : "#16a34a";
          g.fillStyle = ac; g.beginPath(); g.arc(CARD_W / 2 - 52, -8, 34, 0, 7); g.fill();
          drawArrow(g, card.dir, CARD_W / 2 - 52, -8, 1, "#ffffff");
          txt(g, card.dir < 0 ? "DISMISS" : "KEEP", CARD_W / 2 - 52, 44, 13, ac);
          // lifetime bar
          var frac = card.state === "idle" ? clamp(1 - (t - card.born) / card.life, 0, 1) : 1;
          g.fillStyle = dark ? "#e2e8f0" : "#e2e8f0"; rr(g, -CARD_W / 2 + 16, CARD_H / 2 - 14, CARD_W - 32, 6, 3); g.fill();
          g.fillStyle = frac < 0.25 ? "#dc2626" : ac; rr(g, -CARD_W / 2 + 16, CARD_H / 2 - 14, (CARD_W - 32) * frac, 6, 3); g.fill();
          g.restore();
        } else if (!done) {
          txt(g, "Next alert coming…", 360, CARD_Y, 18, dark ? "#64748b" : "#94a3b8");
        }
        // ---- next-up preview ----
        if (!done && nextKind >= 0) {
          var nk = KINDS[nextKind];
          g.fillStyle = dark ? "#1e293b" : "#ffffff"; rr(g, 250, 402, 220, 26, 8); g.fill();
          txt(g, "Next: " + nk.from + " • " + nk.app, 360, 416, 13, dark ? "#cbd5e1" : "#475569");
        }
        if (done) {
          txt(g, correct + " cleared right, " + wrong + " wrong, " + missed + " missed.", 360, 412, 17, dark ? "#fde68a" : "#92400e");
        }
      }
    };
  }
});
