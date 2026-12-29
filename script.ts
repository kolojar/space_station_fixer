import {
  SvgTag,
  SvgMenuTag,
  StartBlock,
  GoToBlock,
  Block,
  WhileBlock,
  Snap,
} from "./blocks.js";
//console.log(Number(SvgTag.getAttribute("viewBox")!.split(" ")[3]) / 3);
let blockList: Block[] = [];
let startBlock = new StartBlock(
  Number(SvgTag.getAttribute("viewBox")!.split(" ")[3]) / 3,
  100,
);
blockList.push(startBlock);
startBlock.draw();
declare global {
  var mouse: {
    action: mouseAction;
    lastPos: [number, number];
    curPos: [number, number];
    dragBlock: Block | null;
  };
}
globalThis.mouse = {
  action: mouseAction.none,
  lastPos: [0, 0],
  curPos: [0, 0],
  dragBlock: null,
};

/**
 * initializes a timer
 */
function initTimer() {
  let totalSeconds = 0;

  function setTime() {
    if (!document.hasFocus()) return;
    ++totalSeconds;
  }

  setInterval(setTime, 1000);
}

/**
 * add event listener to mouse
 */
function initEvents() {
  SvgTag.addEventListener("mousedown", (e) => {
    //console.log("mousedown somewhere");
    if (mouse.action != mouseAction.none) return;
    mouse.action = mouseAction.moveScratch;
    mouse.curPos = [e.clientX, e.clientY];
    SvgTag.classList.add("cursorMove");
  });

  document.addEventListener("mouseup", (e) => {
    let x = e.clientX;
    let menu = document.getElementById("blockMenu")?.getBoundingClientRect();
    //console.log(menu, x);
    if (menu && menu.right > x && mouse.dragBlock) {
      let child: Block | null = mouse.dragBlock;
      while (child != null) {
        blockList.splice(blockList.indexOf(child), 1);
        child = child.snappedBlock ?? null;
      }
      mouse.dragBlock.delete();
      blockList.splice(blockList.indexOf(mouse.dragBlock), 1);
    }

    mouse.dragBlock?.move(
      (mouse.dragBlock.x % 1) - 1,
      (mouse.dragBlock.y % 1) - 1,
    );

    if (document.getElementById("shadow")) {
      for (let block of blockList) {
        block.snap?.snap();
      }
    }

    SvgTag.classList.remove("cursorMove");
    mouse.dragBlock?.container.classList.remove("cursorGrabbing");
    document.getElementById("blockMenu")?.classList.remove("cursorDelete");
    mouse.action = mouseAction.none;
    mouse.dragBlock = null;
  });

  document.addEventListener("mousemove", (e) => {
    if (mouse.action == mouseAction.none) return;
    //console.log(mouse.action, mouse);
    mouse.lastPos = mouse.curPos;
    mouse.curPos = [e.clientX, e.clientY];
    let multPart = Number(
      (SvgTag.getAttribute("originalSize") as string).split(" ")[0],
    );

    let viewBox: any = (SvgTag.getAttribute("viewBox") as string).split(" ");

    let mult = Number(viewBox[2]) / multPart;

    let move: [number, number] = [
      (mouse.lastPos[0] - mouse.curPos[0]) * mult,
      (mouse.lastPos[1] - mouse.curPos[1]) * mult,
    ];
    switch (mouse.action) {
      default:
        return;
      case mouseAction.moveScratch:
        viewBox[0] = Number(viewBox[0]) + move[0];
        viewBox[1] = Number(viewBox[1]) + move[1];
        SvgTag.setAttribute(
          "viewBox",
          viewBox[0] + " " + viewBox[1] + " " + viewBox[2] + " " + viewBox[3],
        );
        break;

      case mouseAction.dragBlock:
        if (!mouse.dragBlock) return;
        mouse.dragBlock.move(move[0], move[1], true);
        let menu = document
          .getElementById("blockMenu")
          ?.getBoundingClientRect();
        //console.log(menu, x);
        if (menu && menu.right > mouse.curPos[0])
          document.getElementById("blockMenu")?.classList.add("cursorDelete");
        else
          document
            .getElementById("blockMenu")
            ?.classList.remove("cursorDelete");

        //handle snapping between blocks

        let lowestSnap: Snap | null = null;
        let lowestBlock: Block | null = null;
        let reverse = false;
        let child: Block | null = mouse.dragBlock;
        let dragStackTop = mouse.dragBlock;
        let dragStackBottom: Block | null = null;
        while (dragStackBottom == null) {
          if (child.snappedBlock) {
            child = child.snappedBlock;
            continue;
          }
          dragStackBottom = child;
        }

        //console.log(dragStackTop, dragStackBottom);
        //check for closest snap
        for (let block of blockList) {
          if (block == mouse.dragBlock) continue;

          let top: Block | null = null;
          let kid: Block | null = block;
          while (top == null) {
            if (kid.parentBlock) {
              kid = kid.parentBlock;
              continue;
            }
            top = kid;
          }
          let snapTop = new Snap(0, top, dragStackBottom);
          if (
            !lowestSnap &&
            Math.abs(snapTop.result.x) + Math.abs(snapTop.result.y) < 100
          ) {
            lowestSnap = snapTop;
            lowestBlock = top;
            reverse = true;
          }
          if (
            lowestSnap &&
            Math.abs(snapTop.result.x) + Math.abs(snapTop.result.y) <
              Math.abs(lowestSnap.result.x) + Math.abs(lowestSnap.result.y)
          ) {
            lowestSnap = snapTop;
            lowestBlock = top;
            reverse = true;
          }
          //console.log("top", snapTop);

          let bottom: Block | null = null;
          kid = block;
          while (bottom == null) {
            if (kid.snappedBlock) {
              kid = kid.snappedBlock;
              continue;
            }
            bottom = kid;
          }
          let snapBottom = new Snap(1, bottom, dragStackTop);
          if (
            !lowestSnap &&
            Math.abs(snapBottom.result.x) + Math.abs(snapBottom.result.y) < 100
          ) {
            lowestSnap = snapBottom;
            lowestBlock = dragStackTop;
          }
          if (
            lowestSnap &&
            Math.abs(snapBottom.result.x) + Math.abs(snapBottom.result.y) <
              Math.abs(lowestSnap.result.x) + Math.abs(lowestSnap.result.y)
          ) {
            lowestSnap = snapBottom;
            lowestBlock = dragStackTop;
          }
          //console.log("bottom", snapBottom);
        }
        //console.log("low", lowestSnap, lowestBlock);

        if (lowestSnap && lowestBlock) {
          lowestBlock.snap = lowestSnap;
          lowestBlock.createShadow(reverse);
        } else document.getElementById("shadow")?.remove();
        break;
      case mouseAction.moveMap:
        ctx.translate(
          -mouse.lastPos[0] + mouse.curPos[0],
          -mouse.lastPos[1] + mouse.curPos[1],
        );
        break;
    }
  });

  SvgTag.addEventListener("wheel", (e) => {
    e.preventDefault();
    let way = -e.deltaY;
    let viewBox: any = (SvgTag.getAttribute("viewBox") as string).split(" ");
    if (Number(viewBox[2]) - way <= 0 || Number(viewBox[3]) - way <= 0) return;
    viewBox[0] = Number(viewBox[0]) + way / 2;
    viewBox[1] = Number(viewBox[1]) + way / 2;
    viewBox[2] = Number(viewBox[2]) - way;
    viewBox[3] = Number(viewBox[3]) - way;
    SvgTag.setAttribute(
      "viewBox",
      viewBox[0] + " " + viewBox[1] + " " + viewBox[2] + " " + viewBox[3],
    );
  });

  document.getElementById("play")!.addEventListener("click", (e) => {
    if (log) console.log("get code from blocks");
    let child: Block | undefined = startBlock;
    let playList: Block[] = [];
    while (child) {
      playList.push(child);
      if (log) console.log(child);
      if (log && child.constructor === GoToBlock)
        console.log((child as GoToBlock).getOption());
      child = child?.snappedBlock;
    }
    if (log) console.log("intel end");
    playList.splice(0, 1);
    playStep(playList);
    if (log) console.log("play end");
  });
}

