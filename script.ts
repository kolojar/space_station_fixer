var timerPause = false;

// count time when tab is active
document.addEventListener("focus", () => {
  if (document.hasFocus()) {
    console.log("Tab je neaktivní");
    timerPause = true;
  } else {
    console.log("Tab je aktivní");
    timerPause = false;
  }
});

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
