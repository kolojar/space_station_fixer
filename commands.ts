const log = true;

async function goTo(place: rooms) {
  if (log) console.log("goTo");
  let playerElement = document.getElementById("player");
  let room = roomMap[place];
  //if (player.pos.y != room.pos.y) {
  //call elevator
  // move to elevator
  // if holding asteroid (drop to elevator)
  // move elevator
  // pick asteroid
  // move to room
  //} else {
  let walkLeft = room.pos.x - player.pos.x < 0;
  await blockUntilEvent(playerElement!, "loop");
  if (log) console.log(walkLeft, room.pos);
  if (walkLeft) {
    for (let anim of getWalkAnimationQueue(player.pos.x, room.pos.x)) {
      switch (anim) {
        case 0:
          player.playSync("walkL");
          break;
        case 1:
          player.playSync("swalkL");
          break;
        case 2:
          player.playSync("qwalkL");
          break;
      }
    }
    player.playSync("idleL");
    await new Promise(async (resolve) => {
      while (true) {
        await blockUntilEvent(
          document.getElementById("eventHandler")!,
          "clock",
        );
        if (room.pos.x <= player.pos.x) {
          resolve;
        } else player.pos.x -= 2; //= { x: player.pos.x - 2, y: player.pos.y };
      }
    });
  } else {
    for (let anim of getWalkAnimationQueue(player.pos.x, room.pos.x)) {
      switch (anim) {
        case 0:
          player.playSync("walkR");
          break;
        case 1:
          player.playSync("swalkR");
          break;
        case 2:
          player.playSync("qwalkR");
          break;
      }
    }
    player.playSync("idleR");
    await new Promise(async (resolve) => {
      while (true) {
        await blockUntilEvent(
          document.getElementById("eventHandler")!,
          "clock",
        );
        if (room.pos.x <= player.pos.x) {
          resolve;
        } else player.pos.x += 2; //= { x: player.pos.x + 2, y: player.pos.y };
      }
    });
  }
  //}
  return;
}

//const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
/**
 * generate a promise for event on target
 *
 * @param target target element for event listener
 * @param event name of event we're looking for
 * @returns Promise for event on target
 */
function blockUntilEvent(target: EventTarget, event: string): Promise<Event> {
  return new Promise((resolve) =>
    target.addEventListener(event, resolve, { once: true }),
  );
}

/**
 * calculate how many full and short walk animations are needed to reach a target
 *
 * @param pos player x position
 * @param target target x position
 * @returns array of numbers:
 * 0 = full walk animation;
 * 1 = short/half walk animation
 * 2 = step/quarter walk animation
 */
function getWalkAnimationQueue(pos: number, target: number): number[] {
  let result: number[] = [];
  let length = Math.abs(pos - target);
  let step = 2;
  let diff = length % (24 * step);
  let full = (length - diff) / (24 * step);
  if (log) console.log("get walk anim:", length, full, diff);
  for (let i = 0; i < full; i++) {
    result.push(0);
  }
  if (diff >= 12 * step) {
    diff -= 12 * step;
    result.push(1);
    if (log) console.log("1");
  }
  if (diff >= 6 * step) {
    diff -= 6 * step;
    result.push(2);
    if (log) console.log("2");
  }
  if (log) console.log("rest:", diff);

  return result;
}
