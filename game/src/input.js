// Warung Kopi Hantu — input.js
// One job: turn mouse and keyboard into game actions. Clicking a hotspot
// walks Raka there first, then the action runs on arrival; clicking an
// inventory item selects it for use; Tab cycles hotspots, Enter uses the
// focused one, M mutes, Esc closes dialogue.

import { HOTSPOTS, INVENTORY_Y } from './config.js';

export function createInput(canvas, world, dialogue, audio, renderer) {
  const pending = { hotspotId: null, used: null }; // action waiting for arrival
  const api = {
    attach() {
      canvas.addEventListener('mousemove', api.onMouseMove);
      canvas.addEventListener('click', api.onClick);
      canvas.addEventListener('contextmenu', (e) => e.preventDefault());
      window.addEventListener('keydown', api.onKey);
    },
    detach() {
      canvas.removeEventListener('mousemove', api.onMouseMove);
      canvas.removeEventListener('click', api.onClick);
      window.removeEventListener('keydown', api.onKey);
    },
    // The main loop calls this every frame: run the pending action once
    // Raka has actually walked to the hotspot (criterion 3: walking and
    // using answer at once, never a teleport).
    update() {
      if (!pending.hotspotId) return;
      if (world.player.walking) return;
      const id = pending.hotspotId;
      const used = pending.used;
      pending.hotspotId = null;
      pending.used = null;
      world.act(id, used);
    },
    pos(event) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * canvas.width,
        y: ((event.clientY - rect.top) / rect.height) * canvas.height,
      };
    },
    hotspotAt(x, y) {
      if (world.titleShown || world.isDone()) return null;
      for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
        const h = HOTSPOTS[i];
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
      }
      return null;
    },
    inventoryAt(x, y) {
      if (y < INVENTORY_Y + 8 || y > INVENTORY_Y + 64) return null;
      for (let i = 0; i < 6; i += 1) {
        const sx = 330 + i * 92;
        if (x >= sx && x <= sx + 80) return world.inventory[i] || null;
      }
      return null;
    },
    onMouseMove(event) {
      const { x, y } = api.pos(event);
      const hs = api.hotspotAt(x, y);
      renderer.hover = hs ? hs.id : null;
      const item = api.inventoryAt(x, y);
      renderer.hoverItem = item;
      canvas.style.cursor = hs ? 'pointer' : item ? 'pointer' : 'default';
    },
    onClick(event) {
      audio.ensure();
      const { x, y } = api.pos(event);
      // Title screen: any click starts the game.
      if (world.titleShown) {
        world.titleShown = false;
        world.startTimer();
        audio.startCrickets();
        dialogue.sayAll([
          ['Nek Sari', 'Selamat malam, Nak. Busmu mogok, ya? Duduklah dulu.'],
          ['Nek Sari', 'Nenek sudah lama tidak membuat kopi... lampunya saja mati.'],
        ]);
        return;
      }
      // Ending screen: any click restarts.
      if (world.isDone() && world.dawn > 0.55) {
        window.location.reload();
        return;
      }
      // Dialogue open: the click advances it (and goes no further).
      if (dialogue.active()) {
        dialogue.advance();
        audio.click();
        return;
      }
      // Inventory click: select / deselect an item.
      const item = api.inventoryAt(x, y);
      if (item) { world.select(item); return; }
      // Hotspot click: walk there, then act (with the selected item, if any).
      const hs = api.hotspotAt(x, y);
      if (hs) {
        const used = world.selected;
        world.walkTo(hs.x + hs.w / 2);
        pending.hotspotId = hs.id;
        pending.used = used;
        if (used) world.selected = null;
        return;
      }
      // Empty ground: just walk there.
      if (y < INVENTORY_Y && y > 200) {
        world.walkTo(x);
      }
    },
    onKey(event) {
      if (event.key === 'm' || event.key === 'M') {
        const muted = audio.toggleMute();
        dialogue.say('Raka', muted ? 'Suara dimatikan.' : 'Suara dinyalakan.');
        return;
      }
      if (event.key === 'Escape') {
        if (dialogue.active()) dialogue.advance();
        world.selected = null;
        return;
      }
      if (world.titleShown || world.isDone()) return;
      if (event.key === 'Tab') {
        event.preventDefault();
        renderer.focusIndex = (renderer.focusIndex + 1) % HOTSPOTS.length;
        const hs = HOTSPOTS[renderer.focusIndex];
        renderer.hover = hs.id;
        return;
      }
      if (event.key === 'Enter' && renderer.focusIndex >= 0) {
        const hs = HOTSPOTS[renderer.focusIndex];
        world.walkTo(hs.x + hs.w / 2);
        pending.hotspotId = hs.id;
        pending.used = world.selected;
        world.selected = null;
        return;
      }
      const num = Number.parseInt(event.key, 10);
      if (num >= 1 && num <= 6 && world.inventory[num - 1]) {
        world.select(world.inventory[num - 1]);
      }
    },
  };
  return api;
}
