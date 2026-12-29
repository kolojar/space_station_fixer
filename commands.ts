/**
 * all console.log functions depend on this
 */
const log = true;

/**
 * function that moves player to {@link rooms | room}
 *
 * @remarks
 * this function takes the player position and does these operations:
 *
 * if player on same y coordinate as target
 * - move elevators to player y
 * - move player to target room
 *
 * if player on different y coordinate as target
 * - call elevator to player y
 * - move player to elevator
 * - move elevator to room y
 * - return call this function
 *
 * there is 1 exception: if player is in `[ROCKET, CPT, THR, CATCH]` he first needs to move to a different y coordinate
 *
 * so first he takes the elevator from that room and the function continues from there
 *
 * @param place room to go to
 */
async function goTo(place: rooms) {
  if (log) console.log("goTo");
  let room = roomMap[place];
  if (player.pos.y != room.pos.y) {
    //call elevator
    let elevator: Model = elevatorL;
    // move to elevator
    if (log)
      console.log(
        "elevator",
        player.pos.y >= roomMap[rooms.STOR].pos.y &&
          player.pos.y <= roomMap[rooms.FAB].pos.y,
        !(place == rooms.CPT || place == rooms.CATCH),
      );
    if (
      (player.pos.y == roomMap[rooms.ROCKET].pos.y ||
        player.pos.y == roomMap[rooms.THR].pos.y ||
        (room.pos.x - player.pos.x < 0 && player.pos.x < 1349) ||
        (room.pos.x - player.pos.x > 0 && player.pos.x < 649)) &&
      !(
        player.pos.y >= roomMap[rooms.STOR].pos.y &&
        player.pos.y <= roomMap[rooms.FAB].pos.y &&
        (place == rooms.CPT || place == rooms.CATCH)
      )
    ) {
      if (log) console.log("L");
      moveElevator(elevatorL, player.pos);
      elevator = elevatorL;
      await walk(elevatorL.customObject.pos as Position); // update for asteroids
    } else {
      if (log) console.log("R");
      moveElevator(elevatorR, player.pos);
      elevator = elevatorR;
      await walk(elevatorR.customObject.pos as Position); // update for asteroids
    }
    // if holding asteroid (drop in elevator)
    // todo

    if (log) console.log("passed 1. part of goto");
    elevator.playSync("close");
    await blockUntilEvent(elevator.spriteList[1]!.sprite.eventHandler, "loop");
    if (log) console.log("closed");
    // move elevator
    if (
      room.pos.y < roomMap[rooms.STOR].pos.y ||
      room.pos.y > roomMap[rooms.FAB].pos.y
    ) {
      if (player.pos.y < roomMap[rooms.STOR].pos.y) {
        moveElevator(elevator, roomMap[rooms.STOR].pos);
        await moveElevator(player, roomMap[rooms.STOR].pos);
      } else if (player.pos.y > roomMap[rooms.FAB].pos.y) {
        moveElevator(elevator, roomMap[rooms.FAB].pos);
        await moveElevator(player, roomMap[rooms.FAB].pos);
      } else {
        moveElevator(elevator, room.pos);
        await moveElevator(player, room.pos);
      }
    } else {
      moveElevator(elevator, room.pos);
      await moveElevator(player, room.pos);
    }
    elevator.playSync("open");
    await blockUntilEvent(elevator.spriteList[1]!.sprite.eventHandler, "loop");
    return goTo(place);
  } else {
    if (
      player.pos.y >= roomMap[rooms.STOR].pos.y &&
      player.pos.y <= roomMap[rooms.FAB].pos.y
    ) {
      moveElevator(elevatorL, player.pos);
      moveElevator(elevatorR, player.pos);
    }
    await walk(room.pos);
  }
  return;
}

async function walk(target: Position) {
  let walkLeft = target.x - player.pos.x < 0;
  await blockUntilEvent(document.getElementById("player")!, "loop");
  if (log) console.log(walkLeft, target);
  let hasAsteroid = player.customObject.carryAsteroid as boolean;
  for (let anim of getWalkAnimationQueue(
    player.pos.x,
    target.x,
    hasAsteroid ? 2 : 4,
  )) {
    switch (anim) {
      case 0:
        player.playSync(
          (hasAsteroid ? "walk" : "run") + (walkLeft ? "L" : "R"),
        );

        break;
      case 1:
        player.playSync(
          "s" + (hasAsteroid ? "walk" : "run") + (walkLeft ? "L" : "R"),
        );
        break;
      case 2:
        player.playSync(
          "q" + (hasAsteroid ? "walk" : "run") + (walkLeft ? "L" : "R"),
        );
        break;
    }
  }
  player.playSync("idle" + (walkLeft ? "L" : "R"));

  while (true) {
    await blockUntilEvent(document.getElementById("eventHandler")!, "clock");

    if (
      (walkLeft && target.x >= player.pos.x) ||
      (!walkLeft && target.x <= player.pos.x)
    )
      break;
    else player.pos.x += (hasAsteroid ? 2 : 4) * (walkLeft ? -1 : 1);
  }
}

async function moveElevator(elevator: Model, target: Position) {
  let wayDown = elevator.pos.y - target.y < 0;
  if (log) console.log("moveElevator", wayDown);

  while (true) {
    await blockUntilEvent(document.getElementById("eventHandler")!, "clock");
    if (target.y == elevator.pos.y) {
      break;
    } else {
      if (Math.abs(elevator.pos.y - target.y) < 8) {
        elevator.pos.y +=
          Math.abs(elevator.pos.y - target.y) * (wayDown ? 1 : -1);
        continue;
      }
      elevator.pos.y += 8 * (wayDown ? 1 : -1);
    }
  }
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
 *
 * 0 = full walk animation;
 *
 * 1 = short/half walk animation;
 *
 * 2 = step/quarter walk animation;
 */
function getWalkAnimationQueue(
  pos: number,
  target: number,
  step: number = 2,
): number[] {
  let result: number[] = [];
  let length = Math.abs(pos - target);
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
