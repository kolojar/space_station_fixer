import { SvgTag, goToBlock, Block } from "./blocks.js";
let blockList: Block[] = [];

enum mouseAction {
  none,
  dragBlock,
  moveScratch,
  moveMap,
}

let mouse: {
  action: mouseAction;
  lastPos: [number, number];
  curPos: [number, number];
  dragEle: Block | null;
} = {
  action: mouseAction.none,
  lastPos: [0, 0],
  curPos: [0, 0],
  dragEle: null,
};

/**
 * initializes a timer
 * @author matkolo1
 */
function initTimer() {
  let totalSeconds = 0;
  const minutesLabel = document.getElementById("minutes") as HTMLElement;
  const secondsLabel = document.getElementById("seconds") as HTMLElement;

  function pad(val: number) {
    return val > 9 ? val : "0" + val;
  }

  function setTime() {
    if (!document.hasFocus()) return;
    ++totalSeconds;
    secondsLabel.innerHTML = pad(totalSeconds % 60) as string;
    minutesLabel.innerHTML = pad(Math.floor(totalSeconds / 60)) as string;
  }

  setInterval(setTime, 1000);
}

/**
 * add event listener to mouse
 * @author matkolo1
 */
function initEvents() {
  SvgTag.addEventListener("mousedown", (e) => {
    if (e.button != 1 || mouse.action != mouseAction.none) return;
    mouse.action = mouseAction.moveScratch;
    mouse.curPos = [e.clientX, e.clientY];
  });

  document.addEventListener("mouseup", (e) => {
    mouse.action = mouseAction.none;
  });

  document.addEventListener("mousemove", (e) => {
    if (mouse.action == mouseAction.none) return;
    console.log(mouse.action, mouse);
    mouse.lastPos = mouse.curPos;
    mouse.curPos = [e.clientX, e.clientY];
    let multPart = Number(
      (SvgTag.getAttribute("originalSize") as string).split(" ")[1],
    );

    let viewBox: any = (SvgTag.getAttribute("viewBox") as string).split(" ");

    let mult = Number(viewBox[3]) / multPart;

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
        if (mouse.dragEle) mouse.dragEle.move(move[0], move[1]);
        break;
    }
  });

  SvgTag.addEventListener("wheel", (e) => {
    e.preventDefault();
    let way = e.deltaY;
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
}

function findBlockById(id: number): Block | null {
  for (let block of blockList) if (block.id == id) return block;
  return null;
}

function subscribeToDrag(element: any) {
  element.addEventListener(
    "mousedown",
    (e: MouseEvent) => {
      console.log("drag", element.id);
      if (e.button != 0 || mouse.action != mouseAction.none) return;
      mouse.curPos = [e.clientX, e.clientY];
      mouse.action = mouseAction.dragBlock;
      mouse.dragEle = findBlockById(Number(element.id.split("-")[1]));
      console.log(mouse.dragEle, Number(element.id.split("-")[1]));
    },
    //{ capture: true },
  );
}

function init() {
  initTimer();
  initEvents();
}

init();

//test
let gotoblock: goToBlock = new goToBlock(0, 0);
blockList.push(gotoblock);
gotoblock.addOption("test");
gotoblock.addOption("x");
gotoblock.addOption("valuegfdsgdfsgdfsgfds");
subscribeToDrag(gotoblock.container);
gotoblock.draw();
