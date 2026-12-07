// Warung Kopi Hantu — world.js
// One job: the game's state and its rules. Every hotspot action, every
// puzzle step, and every line Nek Sari remembers lives here — render.js
// only draws what this module reports, and input.js only calls act().
// Puzzle chain (story-driven, in order):
//   matches -> lamp (light) -> shelf reveals beans + sugar
//   beans -> grinder -> grounds ; sugar + cup -> brew at kettle -> coffee
//   coffee -> Nek Sari -> ticket -> door -> dawn ending.

import { ITEMS, PLAYER_START_X, WALK_SPEED } from './config.js';

export const STAGE = {
  ARRIVE: 0,    // just arrived, lamp dark
  LIT: 1,       // lamp lit, shelf visible
  GROUNDS: 2,   // coffee ground
  BREWED: 3,    // kopi tubruk ready
  SERVED: 4,    // Nek Sari drank, ticket given
  DONE: 5,      // dawn, bus gone, ending shown
};

export function createWorld(audio, dialogue) {
  const w = {
    stage: STAGE.ARRIVE,
    lampLit: false,
    radioOn: false,
    catPetted: false,
    inventory: [],
    selected: null,       // selected inventory item id, or null
    player: { x: PLAYER_START_X, targetX: PLAYER_START_X, facing: 1, walking: false, bob: 0, stepAt: 0 },
    nekMood: 'waiting',   // waiting | pleased | fading
    moves: 0,
    startedAt: null,
    endedAt: null,
    titleShown: true,
    cupOnCounter: false,  // cup placed under the kettle
    steamBurst: 0,        // 0..1, kettle steam intensity
    sparkle: null,        // {x,y,t} sparkle effect on a hotspot
    busX: -300,           // bus slides in during the ending
    dawn: 0,              // 0..1 dawn blend during the ending

    has(id) { return w.inventory.includes(id); },
    addItem(id) {
      if (!w.has(id)) w.inventory.push(id);
      audio.pickup();
    },
    removeItem(id) {
      w.inventory = w.inventory.filter((i) => i !== id);
      if (w.selected === id) w.selected = null;
    },
    select(id) {
      w.selected = w.selected === id ? null : id;
      audio.click();
    },
    startTimer() { if (w.startedAt === null) w.startedAt = performance.now(); },
    elapsedSeconds() {
      if (w.startedAt === null) return 0;
      const end = w.endedAt ?? performance.now();
      return Math.max(0, Math.round((end - w.startedAt) / 1000));
    },
    walkTo(x) {
      w.player.targetX = Math.max(90, Math.min(1210, x));
      w.player.facing = w.player.targetX >= w.player.x ? 1 : -1;
    },
    update(dt) {
      const p = w.player;
      const dx = p.targetX - p.x;
      if (Math.abs(dx) > 4) {
        p.walking = true;
        const step = Math.sign(dx) * WALK_SPEED * dt;
        p.x += Math.abs(step) > Math.abs(dx) ? dx : step;
        p.bob += dt * 11;
        if (performance.now() - p.stepAt > 340) { p.stepAt = performance.now(); audio.step(); }
      } else {
        p.walking = false;
        p.bob *= 0.85;
      }
      if (w.steamBurst > 0) w.steamBurst = Math.max(0, w.steamBurst - dt * 0.4);
      if (w.sparkle) {
        w.sparkle.t -= dt;
        if (w.sparkle.t <= 0) w.sparkle = null;
      }
      if (w.stage === STAGE.DONE) {
        w.dawn = Math.min(1, w.dawn + dt * 0.25);
        w.busX = Math.min(1180, w.busX + dt * 220);
      }
    },

    // --- hotspot verbs -------------------------------------------------
    // Called when the player arrives at a hotspot. `used` is the selected
    // inventory item id, or null for a plain click.
    act(hotspotId, used) {
      w.moves += 1;
      w.startTimer();
      const s = w.stage;
      switch (hotspotId) {
        case 'matches': return w.actMatches(used);
        case 'lamp': return w.actLamp(used);
        case 'shelf': return w.actShelf(used);
        case 'grinder': return w.actGrinder(used);
        case 'kettle': return w.actKettle(used);
        case 'cups': return w.actCups(used);
        case 'radio': return w.actRadio(used);
        case 'cat': return w.actCat(used);
        case 'nek': return w.actNek(used);
        case 'door': return w.actDoor(used);
        default: return w.actUnknown();
      }
    },
    actUnknown() {
      dialogue.say('Raka', 'Tidak ada apa-apa di sini.');
    },
    actMatches(used) {
      if (used) return w.wrongUse(used, 'matches');
      if (w.has('matches')) { dialogue.say('Raka', 'Koreknya sudah di kantongku.'); return; }
      w.addItem('matches');
      w.sparkleAt(465, 480);
      dialogue.sayAll([
        ['Raka', 'Kotak korek — masih setengah penuh. Pas untuk lampu gantung itu.'],
        ['Nek Sari', 'Lampu di atas kepalamu, Nak. Warung ini gelap kalau lampunya mati.'],
      ]);
    },
    actLamp(used) {
      if (used === 'matches') {
        if (w.lampLit) { dialogue.say('Raka', 'Lampunya sudah menyala.'); return; }
        // The matchbox stays in the pocket: one match lights the lamp.
        w.lampLit = true;
        w.stage = STAGE.LIT;
        audio.match();
        setTimeout(() => audio.lampOn(), 250);
        w.sparkleAt(400, 230);
        dialogue.sayAll([
          ['Raka', '...dan terang! Sekarang kelihatan semua.'],
          ['Nek Sari', 'Nah begitu. Toples kopi dan gula aren ada di rak sebelah kanan.'],
        ]);
        return;
      }
      if (used) return w.wrongUse(used, 'lamp');
      if (!w.lampLit) {
        dialogue.say('Raka', 'Lampu gantungnya mati. Perlu api — korek, mungkin, dari atas meja.');
        return;
      }
      dialogue.say('Nek Sari', 'Lampu itu sudah menemani warung ini empat puluh tahun.');
    },
    actShelf(used) {
      if (used) return w.wrongUse(used, 'shelf');
      if (!w.lampLit) {
        dialogue.say('Raka', 'Terlalu gelap — rak itu cuma bayangan. Nyalakan lampunya dulu.');
        return;
      }
      if (!w.has('beans') && !w.has('grounds')) {
        w.addItem('beans');
        w.sparkleAt(880, 300);
        dialogue.sayAll([
          ['Raka', 'Biji kopi robusta, masih hangat dari toplesnya.'],
          ['Nek Sari', 'Giling dulu di gilingan besi itu, Nak. Kopi tubruk tidak dibuat dari biji utuh.'],
        ]);
        return;
      }
      if (!w.has('sugar')) {
        w.addItem('sugar');
        w.sparkleAt(990, 300);
        dialogue.say('Raka', 'Gula aren — sepotong, lengket dan wangi. Ini yang bikin kopinya manis.');
        return;
      }
      dialogue.say('Raka', 'Toplesnya sudah kosong. Semua yang kubutuhkan sudah di tangan.');
    },
    actGrinder(used) {
      if (used === 'beans') {
        w.removeItem('beans');
        w.addItem('grounds');
        w.stage = Math.max(w.stage, STAGE.GROUNDS);
        audio.grind();
        w.sparkleAt(805, 500);
        dialogue.say('Raka', 'Krek... krek... wanginya langsung naik. Kopi bubuk, segar digiling.');
        return;
      }
      if (used) return w.wrongUse(used, 'grinder');
      if (w.has('beans')) {
        dialogue.say('Raka', 'Gilingan besi tua. Biji kopinya tinggal kumasukkan ke sini.');
        return;
      }
      if (w.has('grounds')) { dialogue.say('Raka', 'Kopinya sudah tergiling halus.'); return; }
      dialogue.say('Raka', 'Gilingan kopi besi — berat dan berkarat, tapi masih bekerja.');
    },
    actCups(used) {
      if (used) return w.wrongUse(used, 'cups');
      if (w.has('cup') || w.cupOnCounter) { dialogue.say('Raka', 'Cangkirnya sudah kuambil.'); return; }
      w.addItem('cup');
      w.sparkleAt(355, 340);
      dialogue.sayAll([
        ['Raka', 'Cangkir enamel, pinggirnya sedikit sompel. Persis seperti punya nenekku.'],
        ['Nek Sari', 'Cangkir itu... dulu dipakai almarhum suamiku, setiap malam sebelum ronda.'],
      ]);
    },
    actKettle(used) {
      if (used === 'cup' && w.has('grounds') && w.has('sugar')) {
        w.removeItem('cup'); w.removeItem('grounds'); w.removeItem('sugar');
        w.addItem('coffee');
        w.stage = STAGE.BREWED;
        w.cupOnCounter = true;
        w.steamBurst = 1;
        audio.pour();
        setTimeout(() => audio.whistle(), 600);
        w.sparkleAt(1005, 470);
        dialogue.sayAll([
          ['Raka', 'Bubuk kopi, gula aren... lalu air mendidih dari ketel.'],
          ['Raka', 'Kopi tubruk. Hitam, manis, mengepul. Persis seperti yang dia minta.'],
        ]);
        return;
      }
      if (used === 'cup') {
        dialogue.say('Raka', 'Belum — kopinya belum lengkap. Perlu kopi bubuk dan gula aren dulu.');
        return;
      }
      if (used) return w.wrongUse(used, 'kettle');
      if (w.stage >= STAGE.BREWED) { dialogue.say('Raka', 'Ketelnya masih panas. Kopinya sudah jadi.'); return; }
      dialogue.sayAll([
        ['Raka', 'Ketel di atas kompor — airnya mendidih, uapnya naik.'],
        ['Nek Sari', 'Air panasnya untuk kopiku, Nak. Tapi kopinya harus kau racik dulu.'],
      ]);
    },
    actRadio(used) {
      if (used) return w.wrongUse(used, 'radio');
      w.radioOn = !w.radioOn;
      if (w.radioOn) {
        audio.startRadio();
        dialogue.say('Nek Sari', 'Ah, kroncong... lagu ini yang dulu diputar suamiku tiap malam Jumat.');
      } else {
        audio.stopRadio();
        dialogue.say('Raka', 'Radionya diam lagi. Hanya suara jangkrik.');
      }
    },
    actCat(used) {
      if (used) return w.wrongUse(used, 'cat');
      if (!w.catPetted) {
        w.catPetted = true;
        audio.purr();
        dialogue.sayAll([
          ['Raka', 'Mochi, kucing warung. Dia mengendus tanganku, lalu tidur lagi.'],
          ['Nek Sari', 'Mochi itu penunggu warung. Kalau dia tidur nyenyak, malamnya aman.'],
        ]);
        return;
      }
      audio.purr();
      dialogue.say('Raka', 'Mochi mendengkur pelan. Warung ini terasa... tenang.');
    },
    actNek(used) {
      if (used === 'coffee') {
        w.removeItem('coffee');
        w.stage = STAGE.SERVED;
        w.nekMood = 'pleased';
        audio.chime();
        dialogue.sayAll([
          ['Nek Sari', '...Kopi tubruk. Gula arennya pas. Wanginya... seperti dulu.'],
          ['Nek Sari', 'Terima kasih, Nak. Empat puluh tahun aku menunggu seseorang yang ingat rasanya.'],
          ['Nek Sari', 'Ini karcismu. Bus terakhir berangkat saat fajar. Pulanglah, Nak.'],
        ]);
        w.addItem('ticket');
        return;
      }
      if (used) return w.wrongUse(used, 'nek');
      // She remembers what you have done — the dialogue changes by stage.
      if (w.stage === STAGE.DONE) { dialogue.say('Nek Sari', 'Pulanglah, Nak. Fajar sudah dekat.'); return; }
      if (w.stage === STAGE.SERVED) {
        dialogue.say('Nek Sari', 'Karcisnya sudah di tanganmu. Busnya datang saat fajar, Nak.');
        return;
      }
      if (w.stage === STAGE.BREWED) {
        dialogue.say('Nek Sari', 'Kopi tubruknya sudah jadi? Bawa ke sini, Nak. Biar nenek yang mencicipi.');
        return;
      }
      if (w.stage === STAGE.GROUNDS) {
        dialogue.say('Nek Sari', 'Kopinya sudah tergiling. Sekarang cangkir, gula aren, dan air panas dari ketel.');
        return;
      }
      if (w.lampLit) {
        dialogue.say('Nek Sari', 'Lampu sudah nyala. Ambil biji kopi dan gula aren dari rak itu, Nak.');
        return;
      }
      dialogue.sayAll([
        ['Nek Sari', 'Selamat malam, Nak. Busmu mogok, ya? Duduklah dulu.'],
        ['Nek Sari', 'Nenek sudah lama tidak membuat kopi... lampunya saja mati.'],
      ]);
    },
    actDoor(used) {
      if (used) return w.wrongUse(used, 'door');
      if (w.stage === STAGE.SERVED && w.has('ticket')) {
        w.stage = STAGE.DONE;
        w.endedAt = performance.now();
        w.nekMood = 'fading';
        audio.chime();
        dialogue.sayAll([
          ['Raka', 'Fajar menyingsing. Bus terakhir berhenti di halte.'],
          ['Nek Sari', 'Sampai jumpa, Nak. Jangan lupa rasanya kopi tubruk yang benar.'],
        ]);
        return;
      }
      if (w.stage === STAGE.SERVED) {
        dialogue.say('Raka', 'Karcisnya... di mana? Nek Sari pasti menyimpannya.');
        return;
      }
      dialogue.say('Raka', 'Pintu ke halte bus. Bus terakhir baru datang saat fajar — masih lama.');
    },
    wrongUse(used, hotspotId) {
      const item = ITEMS[used];
      const lines = {
        lamp: 'Itu tidak bisa menyalakan lampu.',
        grinder: 'Benda itu tidak bisa digiling.',
        kettle: 'Itu tidak bisa diseduh di ketel.',
        shelf: 'Itu bukan dari rak.',
        nek: 'Nek Sari menggeleng pelan. Bukan itu yang dia tunggu.',
        matches: 'Tidak ada yang perlu dibakar di sini.',
        cups: 'Itu bukan cangkir.',
        radio: 'Radio tua itu tidak butuh itu.',
        cat: 'Mochi menghindar — dia tidak tertarik.',
        door: 'Itu tidak membuka jalan pulang.',
      };
      dialogue.say('Raka', `${item ? item.name : 'Itu'} — ${lines[hotspotId] || 'tidak berhasil.'}`);
      audio.click();
    },
    sparkleAt(x, y) { w.sparkle = { x, y, t: 0.9 }; },
    isDone() { return w.stage === STAGE.DONE; },
  };
  return w;
}
