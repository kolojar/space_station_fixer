import { goToBlock } from "./blocks.js";

/**
 * initializes a timer
 * @author matkolo1
 */
function init() {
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

init();

//test
let gotoblock: goToBlock = new goToBlock(0, 0);
gotoblock.addOption("test");
gotoblock.addOption("x");
gotoblock.addOption("valuegfdsgdfsgdfsgfds");
gotoblock.draw();
