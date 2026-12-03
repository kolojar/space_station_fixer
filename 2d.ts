const canvas = document.createElement("canvas");
document.getElementById("cvs")?.append(canvas);
canvas.addEventListener("click", () => {
  setInterval(draw, 500);
});
canvas.id = "canvas";
canvas.style;
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
//ctx.scale(8, 8);
ctx.imageSmoothingQuality;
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
  fileList: { file: HTMLImageElement; x: number; y: number; w: number; h: number }[] = [];
  //list of all animation sequences
  animationList: any = {};
  currentAnimation = "idle";

  constructor(id: string, w: number, h: number) {
    this.id = id;
    this.size.w = w;
    this.size.h = h;

    spriteList.push(this);
  }

  addSprite(filename: string, posX: number, posY: number, w: number, h: number) {
    var img = new Image();
    img.src = filename;
    this.fileList.push({ file: img, x: posX, y: posY, w: w, h: h });
  }

  addAnimation(name: string, frameList: { x: number; y: number; file: number }[]) {
    this.animationList[name] = frameList;
  }

  setAnimation(name: string) {
    if (!this.animationList[name]) return;
    this.currentAnimation = name;
  }

  draw() {
    let currentFrameInfo = this.animationList[this.currentAnimation][this.frameIndex];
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
        128,
        128,
      );
    }
    this.frameIndex++;
    if (this.frameIndex > this.animationList[this.currentAnimation].length - 1) {
      this.frameIndex = 0;
    }
  }
}

//test

let sprite = new Sprite("Bot", 16, 16);
sprite.addSprite("./assets/bot-front.png", 0, 0, 4, 1);
sprite.addAnimation("walk", [
  { x: 0, y: 0, file: 0 },
  { x: 1, y: 0, file: 0 },
  { x: 0, y: 0, file: 0 },
  { x: 3, y: 0, file: 0 },
]);
sprite.setAnimation("walk");
