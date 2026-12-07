// Warung Kopi Hantu — dialogue.js
// One job: the dialogue box — a queue of (speaker, line) turns, a
// typewriter that reveals text, and "click to continue" flow. The game
// logic never touches the canvas; it only queues lines here.

export function createDialogue() {
  const box = {
    queue: [],
    current: null,      // { speaker, line, shown }
    typing: false,
    done: false,
    say(speaker, line) {
      box.queue.push({ speaker, line, shown: 0 });
      if (!box.current) box.next();
    },
    sayAll(turns) {
      turns.forEach(([speaker, line]) => box.say(speaker, line));
    },
    next() {
      box.current = box.queue.shift() || null;
      box.typing = !!box.current;
      box.done = !box.current;
      if (box.current) box.current.shown = 0;
    },
    // Advance: finish typing, or move to the next queued line.
    // Returns true when a line was consumed (the click is "used up").
    advance() {
      if (!box.current) return false;
      if (box.typing) {
        box.current.shown = box.current.line.length;
        box.typing = false;
        return true;
      }
      box.next();
      return true;
    },
    update(dt) {
      if (!box.current || !box.typing) return;
      const line = box.current;
      line.shown = Math.min(line.line.length, line.shown + dt * 55);
      if (line.shown >= line.line.length) box.typing = false;
    },
    active() { return !!box.current; },
    visibleText() {
      if (!box.current) return '';
      return box.current.line.slice(0, Math.floor(box.current.shown));
    },
    speaker() { return box.current ? box.current.speaker : ''; },
    clear() { box.queue = []; box.current = null; box.typing = false; box.done = false; },
  };
  return box;
}
