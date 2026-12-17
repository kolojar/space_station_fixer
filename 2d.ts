const canvas = document.createElement("canvas");
document.getElementById("cvs")?.append(canvas);
canvas.id = "canvas";
canvas.width = (window.innerWidth / 10) * 6;
canvas.height = window.innerHeight;
let Pos = { x: 0, y: 0, last: { x: 0, y: 0 } };
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
let drawList: any[] = [];
let fileList: HTMLImageElement[] = [];

let lastFrame = 0;
function draw(t: number) {
  if (t - lastFrame >= 1000 / 12) {
    //console.log(t, lastFrame);
    ctx.clearRect(-5000, -5000, 10000, 10000);
    ctx.translate(Pos.x - Pos.last.x, Pos.y - Pos.last.y);
    Pos.last.x = Pos.x;
    Pos.last.y = Pos.y;
    let map = new Image();
    map.src = "./assets/claude4/MAPA_stanice.png";
    ctx.drawImage(map, 0, 0);
    let bg = new Image();
    bg.src = "./assets/claude3/mapa/MAPA_pozadi_velke.png";
    //ctx.drawImage(bg, -, dy) // add after claude sends it
    for (let d of drawList) {
      d.draw();
    }
    lastFrame = t;
  }
  requestAnimationFrame(draw);
}

canvas.addEventListener("mousedown", (e) => {
  //console.log("mousedown somewhere");
  if (mouse.action != mouseAction.none) return;
  mouse.action = mouseAction.moveMap;
  mouse.curPos = [e.clientX, e.clientY];
  canvas.classList.add("cursorMove");
});

enum AnimationState {
  none,
  animation,
  oneshot,
}

class Sprite {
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
  //list of all animation sequences (typescript doesn't support objects without predefined keys)
  animationList = new Map<string, { frames: { x: number; y: number; file: number }[]; nextAnim?: string }>();
  animationState = AnimationState.none;
  oneshotList = new Map<
    string,
    { frames: { x: number; y: number; file: number }[]; nextAnim?: string; nextOneshot?: string }
  >();
  currentAnimation = "idle";
  currentOneshot?: string;

  constructor(w: number, h: number) {
    this.size.w = w;
    this.size.h = h;
  }

  addFile(filename: string, posX: number, posY: number, w: number, h: number) {
    var img = new Image();
    img.src = filename;
    fileList.push(img);
    this.fileList.push({ file: img, x: posX, y: posY, w: w, h: h });
  }

  addAnimation(
    name: string,
    frameList: { x: number; y: number; file: number; xe?: number; ye?: number }[],
    nextAnim?: string,
  ) {
    this.animationList.set(name, { frames: [], nextAnim: nextAnim! });
    for (let frame of frameList) {
      if (!frame.xe && !frame.ye) {
        this.animationList.get(name)!.frames.push(frame);
        continue;
      }
      if (!frame.xe) frame.xe = frame.x;
      if (!frame.ye) frame.ye = frame.y;
      for (let y = frame.y; y <= frame.ye; y++) {
        for (let x = frame.x; x <= frame.xe; x++) {
          this.animationList.get(name)!.frames.push({ x: x, y: y, file: frame.file });
        }
      }
    }
    //console.log(this.animationList);
  }
  addOneshot(
    name: string,
    frameList: { x: number; y: number; file: number; xe?: number; ye?: number }[],
    nextAnim?: string,
    nextOneshot?: string,
  ) {
    {
      this.oneshotList.set(name, { frames: [], nextAnim: nextAnim!, nextOneshot: nextOneshot! });
      for (let frame of frameList) {
        if (!frame.xe && !frame.ye) {
          this.oneshotList.get(name)!.frames.push(frame);
          continue;
        }
        if (!frame.xe) frame.xe = frame.x;
        if (!frame.ye) frame.ye = frame.y;
        for (let y = frame.y; y <= frame.ye; y++) {
          for (let x = frame.x; x <= frame.xe; x++) {
            this.oneshotList.get(name)!.frames.push({ x: x, y: y, file: frame.file });
          }
        }
      }
    }
  }

  setAnimation(name: string) {
    if (!this.animationList.get(name)) return;
    this.currentAnimation = name;
  }
  setOneshot(name: string) {
    if (!this.oneshotList.get(name)) return false;
    if (this.currentOneshot) return false;
    this.currentOneshot = name;
    return true;
  }