async function playStep(playlist: Block[]) {
  if (!playlist[0]) return;
  let current = playlist[0];
  if (log) console.log("step", playlist, current);
  playlist.splice(0, 1);

  switch (current.constructor) {
    case GoToBlock:
      await goTo((current as GoToBlock).getOption());
  }
  if (log) console.log("step end");
  playStep(playlist);
}

function initMenu() {
  let menuItems: Block[] = [];
  let gtb = new GoToBlock(50, 50, true);
  let wb = new WhileBlock(50, 200, true);
  menuItems.push(gtb, wb);

  menuItems.forEach((item) => {
    item.draw();
    item.container.addEventListener("mousedown", (e: MouseEvent) => {
      //console.log("mousedown " + item.id);
      mouse.curPos = [e.clientX, e.clientY];
      mouse.action = mouseAction.dragBlock;

      const point = SvgTag.createSVGPoint();
      point.x = e.clientX;
      point.y = e.clientY;
      const svgPoint = point.matrixTransform(SvgTag.getScreenCTM()!.inverse());

      mouse.dragBlock = item.createSelf(svgPoint.x - 10, svgPoint.y - 10, {
        goToOptions: roomList,
      });
      blockList.push(mouse.dragBlock);
      subscribeToDrag(mouse.dragBlock.container);
      mouse.dragBlock.draw();
    });
  });
}

/**
 * find block by id from blockList
 * @param id block id
 * @returns block | null
 */
function findBlockById(id: number): Block | null {
  for (let block of blockList) if (block.id == id) return block;
  return null;
}

/**
 * adds drag event to element
 * @param element html element to drag
 */
function subscribeToDrag(element: any) {
  element.addEventListener(
    "mousedown",
    (e: MouseEvent) => {
      //console.log("drag", element.id);
      if (e.button != 0 || mouse.action != mouseAction.none) return;
      mouse.curPos = [e.clientX, e.clientY];
      mouse.action = mouseAction.dragBlock;
      element.classList.add("cursorGrabbing");
      mouse.dragBlock = findBlockById(Number(element.id.split("-")[1]));
      //console.log(mouse.dragEle, Number(element.id.split("-")[1]));
    },
    //{ capture: true },
  );
}

function init() {
  initTimer();
  initEvents();
  initMenu();
}

init();

//test
/*let gotoblock: goToBlock = new goToBlock(0, 0);
blockList.push(gotoblock);
gotoblock.addOption("test");
gotoblock.addOption("x");
gotoblock.addOption("valthdhfsg");
subscribeToDrag(gotoblock.container);
gotoblock.draw();
*/

document.getElementById("btn")?.addEventListener("click", (event) => {
  console.log(blockList);
});
