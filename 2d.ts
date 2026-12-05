const canvas = document.createElement("canvas");
document.getElementById("cvs")?.append(canvas);
canvas.id = "canvas";
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
let spriteList: Sprite[] = [];

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let sprite of spriteList) {
    sprite.draw();
  }
}

class Sprite {
  id: string;
  //pos on canvas
  pos: { x: number; y: number } = { x: 0, y: 0 };
  //1 frame size
  size: { w: number; h: number } = { w: 16, h: 16 };
  //location of frame
  frameIndex: number = 0;
  //list of all files and sprite locations
  fileList: {
    file: HTMLImageElement;
    x: number;
    y: number;
    w: number;
    h: number;
  }[] = [];
  //list of all animation sequences
  animationList: any = {};
  currentAnimation = "idle";
  mirrorAnim = false;

  constructor(id: string, w: number, h: number) {
    this.id = id;
    this.size.w = w;
    this.size.h = h;

    spriteList.push(this);
  }

  addSprite(
    filename: string,
    posX: number,
    posY: number,
    w: number,
    h: number,
  ) {
    var img = new Image();
    img.src = filename;
    this.fileList.push({ file: img, x: posX, y: posY, w: w, h: h });
  }

  addAnimation(
    name: string,
    frameList: { x: number; y: number; file: number }[],
  ) {
    this.animationList[name] = frameList;
  }

  setAnimation(name: string) {
    if (!this.animationList[name]) return;
    this.currentAnimation = name;
  }

  draw() {
    if (
      this.frameIndex >
      this.animationList[this.currentAnimation].length - 1
    ) {
      this.frameIndex = 0;
    }
    let currentFrameInfo =
      this.animationList[this.currentAnimation][this.frameIndex];
    let currentFileInfo = this.fileList[currentFrameInfo.file];
    if (currentFileInfo && currentFrameInfo) {
      let img = ctx.drawImage(
        currentFileInfo.file,
        currentFrameInfo.x * this.size.w + currentFileInfo.x,
        currentFrameInfo.y * this.size.h + currentFileInfo.y,
        this.size.w,
        this.size.h,
        this.pos.x,
        this.pos.y,
        this.size.w,
        this.size.h,
      );
    }
    this.frameIndex++;
  }
}

//test

setInterval(draw, 150);

canvas.addEventListener("click", (e) => {
  if (e.ctrlKey) {
    sprite.currentAnimation == "walkR"
      ? sprite.setAnimation("walkL")
      : sprite.setAnimation("walkR");
  } else {
    sprite.currentAnimation == "idleR"
      ? sprite.setAnimation("idleL")
      : sprite.setAnimation("idleR");
  }
});

let sprite = new Sprite("Bot", 64, 128);
sprite.addSprite("./assets/0x72_16x16RobotTileset.v2.png", 832, 64, 13, 2);
sprite.addAnimation("idleR", [
  { x: 0, y: 1, file: 0 },
  { x: 1, y: 1, file: 0 },
  { x: 2, y: 1, file: 0 },
  { x: 3, y: 1, file: 0 },
]);

sprite.addAnimation("walkR", [
  { x: 5, y: 1, file: 0 },
  { x: 6, y: 1, file: 0 },
  { x: 7, y: 1, file: 0 },
  { x: 8, y: 1, file: 0 },
  { x: 9, y: 1, file: 0 },
  { x: 10, y: 1, file: 0 },
  { x: 11, y: 1, file: 0 },
  { x: 12, y: 1, file: 0 },
]);
sprite.addAnimation("idleL", [
  { x: 0, y: 0, file: 0 },
  { x: 1, y: 0, file: 0 },
  { x: 2, y: 0, file: 0 },
  { x: 3, y: 0, file: 0 },
]);

sprite.addAnimation("walkL", [
  { x: 5, y: 0, file: 0 },
  { x: 6, y: 0, file: 0 },
  { x: 7, y: 0, file: 0 },
  { x: 8, y: 0, file: 0 },
  { x: 9, y: 0, file: 0 },
  { x: 10, y: 0, file: 0 },
  { x: 11, y: 0, file: 0 },
  { x: 12, y: 0, file: 0 },
]);
sprite.setAnimation("idleR");
