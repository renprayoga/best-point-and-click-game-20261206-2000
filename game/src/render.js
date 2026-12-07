// Warung Kopi Hantu — render.js
// One job: paint everything. The scene is drawn fresh every frame from
// the world state — no image files, no network. Layers, back to front:
// sky, moon, hills, road, warung, characters, particles, HUD.

import { VIEW, PALETTE, GROUND_Y, INVENTORY_Y, DIALOGUE_Y, ITEMS, HOTSPOTS, GAME_TITLE, GAME_SUBTITLE } from './config.js';
import { scatter } from './random.js';

const STARS = scatter(7, 90, 0, 0, 1280, 300);
const FIREFLIES = scatter(21, 14, 60, 380, 1160, 160);
const STEAM_PUFFS = scatter(99, 10, -14, 0, 28, 60);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function createRenderer(canvas, world, dialogue) {
  const ctx = canvas.getContext('2d');
  const r = {
    hover: null,        // hotspot id under the cursor
    hoverItem: null,    // inventory item id under the cursor
    focusIndex: -1,     // keyboard-focused hotspot index
    time: 0,

    draw(dt) {
      r.time += dt;
      const t = r.time;
      ctx.clearRect(0, 0, VIEW.width, VIEW.height);
      r.drawSky(t);
      r.drawHills();
      r.drawRoad(t);
      r.drawWarung(t);
      r.drawCat(t);
      r.drawNek(t);
      r.drawPlayer(t);
      r.drawParticles(t);
      r.drawHotspotHints(t);
      r.drawDialogue();
      r.drawInventory(t);
      r.drawTitle();
      r.drawEnding();
    },

    // --- sky ----------------------------------------------------------------
    drawSky(t) {
      const dawn = world.dawn;
      const g = ctx.createLinearGradient(0, 0, 0, 420);
      g.addColorStop(0, dawn > 0 ? mix(PALETTE.skyTop, '#3a5a8a', dawn) : PALETTE.skyTop);
      g.addColorStop(0.55, dawn > 0 ? mix(PALETTE.skyMid, '#7a6a9a', dawn) : PALETTE.skyMid);
      g.addColorStop(1, dawn > 0 ? mix(PALETTE.skyLow, '#e8a56b', dawn) : PALETTE.skyLow);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VIEW.width, 430);
      // stars fade as dawn comes
      ctx.save();
      ctx.globalAlpha = 1 - dawn;
      for (const s of STARS) {
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + s.p));
        ctx.globalAlpha = (1 - dawn) * tw;
        ctx.fillStyle = '#fff8d8';
        ctx.fillRect(s.x, s.y, s.r, s.r);
      }
      ctx.restore();
      // moon
      const mx = 1090, my = 90;
      ctx.save();
      ctx.globalAlpha = 1 - dawn * 0.8;
      ctx.fillStyle = PALETTE.moonGlow;
      ellipse(ctx, mx, my, 62, 62);
      ctx.fillStyle = PALETTE.moon;
      ellipse(ctx, mx, my, 38, 38);
      ctx.fillStyle = 'rgba(200,180,120,0.5)';
      ellipse(ctx, mx - 12, my - 8, 8, 7);
      ellipse(ctx, mx + 10, my + 12, 6, 5);
      ctx.restore();
    },
    drawHills() {
      ctx.fillStyle = PALETTE.hillFar;
      ctx.beginPath();
      ctx.moveTo(0, 400); ctx.quadraticCurveTo(300, 320, 640, 390);
      ctx.quadraticCurveTo(950, 450, 1280, 360); ctx.lineTo(1280, 560); ctx.lineTo(0, 560);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = PALETTE.hillNear;
      ctx.beginPath();
      ctx.moveTo(0, 470); ctx.quadraticCurveTo(420, 400, 820, 470);
      ctx.quadraticCurveTo(1080, 510, 1280, 460); ctx.lineTo(1280, 560); ctx.lineTo(0, 560);
      ctx.closePath(); ctx.fill();
      // banyan tree silhouette, right
      ctx.fillStyle = '#14122e';
      ctx.fillRect(1200, 300, 14, 260);
      ctx.beginPath();
      ctx.moveTo(1207, 330);
      ctx.quadraticCurveTo(1150, 250, 1090, 290);
      ctx.quadraticCurveTo(1140, 300, 1170, 330);
      ctx.quadraticCurveTo(1230, 260, 1280, 300);
      ctx.quadraticCurveTo(1250, 330, 1220, 340);
      ctx.closePath(); ctx.fill();
    },
    drawRoad(t) {
      ctx.fillStyle = PALETTE.road;
      ctx.fillRect(0, 560, VIEW.width, 88);
      ctx.fillStyle = PALETTE.roadLine;
      for (let x = 20; x < VIEW.width; x += 90) ctx.fillRect(x, 600, 46, 5);
      // bus stop sign at the door
      ctx.fillStyle = '#3a3f5c';
      ctx.fillRect(96, 330, 8, 180);
      ctx.fillStyle = '#e8e0c8';
      roundRect(ctx, 62, 296, 76, 44, 6); ctx.fill();
      ctx.fillStyle = '#20243a';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('HALTE', 100, 314);
      ctx.fillText('BUS', 100, 332);
      // the bus, sliding in at dawn — parked on the road strip, below the counter
      if (world.busX > -280) {
        const bx = world.busX;
        ctx.save();
        ctx.translate(bx, 0);
        ctx.fillStyle = '#c98a2e';
        roundRect(ctx, 0, 560, 260, 58, 12); ctx.fill();
        ctx.fillStyle = '#2b3a55';
        for (let i = 0; i < 4; i += 1) ctx.fillRect(18 + i * 58, 570, 44, 24);
        ctx.fillStyle = '#1d1c40';
        ellipse(ctx, 55, 620, 22, 22); ellipse(ctx, 205, 620, 22, 22);
        ctx.fillStyle = '#f5edd8';
        ctx.font = 'bold 15px Georgia, serif';
        ctx.fillText('BUS MALAM \u2014 JURUSAN PULANG', 130, 610);
        ctx.restore();
      }
    },

    // --- the warung ----------------------------------------------------------
    drawWarung(t) {
      const lit = world.lampLit;
      // warm light pool on the ground when the lamp is on
      if (lit) {
        const g = ctx.createRadialGradient(400, 300, 20, 400, 300, 420);
        g.addColorStop(0, 'rgba(255,200,110,0.28)');
        g.addColorStop(1, 'rgba(255,200,110,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 120, 840, 460);
      }
      // back wall (teal planks)
      ctx.fillStyle = PALETTE.stallTealDark;
      ctx.fillRect(240, 210, 800, 350);
      ctx.fillStyle = PALETTE.stallTeal;
      for (let x = 240; x < 1040; x += 40) ctx.fillRect(x, 210, 36, 350);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      for (let x = 240; x < 1040; x += 40) ctx.fillRect(x + 36, 210, 4, 350);
      // zinc roof
      ctx.fillStyle = PALETTE.roofDark;
      ctx.beginPath();
      ctx.moveTo(200, 230); ctx.lineTo(640, 130); ctx.lineTo(1080, 230);
      ctx.lineTo(1040, 230); ctx.lineTo(640, 155); ctx.lineTo(240, 230);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = PALETTE.roof;
      ctx.beginPath();
      ctx.moveTo(200, 230); ctx.lineTo(640, 130); ctx.lineTo(1080, 230);
      ctx.lineTo(1070, 238); ctx.lineTo(640, 145); ctx.lineTo(210, 238);
      ctx.closePath(); ctx.fill();
      // posts
      ctx.fillStyle = PALETTE.stallWoodDark;
      ctx.fillRect(238, 210, 16, 350);
      ctx.fillRect(1026, 210, 16, 350);
      // sign board
      ctx.fillStyle = '#e8d9a8';
      roundRect(ctx, 470, 168, 340, 52, 8); ctx.fill();
      ctx.strokeStyle = PALETTE.stallWoodDark; ctx.lineWidth = 3;
      roundRect(ctx, 470, 168, 340, 52, 8); ctx.stroke();
      ctx.fillStyle = '#5f1f1c';
      ctx.font = 'bold 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('WARUNG KOPI HANTU', 640, 192);
      ctx.font = 'italic 13px Georgia, serif';
      ctx.fillText('buka sampai fajar \u2022 kopi tubruk \u2022 sejak 1986', 640, 211);
      // string lights
      r.drawStringLights(t, lit);
      // shelf with jars (right)
      r.drawShelf(t);
      // cup rack (left)
      r.drawCupRack(t);
      // hanging lamp
      r.drawLamp(t, lit);
      // counter
      ctx.fillStyle = PALETTE.counter;
      ctx.fillRect(300, 500, 680, 26);
      ctx.fillStyle = PALETTE.stallWoodDark;
      ctx.fillRect(300, 526, 680, 34);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(300, 500, 680, 4);
      // matchbox on the counter
      if (!world.has('matches') && world.stage === 0) {
        ctx.fillStyle = '#d94f3d';
        roundRect(ctx, 432, 472, 64, 28, 4); ctx.fill();
        ctx.fillStyle = '#f5edd8';
        ctx.font = 'bold 11px Georgia, serif';
        ctx.fillText('KOREK', 464, 490);
      }
      // grinder on the counter
      ctx.fillStyle = '#3a3f4a';
      ctx.fillRect(772, 468, 66, 32);
      ctx.fillStyle = '#5a606e';
      ctx.fillRect(780, 446, 50, 24);
      ctx.fillStyle = '#2b2e38';
      ellipse(ctx, 805, 446, 26, 8);
      ctx.strokeStyle = '#2b2e38'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(805, 440); ctx.lineTo(838, 420); ctx.stroke();
      ellipse(ctx, 840, 418, 7, 7);
      // kettle + stove (right of counter): brushed steel, not white
      ctx.fillStyle = '#2b2e38';
      ctx.fillRect(946, 512, 116, 12);
      ctx.fillStyle = '#aab0b8';
      ctx.beginPath();
      ctx.moveTo(962, 512); ctx.lineTo(962, 470);
      ctx.quadraticCurveTo(962, 448, 990, 448);
      ctx.lineTo(1020, 448);
      ctx.quadraticCurveTo(1048, 448, 1048, 470);
      ctx.lineTo(1048, 512); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#6a7078'; ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(970, 456, 8, 48);
      ctx.fillStyle = '#6a7078';
      ctx.fillRect(994, 436, 22, 14);
      ctx.strokeStyle = '#6a7078'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(1044, 470); ctx.quadraticCurveTo(1072, 460, 1066, 436); ctx.stroke();
      // flame under kettle
      const fl = 0.7 + 0.3 * Math.sin(t * 9);
      ctx.fillStyle = `rgba(255,${Math.floor(140 + 60 * fl)},40,${0.75 * fl})`;
      ctx.beginPath();
      ctx.moveTo(966, 524); ctx.quadraticCurveTo(1005, 500, 1044, 524);
      ctx.closePath(); ctx.fill();
      // radio on the left end of the counter
      ctx.fillStyle = '#7a4a22';
      roundRect(ctx, 176, 468, 92, 34, 6); ctx.fill();
      ctx.fillStyle = '#e8d9a8';
      ctx.beginPath(); ctx.arc(200, 485, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(200, 485, 12, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(226, 485); ctx.lineTo(252, 485); ctx.stroke();
      ctx.fillStyle = world.radioOn ? '#8fe3a0' : '#5a4a3a';
      ellipse(ctx, 258, 478, 4, 4);
      // brewed cup on the counter, clear of both characters
      if (world.cupOnCounter) {
        ctx.fillStyle = '#e8e0c8';
        ctx.fillRect(700, 478, 34, 22);
        ctx.fillStyle = '#2b1a0e';
        ctx.fillRect(703, 480, 28, 6);
      }
    },
    drawStringLights(t, lit) {
      ctx.strokeStyle = 'rgba(40,30,20,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(250, 240);
      ctx.quadraticCurveTo(640, 300, 1030, 240);
      ctx.stroke();
      for (let i = 0; i <= 10; i += 1) {
        const u = i / 10;
        const x = 250 + u * 780;
        const y = 240 + Math.sin(u * Math.PI) * 42;
        const on = lit || i % 3 === 0;
        ctx.fillStyle = on ? (i % 2 ? '#ffd98a' : '#ff9a7a') : '#4a4038';
        if (on) {
          ctx.save();
          ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 3 + i);
          ctx.fillStyle = '#ffbe5a';
          ellipse(ctx, x, y + 8, 12, 12);
          ctx.restore();
        }
        ctx.fillStyle = on ? '#ffd98a' : '#4a4038';
        ellipse(ctx, x, y + 8, 4, 6);
      }
    },
    drawShelf(t) {
      // shelf boards
      ctx.fillStyle = PALETTE.stallWood;
      ctx.fillRect(830, 320, 210, 12);
      ctx.fillRect(830, 250, 210, 12);
      // jars: coffee tin + palm sugar jar (appear once the lamp is lit)
      if (world.lampLit) {
        // coffee tin
        ctx.fillStyle = '#8a2f2b';
        ctx.fillRect(856, 268, 52, 52);
        ctx.fillStyle = '#e8d9a8';
        ctx.font = 'bold 11px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('KOPI', 882, 296);
        // sugar jar (glass)
        ctx.fillStyle = PALETTE.jarGlass;
        roundRect(ctx, 948, 262, 58, 58, 6); ctx.fill();
        ctx.fillStyle = '#c98a2e';
        ctx.fillRect(954, 292, 46, 28);
        ctx.fillStyle = '#e8d9a8';
        ctx.font = 'bold 11px Georgia, serif';
        ctx.fillText('GULA', 977, 282);
        // a third jar for depth
        ctx.fillStyle = 'rgba(180,220,230,0.3)';
        roundRect(ctx, 1010, 268, 26, 52, 5); ctx.fill();
      } else {
        // dark silhouettes only
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(856, 268, 52, 52);
        ctx.fillRect(948, 262, 58, 58);
      }
    },
    drawCupRack(t) {
      ctx.fillStyle = PALETTE.stallWood;
      ctx.fillRect(300, 330, 110, 10);
      ctx.fillRect(300, 290, 110, 10);
      if (!world.has('cup') && !world.cupOnCounter) {
        for (let i = 0; i < 3; i += 1) {
          ctx.fillStyle = ['#e8e0c8', '#b8d0c0', '#d8b8a0'][i];
          ctx.fillRect(312 + i * 34, 296, 24, 30);
        }
      } else {
        ctx.fillStyle = '#e8e0c8';
        ctx.fillRect(312, 296, 24, 30);
        ctx.fillStyle = '#b8d0c0';
        ctx.fillRect(380, 296, 24, 30);
      }
    },
    drawLamp(t, lit) {
      // cord + shade, hanging left of the sign board so it never covers it
      const lx = 400;
      ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lx, 184); ctx.lineTo(lx, 208); ctx.stroke();
      ctx.fillStyle = '#2f6f6a';
      ctx.beginPath();
      ctx.moveTo(lx - 28, 208); ctx.lineTo(lx + 28, 208); ctx.lineTo(lx + 16, 230); ctx.lineTo(lx - 16, 230);
      ctx.closePath(); ctx.fill();
      if (lit) {
        const flick = 0.9 + 0.1 * Math.sin(t * 13) * Math.sin(t * 7.3);
        const g = ctx.createRadialGradient(lx, 238, 4, lx, 238, 150);
        g.addColorStop(0, `rgba(255,220,140,${0.85 * flick})`);
        g.addColorStop(1, 'rgba(255,200,90,0)');
        ctx.fillStyle = g;
        ellipse(ctx, lx, 238, 150, 150);
        ctx.fillStyle = PALETTE.lampCore;
        ellipse(ctx, lx, 236, 12, 16);
      } else {
        ctx.fillStyle = '#3a3444';
        ellipse(ctx, lx, 236, 10, 13);
      }
    },

    // --- characters ---------------------------------------------------------
    drawCat(t) {
      const x = 1160, y = 552;
      ctx.save();
      ctx.translate(x, y);
      // sleeping curled cat on a sack
      ctx.fillStyle = '#8a6a4a';
      ellipse(ctx, 0, 0, 46, 16);
      ctx.fillStyle = '#a8815c';
      ellipse(ctx, -30, -8, 18, 14);
      // ears
      ctx.beginPath(); ctx.moveTo(-44, -18); ctx.lineTo(-38, -30); ctx.lineTo(-30, -18); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-24, -20); ctx.lineTo(-20, -32); ctx.lineTo(-12, -18); ctx.closePath(); ctx.fill();
      // tail curls with breathing
      ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(40, 4);
      ctx.quadraticCurveTo(58, -6 + Math.sin(t * 1.2) * 3, 44, -16);
      ctx.stroke();
      // "Z" when sleeping
      if (!world.catPetted) {
        ctx.fillStyle = 'rgba(245,237,216,0.8)';
        ctx.font = 'bold 16px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.fillText('z', 34, -26 - Math.sin(t * 1.5) * 3);
        ctx.fillText('z', 48, -38 - Math.sin(t * 1.5 + 1) * 3);
      }
      ctx.restore();
      ctx.fillStyle = PALETTE.textDim;
      ctx.font = 'italic 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Mochi', 1160, 592);
    },
    drawNek(t) {
      const x = 625, y = 330;
      const fading = world.nekMood === 'fading';
      const alpha = fading ? Math.max(0.25, 0.85 - world.dawn * 0.5) : 0.92;
      const bob = Math.sin(t * 1.1) * 3;
      const rise = fading ? -world.dawn * 26 : 0;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y + bob + rise);
      // ghost glow
      const g = ctx.createRadialGradient(0, 60, 10, 0, 60, 130);
      g.addColorStop(0, 'rgba(190,220,255,0.30)');
      g.addColorStop(1, 'rgba(190,220,255,0)');
      ctx.fillStyle = g;
      ellipse(ctx, 0, 60, 130, 130);
      // kebaya (teal dress)
      ctx.fillStyle = '#3f8a7a';
      ctx.beginPath();
      ctx.moveTo(-34, 30); ctx.quadraticCurveTo(-40, 110, -52, 190);
      ctx.lineTo(52, 190); ctx.quadraticCurveTo(40, 110, 34, 30);
      ctx.quadraticCurveTo(0, 14, -34, 30);
      ctx.closePath(); ctx.fill();
      // batik sash
      ctx.fillStyle = '#c98a2e';
      ctx.fillRect(-52, 96, 104, 12);
      // arms
      ctx.strokeStyle = '#3f8a7a'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-30, 44); ctx.quadraticCurveTo(-52, 80, -46, 116); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(30, 44); ctx.quadraticCurveTo(52, 80, 46, 116); ctx.stroke();
      // head + hair bun
      ctx.fillStyle = '#e8c9a8';
      ellipse(ctx, 0, 0, 26, 30);
      ctx.fillStyle = '#cfc4b0';
      ellipse(ctx, 0, -26, 26, 14);
      ellipse(ctx, 0, -36, 10, 10);
      // face: closed smiling eyes, gentle
      ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-10, -2, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(10, -2, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 8, 6, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      // blush + shawl
      ctx.fillStyle = 'rgba(255,150,130,0.35)';
      ellipse(ctx, -16, 8, 5, 3); ellipse(ctx, 16, 8, 5, 3);
      ctx.fillStyle = '#8a2f2b';
      ctx.beginPath();
      ctx.moveTo(-30, 26); ctx.quadraticCurveTo(0, 44, 30, 26);
      ctx.lineTo(30, 38); ctx.quadraticCurveTo(0, 54, -30, 38);
      ctx.closePath(); ctx.fill();
      // when pleased she holds the coffee cup
      if (world.nekMood === 'pleased' || world.stage >= 4) {
        ctx.fillStyle = '#e8e0c8';
        ctx.fillRect(38, 96, 20, 16);
        ctx.fillStyle = '#2b1a0e';
        ctx.fillRect(40, 98, 16, 4);
      }
      ctx.restore();
      // name tag
      ctx.fillStyle = PALETTE.text;
      ctx.font = 'italic 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Nek Sari', x, y + 216);
    },
    drawPlayer(t) {
      const p = world.player;
      const x = p.x, y = GROUND_Y;
      const bob = p.walking ? Math.abs(Math.sin(p.bob)) * 4 : Math.sin(t * 2) * 1.5;
      ctx.save();
      ctx.translate(x, y - bob);
      ctx.scale(p.facing, 1);
      // shadow
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ellipse(ctx, 0, bob + 2, 30, 7);
      // legs (walk cycle)
      const swing = p.walking ? Math.sin(p.bob) * 12 : 0;
      ctx.strokeStyle = '#2e3a5c'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(-8 + swing, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(8 - swing, 0); ctx.stroke();
      // body: jacket + backpack
      ctx.fillStyle = '#b8563a';
      roundRect(ctx, -18, -104, 36, 56, 10); ctx.fill();
      ctx.fillStyle = '#5a3a22';
      roundRect(ctx, -26, -96, 12, 34, 5); ctx.fill();
      // arms
      ctx.strokeStyle = '#b8563a'; ctx.lineWidth = 8;
      const armSwing = p.walking ? Math.sin(p.bob) * 8 : 0;
      ctx.beginPath(); ctx.moveTo(-14, -96); ctx.lineTo(-20 + armSwing, -58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, -96); ctx.lineTo(20 - armSwing, -58); ctx.stroke();
      // head + cap
      ctx.fillStyle = '#e8c9a8';
      ellipse(ctx, 0, -122, 15, 17);
      ctx.fillStyle = '#2f6f6a';
      ctx.beginPath(); ctx.arc(0, -126, 16, Math.PI, 0); ctx.fill();
      ctx.fillRect(-16, -128, 34, 6);
      // eye
      ctx.fillStyle = '#20243a';
      ellipse(ctx, 7, -122, 2, 3);
      ctx.restore();
      // Name tags sit under the dialogue box, so hide them while it is open.
      if (!dialogue.active()) {
        ctx.fillStyle = PALETTE.text;
        ctx.font = 'italic 14px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('Raka', x, y + 22);
      }
    },

    // --- particles ------------------------------------------------------------
    drawParticles(t) {
      // fireflies drift
      ctx.save();
      for (const f of FIREFLIES) {
        const fx = f.x + Math.sin(t * 0.5 + f.p) * 24;
        const fy = f.y + Math.cos(t * 0.7 + f.p) * 10;
        const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.4 + f.p * 3));
        ctx.globalAlpha = a * (1 - world.dawn);
        ctx.fillStyle = '#d8f79a';
        ellipse(ctx, fx, fy, 2.4, 2.4);
      }
      ctx.restore();
      // kettle steam
      const steam = 0.25 + world.steamBurst;
      ctx.save();
      for (const s of STEAM_PUFFS) {
        const rise = ((t * 22 + s.p * 40) % 60);
        const sx = 1005 + s.x + Math.sin(t + s.p * 5) * 4;
        const sy = 448 - rise;
        ctx.globalAlpha = steam * (1 - rise / 70) * 0.6;
        ctx.fillStyle = PALETTE.steam;
        ellipse(ctx, sx, sy, 4 + rise * 0.12, 5 + rise * 0.1);
      }
      ctx.restore();
      // sparkle on a just-used hotspot
      if (world.sparkle) {
        const sp = world.sparkle;
        ctx.save();
        ctx.globalAlpha = sp.t;
        ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2;
        for (let i = 0; i < 6; i += 1) {
          const a = (i / 6) * Math.PI * 2 + t;
          ctx.beginPath();
          ctx.moveTo(sp.x + Math.cos(a) * 8, sp.y + Math.sin(a) * 8);
          ctx.lineTo(sp.x + Math.cos(a) * 20, sp.y + Math.sin(a) * 20);
          ctx.stroke();
        }
        ctx.restore();
      }
    },

    // --- HUD ------------------------------------------------------------------
    drawHotspotHints(t) {
      const id = r.hover || (r.focusIndex >= 0 ? HOTSPOTS[r.focusIndex].id : null);
      if (!id || world.titleShown || world.isDone()) return;
      const hs = HOTSPOTS.find((h) => h.id === id);
      if (!hs) return;
      // pulsing outline around the hovered hotspot
      ctx.save();
      ctx.strokeStyle = `rgba(255,184,77,${0.55 + 0.35 * Math.sin(t * 4)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      roundRect(ctx, hs.x - 4, hs.y - 4, hs.w + 8, hs.h + 8, 10);
      ctx.stroke();
      ctx.restore();
      // verb label above the hotspot
      ctx.font = 'bold 15px Georgia, serif';
      const label = world.selected ? `Pakai ${ITEMS[world.selected].name} pada ${hs.label}` : hs.label;
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(16,14,34,0.85)';
      roundRect(ctx, hs.x + hs.w / 2 - tw / 2 - 10, hs.y - 34, tw + 20, 26, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.accent;
      ctx.textAlign = 'center';
      ctx.fillText(label, hs.x + hs.w / 2, hs.y - 16);
      // objective line at the top
      r.drawObjective();
    },
    drawObjective() {
      const goals = [
        'Nyalakan lampu gantung itu — cari koreknya.',
        'Ambil biji kopi dan gula aren dari rak.',
        'Giling biji kopinya, lalu racik kopi tubruk di ketel.',
        'Sajikan kopi tubruknya pada Nek Sari.',
        'Nek Sari sudah minum kopinya — ambil karcisnya, lalu ke halte bus.',
        'Fajar menyingsing. Perjalananmu selesai.',
      ];
      const stage = Math.min(world.stage, 5);
      const text = goals[stage];
      ctx.font = 'italic 15px Georgia, serif';
      const tw = ctx.measureText(text).width;
      ctx.fillStyle = 'rgba(16,14,34,0.7)';
      roundRect(ctx, 640 - tw / 2 - 12, 8, tw + 24, 26, 10);
      ctx.fill();
      ctx.fillStyle = PALETTE.textDim;
      ctx.textAlign = 'center';
      ctx.fillText(text, 640, 26);
    },
    drawDialogue() {
      // The ending panel replaces the dialogue box once it fades in.
      if (!dialogue.active() || (world.isDone() && world.dawn > 0.55)) return;
      const boxY = DIALOGUE_Y;
      ctx.fillStyle = PALETTE.panel;
      roundRect(ctx, 180, boxY, 920, 84, 12);
      ctx.fill();
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 2;
      roundRect(ctx, 180, boxY, 920, 84, 12);
      ctx.stroke();
      ctx.fillStyle = PALETTE.accent;
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(dialogue.speaker(), 204, boxY + 26);
      ctx.fillStyle = PALETTE.text;
      ctx.font = '16px Georgia, serif';
      wrapText(ctx, dialogue.visibleText(), 204, boxY + 50, 872, 22);
      ctx.fillStyle = PALETTE.textDim;
      ctx.font = 'italic 12px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(dialogue.typing ? '...' : 'klik untuk lanjut \u25B8', 1076, boxY + 72);
      ctx.textAlign = 'left';
    },
    drawInventory(t) {
      ctx.fillStyle = 'rgba(10,9,24,0.92)';
      ctx.fillRect(0, INVENTORY_Y, VIEW.width, 72);
      ctx.fillStyle = PALETTE.panelEdge;
      ctx.fillRect(0, INVENTORY_Y, VIEW.width, 2);
      ctx.fillStyle = PALETTE.textDim;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText('TAS', 24, INVENTORY_Y + 26);
      ctx.font = 'italic 12px Georgia, serif';
      ctx.fillText('klik benda untuk memilih, lalu klik tempatnya', 24, INVENTORY_Y + 46);
      const slots = 6;
      for (let i = 0; i < slots; i += 1) {
        const x = 330 + i * 92;
        const y = INVENTORY_Y + 8;
        const item = world.inventory[i];
        ctx.fillStyle = item ? 'rgba(255,184,77,0.14)' : 'rgba(255,255,255,0.05)';
        roundRect(ctx, x, y, 80, 56, 8);
        ctx.fill();
        ctx.strokeStyle = world.selected === item ? PALETTE.accent : 'rgba(138,127,92,0.6)';
        ctx.lineWidth = world.selected === item ? 3 : 1.5;
        roundRect(ctx, x, y, 80, 56, 8);
        ctx.stroke();
        if (item) {
          const def = ITEMS[item];
          // item icon: coloured token + initial
          ctx.fillStyle = def.color;
          ellipse(ctx, x + 40, y + 22, 15, 15);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 14px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(def.name.charAt(0), x + 40, y + 27);
          ctx.fillStyle = PALETTE.text;
          ctx.font = '11px Georgia, serif';
          ctx.fillText(def.name, x + 40, y + 48);
        }
      }
      // hover tooltip for an inventory item
      if (r.hoverItem && ITEMS[r.hoverItem]) {
        const def = ITEMS[r.hoverItem];
        ctx.font = 'italic 13px Georgia, serif';
        const tw = ctx.measureText(def.blurb).width;
        ctx.fillStyle = 'rgba(16,14,34,0.92)';
        roundRect(ctx, 640 - tw / 2 - 10, INVENTORY_Y - 30, tw + 20, 24, 8);
        ctx.fill();
        ctx.fillStyle = PALETTE.textDim;
        ctx.textAlign = 'center';
        ctx.fillText(def.blurb, 640, INVENTORY_Y - 13);
      }
      // clock + moves, right side
      ctx.fillStyle = PALETTE.textDim;
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(`Langkah: ${world.moves}`, 1256, INVENTORY_Y + 26);
      ctx.fillText(`Waktu: ${formatTime(world.elapsedSeconds())}`, 1256, INVENTORY_Y + 46);
      ctx.textAlign = 'left';
    },
    drawTitle() {
      if (!world.titleShown) return;
      ctx.fillStyle = 'rgba(8,7,20,0.55)';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.fillStyle = PALETTE.text;
      ctx.font = 'bold 64px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(GAME_TITLE, 640, 250);
      ctx.fillStyle = PALETTE.accent;
      ctx.font = 'italic 22px Georgia, serif';
      ctx.fillText(GAME_SUBTITLE, 640, 292);
      ctx.fillStyle = PALETTE.textDim;
      ctx.font = '16px Georgia, serif';
      ctx.fillText('Busmu mogok di tengah malam. Satu warung masih buka — dan penjaganya', 640, 350);
      ctx.fillText('sudah menunggu seseorang selama empat puluh tahun.', 640, 374);
      ctx.fillStyle = PALETTE.accent;
      ctx.font = 'bold 20px Georgia, serif';
      const pulse = 0.6 + 0.4 * Math.sin(r.time * 3);
      ctx.globalAlpha = pulse;
      ctx.fillText('— KLIK UNTUK MULAI —', 640, 450);
      ctx.globalAlpha = 1;
      ctx.fillStyle = PALETTE.textDim;
      ctx.font = '14px Georgia, serif';
      ctx.fillText('Mouse: klik tempat & benda  \u2022  Tab: pilih tempat  \u2022  M: suara  \u2022  Esc: tutup dialog', 640, 500);
      ctx.textAlign = 'left';
    },
    drawEnding() {
      if (!world.isDone()) return;
      ctx.save();
      ctx.globalAlpha = Math.min(1, world.dawn);
      ctx.fillStyle = 'rgba(232,165,107,0.16)';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.restore();
      if (world.dawn > 0.55) {
        const a = Math.min(1, (world.dawn - 0.55) * 2.5);
        ctx.save();
        ctx.globalAlpha = a;
        // A centred panel, not a full-screen veil: the dawn scene and
        // the arriving bus stay visible around it.
        ctx.fillStyle = 'rgba(8,7,20,0.82)';
        roundRect(ctx, 240, 190, 800, 340, 16);
        ctx.fill();
        ctx.strokeStyle = PALETTE.panelEdge;
        ctx.lineWidth = 2;
        roundRect(ctx, 240, 190, 800, 340, 16);
        ctx.stroke();
        ctx.fillStyle = PALETTE.text;
        ctx.font = 'bold 56px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('TAMAT', 640, 300);
        ctx.fillStyle = PALETTE.accent;
        ctx.font = 'italic 22px Georgia, serif';
        ctx.fillText('Kopi tubruk yang benar tidak pernah dilupakan.', 640, 344);
        ctx.fillStyle = PALETTE.textDim;
        ctx.font = '17px Georgia, serif';
        ctx.fillText(`Diselesaikan dalam ${world.moves} langkah dan ${formatTime(world.elapsedSeconds())}.`, 640, 392);
        ctx.fillText('Terima kasih sudah mampir di Warung Kopi Hantu.', 640, 420);
        ctx.fillStyle = PALETTE.accent;
        ctx.font = 'bold 18px Georgia, serif';
        const pulse = 0.6 + 0.4 * Math.sin(r.time * 3);
        ctx.globalAlpha = a * pulse;
        ctx.fillText('— KLIK UNTUK BERMAIN LAGI —', 640, 480);
        ctx.restore();
        ctx.textAlign = 'left';
      }
    },
  };
  return r;
}

function mix(hexA, hexB, t) {
  const pa = [1, 3, 5].map((i) => parseInt(hexA.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(hexB.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
