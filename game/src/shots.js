// Warung Kopi Hantu — shots.js
// One job: stage the game deterministically for screenshots. Each shot
// sets the world to a real, reachable state (the same flags the puzzle
// sets when played) and queues one true dialogue line, so every
// screenshot is a render of the game's own code, never a pose.
//   ?shot=cover  — lamp lit, matches spent, grounds in hand, Nek Sari talks
//   ?shot=brew   — kopi tubruk steaming on the counter, cup + sugar spent
//   ?shot=serve  — Raka hands the coffee over; Nek Sari is pleased
//   ?shot=dawn   — ending: dawn, bus arriving, ticket in the inventory

import { STAGE } from './world.js';

export function stageShot(world, dialogue, name) {
  world.titleShown = false;
  world.startTimer();
  world.player.x = 470;
  world.player.targetX = 470;
  world.player.facing = 1;
  dialogue.clear();

  if (name === 'cover') {
    world.lampLit = true;
    world.stage = STAGE.GROUNDS;
    world.inventory = ['matches', 'grounds'];
    world.player.x = 700;
    world.player.targetX = 700;
    dialogue.sayAll([
      ['Nek Sari', 'Lampu sudah nyala. Ambil biji kopi dan gula aren dari rak itu, Nak.'],
    ]);
    dialogue.update(10);
  } else if (name === 'brew') {
    world.lampLit = true;
    world.stage = STAGE.BREWED;
    world.cupOnCounter = true;
    world.steamBurst = 1;
    world.inventory = ['coffee', 'matches'];
    world.player.x = 900;
    world.player.targetX = 900;
    dialogue.sayAll([
      ['Raka', 'Bubuk kopi, gula aren... lalu air mendidih dari ketel. Kopi tubruk!'],
    ]);
    dialogue.update(10);
  } else if (name === 'serve') {
    world.lampLit = true;
    world.stage = STAGE.SERVED;
    world.nekMood = 'pleased';
    world.inventory = ['ticket', 'matches'];
    world.player.x = 520;
    world.player.targetX = 520;
    dialogue.sayAll([
      ['Nek Sari', '...Kopi tubruk. Gula arennya pas. Wanginya... seperti dulu.'],
    ]);
    dialogue.update(10);
  } else if (name === 'dawn') {
    world.lampLit = true;
    world.stage = STAGE.DONE;
    world.nekMood = 'fading';
    world.dawn = 0.8;
    world.busX = 300;
    world.inventory = ['ticket', 'matches'];
    world.player.x = 300;
    world.player.targetX = 300;
    world.player.facing = 1;
    world.endedAt = world.startedAt + 187000;
    world.moves = 23;
    dialogue.sayAll([
      ['Nek Sari', 'Sampai jumpa, Nak. Jangan lupa rasanya kopi tubruk yang benar.'],
    ]);
    dialogue.update(10);
  }
  // The shot is ready once one frame has painted this state.
  return name;
}
