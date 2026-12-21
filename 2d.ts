const canvas = document.createElement("canvas");
document.getElementById("cvs")?.append(canvas);
canvas.id = "canvas";
canvas.width = (window.innerWidth / 10) * 6;
canvas.height = window.innerHeight;
let Pos = { x: 0, y: 0, last: { x: 0, y: 0 } };
declare global {
  var ctx: CanvasRenderingContext2D;
}
globalThis.ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
let drawList: drawable[] = [];
let fileList: HTMLImageElement[] = [];
let map = new Image();
map.src = "./assets/claude4/MAPA_stanice.png";
let bg = new Image();
bg.src = "./assets/claude4/MAPA_pozadi_velke.png";

interface drawable {
  draw(): void | boolean;
}

type Return = [boolean, string?];

let lastFrame = 0;
function draw(t: number) {
  if (t - lastFrame >= 1000 / 12) {
    //console.log(t, lastFrame);
    ctx.clearRect(-5000, -5000, 10000, 10000);
    ctx.translate(Pos.x - Pos.last.x, Pos.y - Pos.last.y);
    Pos.last.x = Pos.x;
    Pos.last.y = Pos.y;
    ctx.drawImage(bg, -992, -1136);
    ctx.drawImage(map, 0, 0);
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

class Sprite implements drawable {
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
  animationQueue: string[] = [];
  oneshotWait: {
    remain: number;
    os?: string;
  } = { remain: 0 };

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

  setAnimation(name: string): Return {
    if (!this.animationList.get(name)) return [false, "no: " + name];
    if (this.animationState == AnimationState.none) this.currentAnimation = name;
    else {
      this.animationQueue.push(name);
    }
    return [true];
  }
  setOneshot(name: string, wait?: number): Return {
    if (!this.oneshotList.get(name)) return [false, "no:" + name];
    if (this.currentOneshot) return [false, "oneshot playing"];
    if (wait) this.oneshotWait = { remain: wait, os: name };
    else this.currentOneshot = name;

    return [true];
  }

  draw() {
    this.oneshotWait.remain--;
    if (
      this.currentOneshot &&
      (this.animationState == AnimationState.none || this.animationState == AnimationState.oneshot)
    ) {
      this.animationState = AnimationState.oneshot;
      let currentFrameInfo = this.oneshotList.get(this.currentOneshot)!.frames[this.frameIndex]!;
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

      this.frameIndex++;
      if (this.frameIndex > this.oneshotList.get(this.currentOneshot)!.frames.length - 1) {
        this.frameIndex = 0;
        if (this.oneshotWait.os && this.oneshotWait.remain <= 0) {
          this.setOneshot(this.oneshotWait.os);
          delete this.oneshotWait.os;
          return;
        }
        let nextAnim = this.oneshotList.get(this.currentOneshot)!.nextAnim;
        let nextOneshot = this.oneshotList.get(this.currentOneshot)!.nextOneshot;
        delete this.currentOneshot;
        this.animationState = AnimationState.none;
        if (nextAnim) this.setAnimation(nextAnim);
        if (nextOneshot) this.setOneshot(nextOneshot);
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
        if (this.oneshotWait.os && this.oneshotWait.remain <= 0) {
          this.setOneshot(this.oneshotWait.os);
          delete this.oneshotWait.os;
          return;
        }
      } else this.animationState = AnimationState.none;
      if (this.animationQueue[0]) {
        this.setAnimation(this.animationQueue[0]);
        this.animationQueue = this.animationQueue.splice(0, 1);
      }
    }
  }
}

class Model implements drawable {
  spriteList: { sprite: Sprite; relPos: { x: number; y: number } }[] = [];
  syncList = new Map<
    string,
    {
      play: boolean | (() => boolean);
      list: { wait?: number; name?: string; anim?: string }[];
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

  addSync(
    name: string,
    play: boolean | (() => boolean),
    ...spriteAnim: { name?: string; wait?: number; anim?: string }[]
  ) {
    if (spriteAnim.length < this.spriteList.length) return;
    this.syncList.set(name, { play: play, list: spriteAnim });
  }
  playSync(name: string): Return {
    let sync = this.syncList.get(name);
    if (!sync) return [false, "no sync"];
    if (typeof sync.play === "boolean" && !sync.play) return [false, "play, false"];
    if (typeof sync.play === "function" && !sync.play()) {
      return [false, "play(), false"];
    }
    for (let i = 0; i < this.spriteList.length; i++) {
      if (!sync.list[i]) continue;
      let sprite = this.spriteList[i]?.sprite;
      if (sync.list[i]!.name) {
        let thisSync = sync.list[i]!.name!.replace(/\{(\w+)\}/g, (_, key) => {
          const val = this.customObject[key];
          if (typeof val === "function") return val() as string;
          return val?.toString() ?? `{${key}}`;
        });

        let res = sprite?.setOneshot(thisSync!, sync.list[i]?.wait);
        if (!res || !res[0]) return [false, res ? res[1]! : "undefined"];
      }
      if (sync.list[i]!.anim) {
        let thisSync = sync.list[i]!.anim!.replace(/\{(\w+)\}/g, (_, key) => {
          const val = this.customObject[key];
          if (typeof val === "function") return val() as string;
          return val?.toString() ?? `{${key}}`;
        });

        let res = sprite?.setAnimation(thisSync!);
        if (!res || !res[0]) return [false, res ? res[1]! : "undefined"];
      }
    }
    return [true];
  }
}

//test

/*function preloadImages(urls: string[]) {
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


preloadImages([
  "./assets/claude4/STOR_idle.png",
  "./assets/claude4/HEATER_kapacita4.png",
  "./assets/claude4/HEAT_L.png",
]).then(() => {
  console.log("All loaded!");
});*/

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
      gen.customObject.waterLevel = 4;
      console.log(gen.playSync("flood"));
      break;
    case 2:
      heat.playSync("run");
      gen.playSync("drain");
      break;
    case 3:
      heat.playSync("flush");
      break;
    case 4:
      heat.playSync("bottle");
      click = -1;
      break;
  }
  click++;
});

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

  let heat = new Model(1536 + 168 - 120, 816 - 128);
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
} // add check for ice in dispenser, fullness, water
function defineSTOR() {
  let stor = new Model(880 + 160 - 120, 1632 / 2 - 176);
  let storage = new Sprite(240, 176);
  stor.addSprite(storage, { x: 0, y: 0 });

  storage.addFile("./assets/claude4/STOR_idle.png", 240, 0, 24, 18);
  storage.addAnimation("idle", [{ x: 0, y: 13, file: 0, xe: 23, ye: 14 }]);
  storage.addOneshot("closeDoor", [{ x: 0, y: 1, file: 0, xe: 23, ye: 2 }], "idle");
  //storage.addOneshot("idle1", [{ x: 0, y: 3, file: 0, xe: 23, ye: 3 }], "idle");
  //storage.addOneshot("idle2", [{ x: 0, y: 5, file: 0, xe: 23, ye: 6 }], "idle");
  //storage.addOneshot("idle3", [{ x: 0, y: 8, file: 0, xe: 23, ye: 9 }], "idle");

  for (let i = 0; i <= itemList.fuse; i++) {
    addItemToStorage(i, stor);
  }

  let co = stor.customObject;
  co.ice = 5;
  co.fuse = 1;

  return stor;
}
function defineGEN() {
  let gen = new Model(128 + 832 / 4 - 340 / 2, 1632 / 2 - 241);
  let hold = new Sprite(136, 107);
  hold.pos = { x: 128 + 832 / 4 - 340 / 2 + 104, y: 1632 / 2 - 107 };
  hold.addFile("./assets/claude4/PODPERY_generatoru.png", 0, 0, 1, 1);
  hold.addAnimation("idle", [{ x: 0, y: 0, file: 0 }]);
  drawList.push(hold);

  let connWater = new Sprite(72, 80);
  connWater.addFile("./assets/claude4/SPOJ_voda.png", 72, 0, 48, 6);
  connWater.addAnimation("off", [{ x: 0, y: 0, file: 0, xe: 47 }]);
  connWater.addOneshot("start", [{ x: 0, y: 1, file: 0, xe: 47 }], "idle");
  connWater.addAnimation("idle", [{ x: 0, y: 2, file: 0, xe: 47 }]);
  connWater.addAnimation("highOutput", [{ x: 0, y: 3, file: 0, xe: 47 }]);
  connWater.addOneshot("stop", [{ x: 0, y: 4, file: 0, xe: 47 }], "off");
  connWater.addAnimation("flooded", [
    { x: 30, y: 6, file: 0, xe: 47 },
    { x: 30, y: 6, file: 0, xe: 47 },
    { x: 30, y: 6, file: 0, xe: 41 },
  ]);
  connWater.addOneshot("flood", [{ x: 0, y: 6, file: 0, xe: 47 }], "flooded");
  connWater.addOneshot("drain", [{ x: 0, y: 7, file: 0, xe: 47 }], "off");
  gen.addSprite(connWater, { x: 152, y: 105 });

  let connH = new Sprite(64, 88);
  connH.addFile("./assets/claude4/SPOJ_vodik.png", 64, 0, 47, 5);
  connH.addAnimation("off", [{ x: 0, y: 0, file: 0, xe: 47 }]);
  connH.addOneshot("start", [{ x: 0, y: 1, file: 0, xe: 47 }], "idle");
  connH.addAnimation("idle", [{ x: 0, y: 2, file: 0, xe: 47 }]);
  connH.addAnimation("highOutput", [{ x: 0, y: 3, file: 0, xe: 47 }]);
  connH.addOneshot("stop", [{ x: 0, y: 4, file: 0, xe: 47 }], "off");
  gen.addSprite(connH, { x: 71, y: 48 });

  let connPlus = new Sprite(136, 184);
  connPlus.addFile("./assets/claude4/SPOJ_kabel_nabity.png", 136, 0, 48, 6);
  connPlus.addAnimation("idle", [{ x: 0, y: 2, file: 0, xe: 47 }]);
  connPlus.addAnimation("off", [{ x: 0, y: 0, file: 0, xe: 47 }]);
  connPlus.addAnimation("highOutput", [{ x: 0, y: 3, file: 0, xe: 47 }]);
  connPlus.addOneshot("start", [{ x: 0, y: 1, file: 0, xe: 47 }], "idle");
  connPlus.addOneshot("stop", [{ x: 0, y: 4, file: 0, xe: 47 }], "off");
  connPlus.addAnimation("over", [{ x: 0, y: 5, file: 0, xe: 47 }]);
  gen.addSprite(connPlus, { x: 166, y: 3 });

  let connMinus = new Sprite(104, 160);
  connMinus.addFile("./assets/claude4/SPOJ_kabel_zpetny.png", 104, 0, 48, 6);
  connMinus.addAnimation("idle", [{ x: 0, y: 2, file: 0, xe: 47 }]);
  connMinus.addAnimation("off", [{ x: 0, y: 0, file: 0, xe: 47 }]);
  connMinus.addAnimation("highOutput", [{ x: 0, y: 3, file: 0, xe: 47 }]);
  connMinus.addOneshot("start", [{ x: 0, y: 1, file: 0, xe: 47 }], "idle");
  connMinus.addOneshot("stop", [{ x: 0, y: 4, file: 0, xe: 47 }], "off");
  connMinus.addAnimation("over", [{ x: 0, y: 5, file: 0, xe: 47 }]);
  gen.addSprite(connMinus, { x: 182, y: 21 });

  let h2 = new Sprite(80, 128);
  h2.addFile("./assets/claude4/H2_klid.png", 80, 0, 48, 10);
  h2.addFile("./assets/claude4/H2_vlozeni.png", 80, 0, 48, 9);
  h2.addFile("./assets/claude4/H2_vyprazdnovani.png", 80, 0, 48, 9);
  h2.addAnimation("idle0", [{ x: 0, y: 0, file: 0, xe: 47 }]);
  h2.setAnimation("idle0");
  h2.addAnimation("idle1", [{ x: 0, y: 1, file: 0, xe: 47 }]);
  h2.addAnimation("idle2", [{ x: 0, y: 2, file: 0, xe: 47 }]);
  h2.addAnimation("idle3", [{ x: 0, y: 3, file: 0, xe: 47 }]);
  h2.addAnimation("idle4", [{ x: 0, y: 4, file: 0, xe: 47 }]);
  h2.addAnimation("idle5", [{ x: 0, y: 5, file: 0, xe: 47 }]);
  h2.addAnimation("idle6", [{ x: 0, y: 6, file: 0, xe: 47 }]);
  h2.addAnimation("idle7", [{ x: 0, y: 7, file: 0, xe: 47 }]);
  h2.addAnimation("idle8", [{ x: 0, y: 8, file: 0, xe: 47 }]);
  h2.addAnimation("idle9", [{ x: 0, y: 9, file: 0, xe: 47 }]);
  h2.addAnimation("idle10", [{ x: 0, y: 10, file: 0, xe: 47 }]);
  h2.addOneshot("fill0", [{ x: 0, y: 0, file: 1, xe: 47 }], "idle1");
  h2.addOneshot("fill1", [{ x: 0, y: 1, file: 1, xe: 47 }], "idle2");
  h2.addOneshot("fill2", [{ x: 0, y: 2, file: 1, xe: 47 }], "idle3");
  h2.addOneshot("fill3", [{ x: 0, y: 3, file: 1, xe: 47 }], "idle4");
  h2.addOneshot("fill4", [{ x: 0, y: 4, file: 1, xe: 47 }], "idle5");
  h2.addOneshot("fill5", [{ x: 0, y: 5, file: 1, xe: 47 }], "idle6");
  h2.addOneshot("fill6", [{ x: 0, y: 6, file: 1, xe: 47 }], "idle7");
  h2.addOneshot("fill7", [{ x: 0, y: 7, file: 1, xe: 47 }], "idle8");
  h2.addOneshot("fill8", [{ x: 0, y: 8, file: 1, xe: 47 }], "idle9");
  h2.addOneshot("fill9", [{ x: 0, y: 9, file: 1, xe: 47 }], "idle10");
  h2.addOneshot("drain1", [{ x: 0, y: 0, file: 2, xe: 47 }], "idle0");
  h2.addOneshot("drain2", [{ x: 0, y: 1, file: 2, xe: 47 }], "idle1");
  h2.addOneshot("drain3", [{ x: 0, y: 2, file: 2, xe: 47 }], "idle2");
  h2.addOneshot("drain4", [{ x: 0, y: 3, file: 2, xe: 47 }], "idle3");
  h2.addOneshot("drain5", [{ x: 0, y: 4, file: 2, xe: 47 }], "idle4");
  h2.addOneshot("drain6", [{ x: 0, y: 5, file: 2, xe: 47 }], "idle5");
  h2.addOneshot("drain7", [{ x: 0, y: 6, file: 2, xe: 47 }], "idle6");
  h2.addOneshot("drain8", [{ x: 0, y: 7, file: 2, xe: 47 }], "idle7");
  h2.addOneshot("drain9", [{ x: 0, y: 8, file: 2, xe: 47 }], "idle8");
  h2.addOneshot("drain10", [{ x: 0, y: 9, file: 2, xe: 47 }], "idle9");
  gen.addSprite(h2, { x: 1, y: 113 });

  let water = new Sprite(176, 128);
  water.addFile("./assets/claude4/WATER.png", 176, 0, 48, 15);
  water.addAnimation("idle0", [{ x: 0, y: 0, file: 0, xe: 47 }]);
  water.setAnimation("idle0");
  water.addAnimation("idle1", [{ x: 0, y: 1, file: 0, xe: 47 }]);
  water.addAnimation("idle2", [{ x: 0, y: 2, file: 0, xe: 47 }]);
  water.addAnimation("idle3", [{ x: 0, y: 3, file: 0, xe: 47 }]);
  water.addAnimation("idle4", [{ x: 0, y: 4, file: 0, xe: 47 }]);
  water.addOneshot("fastFill0", [{ x: 0, y: 5, file: 0, xe: 47 }], "idle1");
  water.addOneshot("fastFill1", [{ x: 0, y: 6, file: 0, xe: 47 }], "idle2");
  water.addOneshot("fastFill2", [{ x: 0, y: 7, file: 0, xe: 47 }], "idle3");
  water.addOneshot("fastFill3", [{ x: 0, y: 8, file: 0, xe: 47 }], "idle4");
  water.addOneshot("drain4", [{ x: 0, y: 9, file: 0, xe: 47 }], "idle2");
  water.addOneshot("drain3", [{ x: 0, y: 10, file: 0, xe: 47 }], "idle1");
  water.addOneshot("drain2", [{ x: 0, y: 11, file: 0, xe: 47 }], "idle0");
  water.addFile("./assets/claude4/WATER_dlouhe_plneni_1.png", 176, 0, 24, 9);
  water.addOneshot("slowFill0", [{ x: 0, y: 0, file: 1, xe: 23, ye: 9 }], "idle1");
  water.addFile("./assets/claude4/WATER_dlouhe_plneni_2.png", 176, 0, 24, 9);
  water.addOneshot("slowFill1", [{ x: 0, y: 0, file: 2, xe: 23, ye: 9 }], "idle2");
  water.addFile("./assets/claude4/WATER_dlouhe_plneni_3.png", 176, 0, 24, 9);
  water.addOneshot("slowFill2", [{ x: 0, y: 0, file: 3, xe: 23, ye: 9 }], "idle3");
  water.addFile("./assets/claude4/WATER_dlouhe_plneni_4.png", 176, 0, 24, 9);
  water.addOneshot("slowFill3", [{ x: 0, y: 0, file: 4, xe: 23, ye: 9 }], "idle4");
  gen.addSprite(water, { x: 70, y: 113 });

  let generator = new Sprite(112, 128);
  generator.addFile("./assets/claude4/GENERATOR_idle.png", 112, 0, 16, 3);
  generator.addAnimation("idle", [{ x: 0, y: 0, file: 0, xe: 15, ye: 2 }]);
  generator.addFile("./assets/claude4/GENERATOR_odvodneni.png", 112, 0, 16, 3);
  generator.addOneshot("drain", [{ x: 0, y: 0, file: 1, xe: 15, ye: 2 }], "off");
  generator.addFile("./assets/claude4/GENERATOR_plny_vykon.png", 112, 0, 16, 3);
  generator.addAnimation("highOutput", [{ x: 0, y: 0, file: 2, xe: 15, ye: 2 }]);
  generator.addFile("./assets/claude4/GENERATOR_start.png", 112, 0, 16, 3);
  generator.addOneshot("start", [{ x: 0, y: 0, file: 3, xe: 15, ye: 2 }], "idle");
  generator.addFile("./assets/claude4/GENERATOR_vypnuti_dosel_vodik.png", 112, 0, 16, 3);
  generator.addOneshot("empty", [{ x: 0, y: 0, file: 4, xe: 15, ye: 2 }], "off");
  generator.addFile("./assets/claude4/GENERATOR_vypnuto_idle.png", 112, 0, 16, 3);
  generator.addAnimation("off", [{ x: 0, y: 0, file: 5, xe: 15, ye: 2 }]);
  generator.addFile("./assets/claude4/GENERATOR_zaplaveni.png", 112, 0, 16, 3);
  generator.addOneshot(
    "flood",
    [
      { x: 0, y: 0, file: 6, xe: 15, ye: 1 },
      { x: 0, y: 2, file: 6, xe: 11 },
      { x: 8, y: 2, file: 6, xe: 11 },
    ],
    "flooded",
  );
  generator.addFile("./assets/claude4/GENERATOR_zaplaveno_smycka.png", 112, 0, 16, 3);
  generator.addAnimation("flooded", [{ x: 0, y: 0, file: 7, xe: 15, ye: 2 }]);
  gen.addSprite(generator, { x: 104, y: 6 });

  let trans = new Sprite(96, 128);
  trans.addFile("./assets/claude4/TRAFO_klid.png", 96, 0, 1, 48);
  trans.addAnimation("idle", [{ x: 0, y: 0, file: 0, xe: 47 }]);
  trans.addFile("./assets/claude4/TRAFO_idle_off.png", 96, 0, 48, 1);
  trans.addAnimation("off", [{ x: 0, y: 0, file: 1, xe: 47 }]);
  trans.addFile("./assets/claude4/TRAFO_start.png", 96, 0, 48, 1);
  trans.addOneshot("start", [{ x: 0, y: 0, file: 2, xe: 47 }], "idle");
  trans.addFile("./assets/claude4/TRAFO_stop.png", 96, 0, 48, 1);
  trans.addOneshot("stop", [{ x: 0, y: 0, file: 3, xe: 47 }], "off");
  gen.addSprite(trans, { x: 244, y: 113 });

  let co = gen.customObject;
  co.off = false;
  co.flooded = false;
  co.waterLevel = 0;
  co.hydrogenLevel = 5;
  h2.setAnimation("idle5");
  co.high = false;
  co.riseLevel = () => {
    return (co.waterLevel as number)++;
  };
  co.lowerLevel = () => {
    (co.waterLevel as number) -= 2;
    return (co.waterLevel as number) + 2;
  };

  //connWater, connH, connPlus, connMinus, h2, water, generator, trans
  gen.addSync(
    "stop",
    () => {
      if (!co.off && !co.flooded) {
        co.off = true;
        return true;
      }
      return false;
    },
    { name: "stop" },
    { name: "stop" },
    { name: "stop" },
    { name: "stop" },
    {},
    {},
    { name: "stop" },
    { name: "stop" },
  );
  gen.addSync(
    "flood",
    () => {
      if (!co.off && co.waterLevel == 4) {
        co.flooded = true;
        return true;
      }
      return false;
    },
    { name: "flood" },
    { name: "stop", wait: 47 },
    { name: "stop", wait: 47 },
    { name: "stop", wait: 47 },
    {},
    {},
    { name: "flood", wait: 47 },
    { name: "stop", wait: 47 },
  );
  gen.addSync(
    "start",
    () => {
      return co.off as boolean;
    },
    { name: "start" },
    { name: "start" },
    { name: "start" },
    { name: "start" },
    {},
    {},
    { name: "start" },
    { name: "start" },
  );
  gen.addSync(
    "drain",
    () => {
      if (co.flooded && (co.waterLevel as number) < 4) {
        co.flooded = false;
        co.off = true;
        return true;
      }
      return false;
    },
    { name: "drain", wait: 47 },
    {},
    {},
    {},
    {},
    { name: "fastFill{riseLevel}" },
    { name: "drain" },
    {},
  );

  return gen;
}

