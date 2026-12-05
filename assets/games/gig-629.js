// GoofGig #629 — Reel in the Catch
// A tiny everyday gig: Watch the bobber — strike the instant it dips, or the fish swims off laughing.
registerGame({
  n: 629,
  title: "Reel in the Catch",
  desc: "Six bites, one patient angler. Watch the bobber — strike the instant it dips, or the fish swims off laughing.",
  hint: "Tap the moment the bobber <b>dips under</b>. A tap too soon scares the fish away.",
  grades: [
    ["Master Angler", "Six perfect strikes. The pond has filed a formal complaint."],
    ["Pond Pro", "Quick hands, calm eyes — the fish never stood a chance."],
    ["Steady Fisher", "A decent catch for a morning's patience."],
    ["Weekend Dabbler", "You caught something. The fish are telling the story differently."],
    ["Fish Food", "The fish ate your bait and your dignity. Try again at dawn."]
  ],
  thumb: function (g) {
    g.fillStyle = "#bae6fd"; g.fillRect(0, 0, 300, 92);
    // sun
    g.fillStyle = "#fde047";
    g.beginPath(); g.arc(258, 16, 11, 0, 7); g.fill();
    // far bank
    g.fillStyle = "#4ade80"; g.fillRect(0, 34, 300, 8);
    // pond
    g.fillStyle = "#38bdf8"; g.fillRect(0, 42, 300, 50);
    g.fillStyle = "#7dd3fc"; g.fillRect(0, 42, 300, 5);
    // lily pads
    g.fillStyle = "#16a34a";
    g.beginPath(); g.ellipse(52, 66, 16, 5, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(248, 74, 14, 5, 0, 0, 7); g.fill();
    // fishing rod from top-left
    g.strokeStyle = "#92400e"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(8, 6); g.lineTo(132, 52); g.stroke();
    // line to bobber
    g.strokeStyle = "#e2e8f0"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(132, 52); g.lineTo(150, 62); g.stroke();
    // bobber dipping
    g.fillStyle = "#dc2626";
    g.beginPath(); g.arc(150, 62, 7, 0, 7); g.fill();
    g.fillStyle = "#ffffff";
    g.beginPath(); g.arc(150, 58, 7, Math.PI, 0); g.fill();
    // ripple rings
    g.strokeStyle = "#ffffff"; g.lineWidth = 2;
    g.beginPath(); g.ellipse(150, 68, 18, 5, 0, 0, 7); g.stroke();
    g.beginPath(); g.ellipse(150, 68, 28, 8, 0, 0, 7); g.stroke();
    // jumping fish
    g.fillStyle = "#f59e0b";
    g.beginPath(); g.ellipse(205, 52, 13, 6, -0.6, 0, 7); g.fill();
    g.beginPath(); g.moveTo(216, 46); g.lineTo(226, 40); g.lineTo(224, 52); g.fill();
    txt(g, "REEL IN THE CATCH", 150, 88, 10, "#0c4a6e");
  },
  create: function (api) {
    var LIMIT = 25, BITES = 6, BITE_WIN = 0.7;
    var BOB_X = 380, WATER_Y = 300;
    var ROD_TIP_X = 296, ROD_TIP_Y = 176;
    var t0 = -1, done = false, lastNow = 0;
    var nextBiteAt = 1.5 + Math.random() * 1.5;
    var biting = false, biteStart = 0;
    var resolved = 0, caught = 0, perfects = 0, goods = 0, escapes = 0, scares = 0;
    var points = 0, bestReact = 999;
    var flash = 0, flashText = "", flashGood = true;
    var splash = 0, fishJump = 0, fishX = 0, scareCool = 0;
    function el(now) { if (!isFinite(now)) now = 0; if (t0 < 0) t0 = now; return Math.max(0, now - t0); }
    function scheduleNext(t) { nextBiteAt = t + 1.2 + Math.random() * 2.3; }
    function fin() {
      if (done) return; done = true;
      var score = clamp(Math.round(points + (caught === BITES ? 4 : 0)), 0, 100);
      var reactVal = caught === 0 ? 0 : clamp(Math.round((BITE_WIN - bestReact) / BITE_WIN * 100), 0, 100);
      api.finish({ score: score, rows: [
        { label: "Fish caught", value: clamp(Math.round(caught / BITES * 100), 0, 100), text: caught + " / " + BITES, good: caught >= 4 },
        { label: "Perfect hooks", value: clamp(Math.round(perfects / BITES * 100), 0, 100), text: perfects + " perfect", good: perfects >= 3 },
        { label: "Best reaction", value: reactVal, text: caught === 0 ? "no catch yet" : Math.round(bestReact * 1000) + " ms", good: bestReact <= 0.25 },
        { label: "Fish that got away", value: clamp(Math.round((BITES - escapes) / BITES * 100), 0, 100), text: escapes === 0 ? "none — no escapees!" : escapes + " escaped", good: escapes === 0 },
        { label: "False alarms", value: scares === 0 ? 100 : Math.max(0, 100 - scares * 20), text: scares === 0 ? "none — steady hands" : scares + " scare" + (scares > 1 ? "s" : ""), good: scares === 0 }
      ] });
    }
    function resolveBite(t) {
      resolved++;
      if (resolved >= BITES) fin();
      else scheduleNext(t);
    }
    return {
      status: function () {
        if (done) return caught === BITES ? "A full creel! The pond salutes you." : "Fishing trip over — " + caught + " fish in the creel.";
        return "Fish " + caught + " / " + BITES + " · " + (biting ? "STRIKE NOW!" : "Watch the bobber…");
      },
      down: function (p, now) {
        el(now);
        if (done) return;
        if (scareCool > 0) return;
        var t = el(now);
        if (biting) {
          var react = t - biteStart;
          biting = false;
          caught++;
          if (react < bestReact) bestReact = react;
          if (react <= 0.25) {
            perfects++; points += 16;
            flashText = "PERFECT! " + Math.round(react * 1000) + " ms";
          } else if (react <= 0.45) {
            goods++; points += 12;
            flashText = "Nice hook! " + Math.round(react * 1000) + " ms";
          } else {
            points += 8;
            flashText = "Got it — barely!";
          }
          flash = 0.9; flashGood = true;
          splash = 0.8; fishJump = 0.85; fishX = BOB_X + (Math.random() * 60 - 30);
          sndGood(); blip(880, 0.1);
          resolveBite(t);
        } else {
          scares++;
          scareCool = 0.6;
          flash = 0.9; flashText = "Too soon — you scared it!"; flashGood = false;
          sndBad();
        }
      },
      move: function (p, now) { el(now); },
      up: function (p, now) {},
      draw: function (g, dt, now) {
        var t = el(now);
        lastNow = now;
        var dark = isDark();
        if (flash > 0) flash -= dt;
        if (splash > 0) splash -= dt;
        if (fishJump > 0) fishJump -= dt;
        if (scareCool > 0) scareCool -= dt;
        if (!done) {
          if (!biting && resolved < BITES && t >= nextBiteAt) {
            biting = true; biteStart = t;
            blip(300, 0.12);
          }
          if (biting && t - biteStart > BITE_WIN) {
            biting = false; escapes++;
            flash = 0.9; flashText = "It got away…"; flashGood = false;
            sndBad();
            resolveBite(t);
          }
          if (!done && t >= LIMIT) fin();
        }
        // --- draw ---
        // sky
        g.fillStyle = dark ? "#0c2d4d" : "#bae6fd"; g.fillRect(0, 0, W, H);
        // sun
        g.fillStyle = "#fde047";
        g.beginPath(); g.arc(636, 58, 30, 0, 7); g.fill();
        g.fillStyle = "#fef08a";
        g.beginPath(); g.arc(636, 58, 21, 0, 7); g.fill();
        // drifting clouds
        g.fillStyle = dark ? "#1e3a5f" : "#ffffff";
        var cx = ((t * 10) % 900) - 90;
        g.beginPath(); g.ellipse(cx, 66, 48, 16, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(cx + 200, 104, 58, 18, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(cx + 430, 54, 42, 14, 0, 0, 7); g.fill();
        // far bank
        g.fillStyle = dark ? "#14532d" : "#4ade80";
        g.fillRect(0, 258, W, 12);
        g.fillStyle = dark ? "#166534" : "#22c55e";
        g.beginPath(); g.arc(60, 262, 26, 0, 7); g.fill();
        g.beginPath(); g.arc(664, 264, 22, 0, 7); g.fill();
        // pond
        g.fillStyle = dark ? "#075985" : "#38bdf8"; g.fillRect(0, 270, W, 170);
        g.fillStyle = dark ? "#0c4a6e" : "#7dd3fc"; g.fillRect(0, 270, W, 8);
        // slow water shimmer lines
        g.strokeStyle = dark ? "#155e75" : "#bae6fd"; g.lineWidth = 2;
        var i, sx;
        for (i = 0; i < 4; i++) {
          sx = ((t * 26 + i * 190) % 780) - 30;
          g.beginPath(); g.moveTo(sx, 306 + i * 30); g.lineTo(sx + 46, 306 + i * 30); g.stroke();
        }
        // lily pads
        g.fillStyle = dark ? "#166534" : "#16a34a";
        g.beginPath(); g.ellipse(110, 352, 34, 10, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(600, 386, 30, 9, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(540, 330, 22, 7, 0, 0, 7); g.fill();
        // reeds at the edges
        g.strokeStyle = dark ? "#15803d" : "#16a34a"; g.lineWidth = 4;
        var rx;
        for (i = 0; i < 3; i++) {
          rx = 24 + i * 14;
          g.beginPath(); g.moveTo(rx, 300); g.lineTo(rx + 4, 252 - i * 6); g.stroke();
          g.beginPath(); g.moveTo(700 - rx, 300); g.lineTo(696 - rx, 250 - i * 6); g.stroke();
        }
        // fishing rod from top-left
        g.strokeStyle = "#92400e"; g.lineWidth = 7;
        g.beginPath(); g.moveTo(36, 34); g.lineTo(ROD_TIP_X, ROD_TIP_Y); g.stroke();
        g.strokeStyle = "#78350f"; g.lineWidth = 3;
        g.beginPath(); g.moveTo(150, 96); g.lineTo(ROD_TIP_X, ROD_TIP_Y); g.stroke();
        // bobber
        var bobY = WATER_Y + Math.sin(t * 1.6) * 3;
        var dip = 0;
        if (biting) {
          var bt = t - biteStart;
          dip = 13 * Math.min(1, bt / 0.12);
          bobY += dip;
        }
        // line from rod tip to bobber
        g.strokeStyle = "#e2e8f0"; g.lineWidth = 1;
        g.beginPath(); g.moveTo(ROD_TIP_X, ROD_TIP_Y); g.lineTo(BOB_X, bobY - 8); g.stroke();
        // ripple rings around bobber
        var ringR = biting ? 26 + ((t - biteStart) * 60 % 26) : 16 + Math.sin(t * 1.6) * 3;
        g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 2;
        g.beginPath(); g.ellipse(BOB_X, WATER_Y + 4, ringR, ringR * 0.28, 0, 0, 7); g.stroke();
        g.beginPath(); g.ellipse(BOB_X, WATER_Y + 4, ringR + 14, (ringR + 14) * 0.28, 0, 0, 7); g.stroke();
        // bobber body (red bottom, white top)
        g.fillStyle = "#dc2626";
        g.beginPath(); g.arc(BOB_X, bobY, 11, 0, 7); g.fill();
        g.fillStyle = "#ffffff";
        g.beginPath(); g.arc(BOB_X, bobY - 4, 11, Math.PI, 0); g.fill();
        g.fillStyle = "#991b1b";
        g.fillRect(BOB_X - 1, bobY - 20, 2, 10);
        // splash droplets on a catch
        if (splash > 0) {
          g.fillStyle = "#e0f2fe";
          for (i = 0; i < 6; i++) {
            var sa = i * 1.05 + t * 3;
            g.beginPath(); g.arc(BOB_X + Math.cos(sa) * 26 * (1 - splash), bobY - 8 - Math.sin(sa) * 14 * splash, 3, 0, 7); g.fill();
          }
        }
        // jumping fish after a catch
        if (fishJump > 0) {
          var jp = 1 - fishJump / 0.85;
          var fy = WATER_Y - Math.sin(jp * Math.PI) * 52;
          var fx = fishX + jp * 40;
          g.fillStyle = "#f59e0b";
          g.beginPath(); g.ellipse(fx, fy, 20, 9, -0.5 + jp * 0.9, 0, 7); g.fill();
          g.beginPath(); g.moveTo(fx + 18, fy - 2); g.lineTo(fx + 30, fy - 10); g.lineTo(fx + 28, fy + 4); g.fill();
          g.fillStyle = "#0f172a";
          g.beginPath(); g.arc(fx - 8, fy - 2, 2, 0, 7); g.fill();
        }
        // bite alert
        if (biting) {
          txt(g, "!", BOB_X, bobY - 46, 30, "#dc2626");
        }
        // HUD
        txt(g, "Fish " + caught + " / " + BITES, 84, 28, 18, dark ? "#e2e8f0" : "#0c4a6e");
        txt(g, "Time " + Math.ceil(Math.max(0, LIMIT - t)) + "s", 636, 28, 18, dark ? "#e2e8f0" : "#0c4a6e");
        txt(g, biting ? "STRIKE NOW!" : "Wait for the dip…", 360, 40, 16, biting ? "#dc2626" : (dark ? "#cbd5e1" : "#475569"));
        // flash message
        if (flash > 0) {
          txt(g, flashText, 360, 150, 22, flashGood ? "#15803d" : "#dc2626");
        }
        if (done) {
          txt(g, "Trip over — " + caught + " fish in the creel!", 360, 220, 20, dark ? "#e2e8f0" : "#0c4a6e");
        }
      }
    };
  }
});