  draw() {
    if (
      this.currentOneshot &&
      (this.animationState == AnimationState.none || this.animationState == AnimationState.oneshot)
    ) {
      this.animationState = AnimationState.oneshot;
      let currentFrameInfo = this.oneshotList.get(this.currentOneshot)!.frames[Math.abs(this.frameIndex)]!;
      let currentFileInfo = this.fileList[currentFrameInfo.file];
      //console.log(currentFrameInfo, currentFileInfo, this.frameIndex);
      if (currentFileInfo && currentFrameInfo) {
        ctx.drawImage(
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

      this.frameIndex--;
      if (Math.abs(this.frameIndex) > this.oneshotList.get(this.currentOneshot)!.frames.length - 1) {
        this.frameIndex = 0;
        let nextAnim = this.oneshotList.get(this.currentOneshot)!.nextAnim;
        let nextOneshot = this.oneshotList.get(this.currentOneshot)!.nextOneshot;
        delete this.currentOneshot;
        if (nextAnim) this.setAnimation(nextAnim);
        if (nextOneshot) this.setOneshot(nextOneshot);
        this.animationState = AnimationState.none;
      }
    } else if (this.animationState == AnimationState.none || this.animationState == AnimationState.animation) {
      this.animationState = AnimationState.animation;
      let currentFrameInfo = this.animationList.get(this.currentAnimation)!.frames![this.frameIndex]!;
      let currentFileInfo = this.fileList[currentFrameInfo.file];
      if (currentFileInfo && currentFrameInfo) {
        ctx.drawImage(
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
      if (this.frameIndex > this.animationList.get(this.currentAnimation)!.frames!.length - 1) {
        this.frameIndex = 0;
        this.animationState = AnimationState.none;
      }
    }
  }
}

class Model {
  spriteList: { sprite: Sprite; relPos: { x: number; y: number } }[] = [];
  syncList = new Map<
    string,
    {
      play: boolean | (() => boolean);
      list: { wait?: number; name?: string }[];
    }
  >();
  private _pos: { x: number; y: number } = { x: 0, y: 0 };
  public get pos(): { x: number; y: number } {
    return this._pos;
  }
  public set pos(value: { x: number; y: number }) {
    this._pos = value;
    for (let spriteItem of this.spriteList) {
      spriteItem.sprite.pos = { x: value.x + spriteItem.relPos.x, y: value.y + spriteItem.relPos.y };
    }
  }
  //for model specific info and functions
  customObject: Record<string, string | number | boolean | ((...param: any) => number | string | boolean)> = {};

  constructor(x: number, y: number) {
    this.pos = { x: x, y: y };
    drawList.push(this);
  }

  draw() {
    for (let spriteObj of this.spriteList) {
      spriteObj.sprite.draw();
    }
  }

  addSprite(sprite: Sprite, relPos: { x: number; y: number }) {
    sprite.pos = { x: this.pos.x + relPos.x, y: this.pos.y + relPos.y };
    this.spriteList.push({ sprite: sprite, relPos: relPos });
  }

  addSync(name: string, play: boolean | (() => boolean), ...spriteAnim: { name?: string; wait?: number }[]) {
    if (spriteAnim.length < this.spriteList.length) return;
    this.syncList.set(name, { play: play, list: spriteAnim });
  }
  playSync(name: string) {
    let sync = this.syncList.get(name);
    if (!sync) return [false, "sync false"];
    if (typeof sync.play === "boolean" && !sync.play) return [false, "bool, false"];
    if (typeof sync.play === "function" && !sync.play()) {
      //console.log(sync.play, sync.play());
      return false;
    }
    for (let i = 0; i < this.spriteList.length; i++) {
      if (!sync.list[i] || !sync.list[i]!.name) continue;
      let sprite = this.spriteList[i]?.sprite;
      let thisSync = sync.list[i]!.name!.replace(/\{(\w+)\}/g, (_, key) => {
        const val = this.customObject[key];
        if (typeof val === "function") return val() as string;
        return val?.toString() ?? `{${key}}`;
      });
      //console.log(thisSync, sync.list[i]);
      if (!sprite?.oneshotList.get(thisSync)) return [false, "wrong name", thisSync];
      sprite?.setOneshot(thisSync!);
    }
    return true;
  }
}

//test

function preloadImages(urls: string[]) {
  return Promise.all(
    urls.map(
      (src) =>
        new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error(`Failed: ${src}`));
          img.src = src;
        }),
    ),
  );
}

// Usage
preloadImages([
  "./assets/claude4/STOR_idle.png",
  "./assets/claude4/HEATER_kapacita4.png",
  "./assets/claude4/HEAT_L.png",
]).then(() => {
  console.log("All loaded!");
  requestAnimationFrame(draw);
});

let click = 0;
canvas.addEventListener("click", (e) => {
  switch (click) {
    case 0:
      heat.playSync("run");
      stor.playSync("insert-ice");
      break;
    case 1:
      heat.playSync("flush");
      console.log(stor.playSync("request-fuse"));
      ctx.translate(100, 0);
      break;
    case 2:
      heat.playSync("run");
      break;
    case 3:
      heat.playSync("flush");
      ctx.translate(-100, 0);
      break;
    case 4:
      heat.playSync("bottle");
      click = -1;
      break;
  }
  click++;
});

/*let sprite = new Sprite(64, 128);
sprite.addFile("./assets/0x72_16x16RobotTileset.v2.png", 832, 64, 13, 2);
sprite.addAnimation("idleR", [{ x: 0, y: 1, file: 0, xe: 3 }]);
sprite.addAnimation("walkR", [{ x: 5, y: 1, file: 0, xe: 12 }]);
sprite.addAnimation("idleL", [{ x: 0, y: 0, file: 0, xe: 3 }]);
sprite.addAnimation("walkL", [{ x: 5, y: 0, file: 0, xe: 12 }]);
sprite.setAnimation("idleR");*/

function defineHEAT() {
  let tank = new Sprite(112, 128);
  tank.addFile("./assets/claude4/HEATER_kapacita4.png", 112, 0, 24, 30);
  tank.addAnimation("idle0", [{ x: 0, y: 0, file: 0, xe: 23 }]);
  tank.addAnimation("idle1", [{ x: 0, y: 1, file: 0, xe: 23 }]);
  tank.addAnimation("idle2", [{ x: 0, y: 2, file: 0, xe: 23 }]);
  tank.addAnimation("idle3", [{ x: 0, y: 3, file: 0, xe: 23 }]);
  tank.addAnimation("idle4", [{ x: 0, y: 4, file: 0, xe: 23 }]);
  tank.addAnimation("idle5", [{ x: 0, y: 5, file: 0, xe: 23 }]);
  tank.addAnimation("idle6", [{ x: 0, y: 6, file: 0, xe: 23 }]);
  tank.addAnimation("idle7", [{ x: 0, y: 7, file: 0, xe: 23 }]);
  tank.addAnimation("idle8", [{ x: 0, y: 8, file: 0, xe: 23 }]);
  tank.addOneshot("fill1", [{ x: 0, y: 9, file: 0, xe: 23 }], "idle1");
  tank.addOneshot("fill2", [{ x: 0, y: 10, file: 0, xe: 23 }], "idle2");
  tank.addOneshot("fill3", [{ x: 0, y: 11, file: 0, xe: 23 }], "idle3");
  tank.addOneshot("fill4", [{ x: 0, y: 12, file: 0, xe: 23 }], "idle4");
  tank.addOneshot("fill5", [{ x: 0, y: 13, file: 0, xe: 23 }], "idle5");
  tank.addOneshot("fill6", [{ x: 0, y: 14, file: 0, xe: 23 }], "idle6");
  tank.addOneshot("fill7", [{ x: 0, y: 15, file: 0, xe: 23 }], "idle7");
  tank.addOneshot("fill8", [{ x: 0, y: 16, file: 0, xe: 23 }], "idle8");
  tank.addOneshot("spill8", [{ x: 0, y: 17, file: 0, xe: 23, ye: 18 }], "idle6");
  tank.addOneshot("spill7", [{ x: 0, y: 19, file: 0, xe: 23, ye: 20 }], "idle5");
  tank.addOneshot("spill6", [{ x: 0, y: 21, file: 0, xe: 23, ye: 22 }], "idle4");
  tank.addOneshot("spill5", [{ x: 0, y: 23, file: 0, xe: 23, ye: 24 }], "idle3");
  tank.addOneshot("spill4", [{ x: 0, y: 25, file: 0, xe: 23, ye: 26 }], "idle2");
  tank.addOneshot("spill3", [{ x: 0, y: 27, file: 0, xe: 23, ye: 28 }], "idle1");
  tank.addOneshot("spill2", [{ x: 0, y: 29, file: 0, xe: 23, ye: 30 }], "idle0");
  tank.setAnimation("idle0");

  let heater = new Sprite(128, 128);
  heater.addFile("./assets/claude4/HEAT_L.png", 128, 0, 24, 6);
  heater.addAnimation("idle", [{ x: 0, y: 0, file: 0, xe: 23 }]);
  heater.addOneshot("insertIce", [{ x: 0, y: 1, file: 0, xe: 23 }], undefined, "heat");
  heater.addOneshot("heat", [{ x: 0, y: 2, file: 0, xe: 23, ye: 3 }], "idleFull");
  heater.addOneshot("flush", [{ x: 0, y: 4, file: 0, xe: 23 }], "idle");
  heater.addAnimation("idleFull", [{ x: 0, y: 5, file: 0, xe: 23 }]);
  heater.addAnimation("empty", [{ x: 0, y: 6, file: 0, xe: 23 }]);

  let heat = new Model(50, 50);
  heat.addSprite(heater, { x: 0, y: 0 });
  heat.addSprite(tank, { x: 128, y: 0 });
  heat.customObject.waterLevel = 0;
  heat.customObject.riseLevel = () => {
    return ++(heat.customObject.waterLevel as number);
  };
  heat.customObject.lowerLevel = () => {
    (heat.customObject.waterLevel as number) -= 2;
    return (heat.customObject.waterLevel as number) + 2;
  };
  heat.addSync("run", true, { name: "insertIce" }, {});
  heat.addSync(
    "flush",
    () => {
      return (heat.customObject.waterLevel as number) + 1 <= 8;
    },
    { name: "flush" },
    { name: "fill{riseLevel}" },
  );
  heat.addSync(
    "bottle",
    () => {
      return (heat.customObject.waterLevel as number) - 2 >= 0;
    },
    {},
    { name: "spill{lowerLevel}" },
  );
  return heat;
}
function defineSTOR() {
  let stor = new Model(0, 250);
  let storage = new Sprite(240, 176);
  stor.addSprite(storage, { x: 0, y: 0 });

  storage.addFile("./assets/claude4/STOR_idle.png", 240, 0, 24, 9);
  storage.addAnimation("idle", [
    { x: 0, y: 0, file: 0, xe: 23 },
    { x: 0, y: 7, file: 0, xe: 23 },
  ]);
  storage.addOneshot("closeDoor", [{ x: 0, y: 1, file: 0, xe: 23 }], "idle");
  storage.addOneshot("idle1", [{ x: 0, y: 2, file: 0, xe: 23, ye: 3 }], "idle");
  storage.addOneshot("idle2", [{ x: 0, y: 5, file: 0, xe: 23, ye: 6 }], "idle");
  storage.addOneshot("idle3", [{ x: 0, y: 8, file: 0, xe: 23, ye: 9 }], "idle");

  for (let i = 0; i <= itemList.fuse; i++) {
    addItemToStorage(i, stor);
  }

  let co = stor.customObject;
  co.ice = 5;
  co.fuse = 1;

  return stor;
}
function addItemToStorage(item: itemList, lStor = stor) {
  lStor.spriteList[0]!.sprite.addFile("./assets/claude4/STOR_" + itemList[item] + ".png", 240, 0, 24, 5);

  lStor.spriteList[0]!.sprite.addOneshot(
    "request-" + itemList[item],
    [{ x: 0, y: 0, file: lStor.spriteList[0]!.sprite.fileList.length - 1, xe: 23, ye: 1 }],
    undefined,
    "closeDoor",
  );
  lStor.spriteList[0]!.sprite.addOneshot("insert-" + itemList[item], [
    { x: 0, y: 2, file: lStor.spriteList[0]!.sprite.fileList.length - 1, xe: 23, ye: 3 },
  ]);
  lStor.spriteList[0]!.sprite.addOneshot("no-" + itemList[item], [
    { x: 0, y: 4, file: lStor.spriteList[0]!.sprite.fileList.length - 1, xe: 23 },
  ]);
  lStor.addSync(
    "request-" + itemList[item],
    () => {
      console.log(itemList[item], lStor.customObject[itemList[item]]);
      if ((lStor.customObject[itemList[item]] as number) > 0) {
        (lStor.customObject[itemList[item]] as number)--;
        return true;
      }
      console.log(lStor.spriteList[0]!.sprite.setOneshot("no-" + itemList[item]));
      return false;
    },
    { name: "request-" + itemList[item] },
  );
  lStor.addSync(
    "insert-" + itemList[item],
    () => {
      (stor.customObject[itemList[item]] as number)++;
      return true;
    },
    {
      name: "insert-" + itemList[item],
    },
  );
  lStor.customObject[itemList[item]] = 0;
}

const heat = defineHEAT();
const stor = defineSTOR();
declare global {
  var roomList: string[];
}
globalThis.roomList = ["HEAT", "STOR"];

export {};