function addItemToStorage(item: itemList, lStor = stor) {
  lStor.spriteList[0]!.sprite.addFile("./assets/claude4/STOR_" + itemList[item] + ".png", 240, 0, 24, 10);

  lStor.spriteList[0]!.sprite.addOneshot(
    "request-" + itemList[item],
    [{ x: 0, y: 0, file: lStor.spriteList[0]!.sprite.fileList.length - 1, xe: 23, ye: 3 }],
    undefined,
    "closeDoor",
  );
  lStor.spriteList[0]!.sprite.addOneshot("insert-" + itemList[item], [
    { x: 0, y: 4, file: lStor.spriteList[0]!.sprite.fileList.length - 1, xe: 23, ye: 7 },
  ]);
  lStor.spriteList[0]!.sprite.addOneshot("no-" + itemList[item], [
    { x: 0, y: 8, file: lStor.spriteList[0]!.sprite.fileList.length - 1, xe: 23, ye: 9 },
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

let heat: Model, stor: Model, gen: Model;
start();
function start() {
  heat = defineHEAT();
  stor = defineSTOR();
  gen = defineGEN();
  requestAnimationFrame(draw);
}
declare global {
  var roomList: string[];
}
globalThis.roomList = ["HEAT", "STOR", "GEN"];

export {};
