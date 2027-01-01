const canvas = document.createElement("canvas");
const SPEED = 1000 / 12;
document.getElementById("cvs")?.append(canvas);
canvas.id = "canvas";
canvas.width = (window.innerWidth / 10) * 6;
canvas.height = window.innerHeight;
let Pos = { x: 0, y: 0, last: { x: 0, y: 0 } };
/*declare global {
  var ctx: CanvasRenderingContext2D;
}
globalThis.*/
let ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
/** list of drawable objects */
let drawList: drawable[] = [];

let map = new Image();
map.src = "./assets/inUse/MAPA_stanice_kratka.png";
let bg = new Image();
bg.src = "./assets/inUse/MAPA_pozadi_velke.png";

/**  */
interface drawable {
  draw(): void | boolean;
  id: string;
  eventHandler: HTMLElement;
}

type Return = [boolean, string?];

let lastFrame = 0;
function draw(t: number) {
  if (t - lastFrame >= SPEED) {
    //console.log(t, lastFrame);
    ctx.clearRect(-5000, -5000, 10000, 10000);
    ctx.translate(Pos.x - Pos.last.x, Pos.y - Pos.last.y);
    Pos.last.x = Pos.x;
    Pos.last.y = Pos.y;
    ctx.drawImage(bg, -992, -1136);
    ctx.drawImage(map, 0, 0);
    for (let d of drawList) {
      //console.log(d.id);
      d.draw();
    }
    document.getElementById("eventHandler")?.dispatchEvent(new CustomEvent("clock"));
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
  pos: Position = { x: 0, y: 0 };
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
    {
      frames: { x: number; y: number; file: number }[];
      nextAnim?: string;
      nextOneshot?: string;
    }
  >();
  currentAnimation = "idle";
  currentOneshot?: string;
  animationQueue: string[] = [];
  oneshotWait: {
    remain: number;
    os?: string;
  } = { remain: 0 };
  log: boolean;
  aMovement: Record<string, Position[]> = {};
  oMovement: Record<string, Position[]> = {};
  id: string;
  eventHandler: HTMLElement;

  constructor(id: string, w: number, h: number, log = false) {
    this.id = id;
    this.size.w = w;
    this.size.h = h;
    this.log = log;

    this.eventHandler = document.createElement("event");
    this.eventHandler.id = this.id;
    document.getElementById("eventHandler")?.append(this.eventHandler);
  }

  addFile(filename: string, posX: number, posY: number, w: number, h: number) {
    var img = new Image();
    img.src = filename;
    this.fileList.push({ file: img, x: posX, y: posY, w: w, h: h });
  }

  addAnimation(
    name: string,
    frameList: {
      x: number;
      y: number;
      file: number;
      xe?: number;
      ye?: number;
    }[],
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
    frameList: {
      x: number;
      y: number;
      file: number;
      xe?: number;
      ye?: number;
    }[],
    nextAnim?: string,
    nextOneshot?: string,
  ) {
    this.oneshotList.set(name, {
      frames: [],
      nextAnim: nextAnim!,
      nextOneshot: nextOneshot!,
    });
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

  /**
   * add movement path to animated object
   * @param name name of animation to add movement
   * @param path full path of animated object
   */
  addAnimationMovement(
    name: string,
    path: {
      x: number;
      y: number;
    }[],
  ) {
    if (this.animationList.get(name)) this.aMovement[name] = path;
  }

  /**
   * add movement path to oneshot object
   * @param name name of oneshot to add movement
   * @param path full path of oneshot object
   */
  addOneshotMovement(
    name: string,
    path: {
      x: number;
      y: number;
    }[],
  ) {
    if (this.oneshotList.get(name)) this.oMovement[name] = path;
  }

  /**
   * play or queue animation
   * @param name name of animation to play
   */
  setAnimation(name: string): Return {
    if (!this.animationList.get(name)) return [false, "no: " + name];
    this.eventHandler.dispatchEvent(new CustomEvent("setAnimation", { detail: { newAnimation: name } }));
    if (this.animationState == AnimationState.none) {
      this.currentAnimation = name;
      this.animationState = AnimationState.animation;
    } else {
      this.animationQueue.push(name);
    }
    if (this.log) console.log(this.animationState, this.animationQueue, this.currentAnimation);
    return [true];
  }

  /**
   * play oneshot
   * @param name name of oneshot to play
   * @param wait time to wait before playing
   */
  setOneshot(name: string, wait?: number): Return {
    if (!this.oneshotList.get(name)) return [false, "no:" + name];
    this.eventHandler.dispatchEvent(
      new CustomEvent("setOneshot", {
        detail: { newOneshot: name, wait: wait },
      }),
    );
    if (!wait && !this.currentOneshot) {
      if (this.log) console.log(this.currentOneshot, name);
      this.currentOneshot = name;
      return [true];
    }
    wait = wait ? wait : 2;
    this.oneshotWait = { remain: wait, os: name };
    if (wait) this.oneshotWait = { remain: wait, os: name };
    //else this.currentOneshot = name;
    return [true, "postponed"];
  }

  /**
   * draw new frame
   */
  draw() {
    this.oneshotWait.remain--;

    if (
      this.currentOneshot &&
      (this.animationState == AnimationState.none || this.animationState == AnimationState.oneshot)
    ) {
      if (this.log) console.log(this.frameIndex, this.currentOneshot, this.animationState);

      this.animationState = AnimationState.oneshot;

      let currentFrameInfo = this.oneshotList.get(this.currentOneshot)!.frames[this.frameIndex]!;

      let currentPosInfo = this.oMovement[this.currentOneshot]?.[this.frameIndex];
      if (!currentPosInfo) currentPosInfo = { x: 0, y: 0 };

      let currentFileInfo = this.fileList[currentFrameInfo.file];
      //console.log(currentFrameInfo, currentFileInfo, this.frameIndex);

      if (currentFileInfo && currentFrameInfo) {
        ctx.drawImage(
          currentFileInfo.file,
          currentFrameInfo.x * this.size.w + currentFileInfo.x,
          currentFrameInfo.y * this.size.h + currentFileInfo.y,
          this.size.w,
          this.size.h,
          this.pos.x + currentPosInfo.x,
          this.pos.y + currentPosInfo.y,
          this.size.w,
          this.size.h,
        );
      }

      this.frameIndex++;
      if (this.frameIndex > this.oneshotList.get(this.currentOneshot)!.frames.length - 1) {
        this.eventHandler.dispatchEvent(
          new CustomEvent("loop", {
            detail: {
              currentOneshot: this.currentOneshot,
            },
          }),
        );
        this.frameIndex = 0;
        let nextAnim = this.oneshotList.get(this.currentOneshot)!.nextAnim;
        let nextOneshot = this.oneshotList.get(this.currentOneshot)!.nextOneshot;
        delete this.currentOneshot;
        this.animationState = AnimationState.none;
        if (this.oneshotWait.os && this.oneshotWait.remain <= 0) {
          this.setOneshot(this.oneshotWait.os);
          delete this.oneshotWait.os;
          return;
        }
        if (nextAnim) this.setAnimation(nextAnim);
        if (nextOneshot) this.setOneshot(nextOneshot);
      }
    } else if (this.animationState == AnimationState.none || this.animationState == AnimationState.animation) {
      if (this.log) {
        console.log("animation", this.animationState, this.currentAnimation);
        console.log(this.frameIndex, this.animationList.get(this.currentAnimation), this.animationList);
      }
      this.animationState = AnimationState.animation;

      if (this.log)
        console.log(
          this.animationList,
          this.animationList.get(this.currentAnimation),
          this.animationList.get(this.currentAnimation)!.frames,
          this.animationList.get(this.currentAnimation)!.frames[this.frameIndex],
        );
      let currentFrameInfo = this.animationList.get(this.currentAnimation)?.frames[this.frameIndex];
      if (!currentFrameInfo) {
        return;
      }

      let currentPosInfo = this.aMovement[this.currentAnimation]?.[this.frameIndex];
      if (!currentPosInfo) currentPosInfo = { x: 0, y: 0 };

      let currentFileInfo = this.fileList[currentFrameInfo.file];
      if (currentFileInfo && currentFrameInfo) {
        ctx.drawImage(
          currentFileInfo.file,
          currentFrameInfo.x * this.size.w + currentFileInfo.x,
          currentFrameInfo.y * this.size.h + currentFileInfo.y,
          this.size.w,
          this.size.h,
          this.pos.x + currentPosInfo.x,
          this.pos.y + currentPosInfo.y,
          this.size.w,
          this.size.h,
        );
      }

      this.frameIndex++;
      if (this.frameIndex > this.animationList.get(this.currentAnimation)!.frames!.length - 1) {
        this.eventHandler.dispatchEvent(
          new CustomEvent("loop", {
            detail: {
              currentAnimation: this.currentAnimation,
            },
          }),
        );
        this.frameIndex = 0;
        this.animationState = AnimationState.none;
        if (this.oneshotWait.os && this.oneshotWait.remain <= 0) {
          this.setOneshot(this.oneshotWait.os);
          delete this.oneshotWait.os;
          return;
        }
        if (this.animationQueue.length > 0) {
          if (this.log) console.log(this.animationQueue);
          this.setAnimation(this.animationQueue[0]!);
          this.animationQueue.splice(0, 1);
        }
      }
    }
  }
}

class Model implements drawable {
  /** array of sprites added to {@link Model} */
  spriteList: SpriteObj[] = [];

  /**
   * array of synchronized animations for sprites in {@link Model.spriteList}
   *
   * add new by {@link Model.addSync()}
   */
  syncList = new Map<
    string,
    {
      /** true | function to determine if animaitons should be played */
      play: boolean | (() => boolean) | (() => boolean[]);
      /**
       * array of animation names for synchronization
       *
       * all properties can be undefined
       *
       * all properties can use `{value | function}` which is assigned when {@link Model.playSync} is called from {@link Model.customObject}
       *
       * must be the same lenght as {@link Model.getDrawableSprites()}
       *
       * @param name name of oneshot to play
       * @param anim name of animation to play
       * @param wait number of {@link draw} cycles to wait until oneshot is played (works only with `name`)
       */
      list: { wait?: number; name?: string; anim?: string }[];
    }
  >();

  /**
   * holds position of this {@link Model}
   * @private
   */
  private _pos: Position = { x: 0, y: 0 };

  /**
   * getter for pos with getters for single properties of pos object (x, y)
   *
   * also adds setters for properties of pos object (x, y)
   *
   * @example
   * ```ts
   * console.log(Model.pos); // {x:12, y:3}
   * console.log(Model.pos.x, Model.pos.y); // 12 3
   * Model.pos.x = 6;
   * Model.pos.y = 13;
   * ```
   *
   * @author Leo AI <https://brave.com/leo/>
   */
  get pos() {
    const self = this;
    let obj: Position = { x: this._pos.x, y: this._pos.y };

    for (const prop of ["x", "y"] as const) {
      Object.defineProperty(obj, prop, {
        get: () => self._pos[prop],
        set: (value: number) => {
          self._pos[prop] = value;
          for (const spriteItem of self.spriteList) {
            spriteItem.sprite.pos[prop] = value + spriteItem.relPos[prop];
          }
        },
        enumerable: true,
      });
    }

    return obj;
  }

  /**
   * setter for full pos object
   *
   * @example
   * ```ts
   * Model.pos = {x:10, y:15}
   * ```
   */
  set pos(value: Position) {
    this._pos = value;
    for (let spriteItem of this.spriteList) {
      spriteItem.sprite.pos = {
        x: value.x + spriteItem.relPos.x,
        y: value.y + spriteItem.relPos.y,
      };
    }
  }

  /**
   * Record of properties for each {@link Model}
   *
   * can be used for specifying {@link syncList} names
   */
  customObject: Record<string, string | number | boolean | ((...param: any) => number | string | boolean) | Object> =
    {};
  /**
   * used to for debugging by `console.log`
   * @defaultValue false
   */
  log: boolean;
  /**
   * unique identifier
   *
   * later used for id in {@link Model.eventHandler}
   */
  id: string;
  /**
   * element on which events are emmited end can be caught
   */
  eventHandler: HTMLElement;

  constructor(id: string, x: number, y: number, log = false) {
    this.id = id;
    this.pos = { x: x, y: y };
    drawList.push(this);
    this.log = log;

    this.eventHandler = document.createElement("event");
    this.eventHandler.id = this.id;
    document.getElementById("eventHandler")?.append(this.eventHandler);
  }

  draw() {
    for (let spriteObj of this.getDrawableSprites()) {
      spriteObj.sprite.draw();
    }
  }

  /**
   * add Sprite to spriteList
   *
   * @param sprite Sprite entry
   * @param relPos relative position from Model positon
   * @param options options for sprites
   * @param options.draw if false, sprite will not be drawn
   */
  addSprite(sprite: Sprite, relPos: Position, options?: { draw?: boolean }) {
    sprite.pos = { x: this.pos.x + relPos.x, y: this.pos.y + relPos.y };
    let obj: SpriteObj = { sprite: sprite, relPos: relPos };
    if (options?.draw) obj.draw = options.draw;
    this.spriteList.push(obj);
  }

  addSync(
    name: string,
    play: boolean | (() => boolean) | (() => boolean[]),
    ...spriteAnim: { name?: string; wait?: number; anim?: string }[]
  ) {
    if (spriteAnim.length < this.getDrawableSprites().length) return;
    this.syncList.set(name, { play: play, list: spriteAnim });
  }

  playSync(name: string): Return {
    let sync = this.syncList.get(name);
    let playDiff: boolean[] | undefined;
    if (!sync) return [false, "no sync"];
    if (typeof sync.play === "boolean" && !sync.play) return [false, "play, false"];
    if (typeof sync.play === "function") {
      let res = sync.play();
      if (this.log) console.log(res, typeof res);
      if (typeof res != "boolean" && res.some((v) => v === true) && res.length == sync.list.length) {
        playDiff = res;
      } else if (typeof res === "boolean" && !res) return [false, "play(), false"];
      else if (typeof res != "boolean") return [false, "play()[], false | short"];
    }

    this.eventHandler.dispatchEvent(new CustomEvent("playSync", { detail: { sync: name, play: playDiff } }));
    let drawableSprites = this.getDrawableSprites();
    for (let i = 0; i < drawableSprites.length; i++) {
      if (!sync.list[i] || (playDiff && !playDiff[i])) continue;
      if (this.log) console.log(sync.list[i]);
      let sprite = drawableSprites[i]?.sprite;
      if (sync.list[i]!.name) {
        let thisSync = sync.list[i]!.name!.replace(/\{(\w+)\}/g, (_, key) => {
          const val = this.customObject[key];
          if (typeof val === "function") return val() as string;
          return val?.toString() ?? `{${key}}`;
        });

        let res = sprite?.setOneshot(thisSync!, sync.list[i]?.wait);
        if (this.log) console.log(res);
        if (!res || !res[0]) return [false, res ? res[1]! : "undefined"];
      }
      if (sync.list[i]!.anim) {
        let thisSync = sync.list[i]!.anim!.replace(/\{(\w+)\}/g, (_, key) => {
          const val = this.customObject[key];
          if (typeof val === "function") return val() as string;
          return val?.toString() ?? `{${key}}`;
        });

        let res = sprite?.setAnimation(thisSync!);
        if (this.log) console.log(res);
        if (!res || !res[0]) return [false, res ? res[1]! : "undefined"];
      }
    }
    return [true];
  }

  /**
   * loops through {@link spriteList} and returns {@link SpriteObj| SpriteObj[]} without {@link Sprite | sprites}
   * specified by draw option in {@link Model.addSprite}
   *
   * @returns drawable {@link SpriteObj | sprites}
   */
  getDrawableSprites(): SpriteObj[] {
    let drawableSprites: typeof this.spriteList = [];
    for (let spriteObj of this.spriteList) {
      if (spriteObj.draw != false) drawableSprites.push(spriteObj);
    }
    return drawableSprites;
  }
}

//test
{
  let click = 0;
  canvas.addEventListener("click", (e) => {
    switch (click) {
      case 0:
        break;
      case 1:
        break;
      case 2:
        break;
      case 3:
        break;
      case 4:
        click = -1;
        break;
    }
    click++;
  });
}

function definePlayer() {
  let player = new Model("Player", 0, 0);
  let p = new Sprite("player", 64, 64);
  {
    p.addFile("./assets/inUse/ROBOT_base.png", 64, 0, 24, 8);
    p.addOneshot("shortR", [{ x: 0, y: 0, file: 0, xe: 1 }]);
    p.addOneshot("shortL", [{ x: 0, y: 1, file: 0, xe: 1 }]);
    p.addAnimation("idleR", [{ x: 0, y: 0, file: 0, xe: 23 }]);
    p.addAnimation("idleL", [{ x: 0, y: 1, file: 0, xe: 23 }]);
    p.setAnimation("idleL");
    p.addAnimation("walkR", [{ x: 0, y: 2, file: 0, xe: 23 }]);
    p.addAnimation("walkL", [{ x: 0, y: 3, file: 0, xe: 23 }]);
    p.addAnimation("swalkR", [{ x: 0, y: 2, file: 0, xe: 11 }]);
    p.addAnimation("swalkL", [{ x: 0, y: 3, file: 0, xe: 11 }]);
    p.addAnimation("qwalkR", [
      { x: 0, y: 2, file: 0, xe: 2 },
      { x: 9, y: 2, file: 0, xe: 11 },
    ]);
    p.addAnimation("qwalkL", [
      { x: 0, y: 3, file: 0, xe: 2 },
      { x: 9, y: 3, file: 0, xe: 11 },
    ]);
    p.addOneshot("getItemR", [{ x: 0, y: 4, file: 0, xe: 23 }]);
    p.addOneshot("getItemL", [{ x: 0, y: 5, file: 0, xe: 23 }]);
    p.addOneshot("putItemR", [{ x: 0, y: 6, file: 0, xe: 23 }]);
    p.addOneshot("putItemL", [{ x: 0, y: 7, file: 0, xe: 23 }]);
    p.addFile("./assets/inUse/ROBOT_run.png", 64, 0, 24, 2);
    p.addAnimation("runR", [{ x: 0, y: 0, file: 1, xe: 23 }]);
    p.addAnimation("runL", [{ x: 0, y: 1, file: 1, xe: 23 }]);
    p.addAnimation("srunR", [{ x: 0, y: 0, file: 1, xe: 11 }]);
    p.addAnimation("srunL", [{ x: 0, y: 1, file: 1, xe: 11 }]);
    p.addAnimation("qrunR", [{ x: 0, y: 0, file: 1, xe: 5 }]);
    p.addAnimation("qrunL", [{ x: 0, y: 1, file: 1, xe: 5 }]);

    player.addSprite(p, { x: 30, y: 32 });
  }

  let laser = new Sprite("laserHolder", 128, 96);
  {
    laser.addFile("./assets/inUse/ROBOT_addon_asteroid.png", 128, 0, 24, 12);
    laser.addAnimation("off", [
      { x: 0, y: 4, file: 0, xe: 2, ye: 5 },
      { x: 0, y: 4, file: 0, xe: 2, ye: 5 },
      { x: 0, y: 4, file: 0, xe: 2, ye: 5 },
      { x: 0, y: 4, file: 0, xe: 2, ye: 5 },
    ]);
    laser.setAnimation("off");
    laser.addAnimation("idleR", [{ x: 0, y: 0, file: 0, xe: 23 }]);
    laser.addAnimation("idleL", [{ x: 0, y: 1, file: 0, xe: 23 }]);
    laser.addAnimation("walkR", [{ x: 0, y: 2, file: 0, xe: 23 }]);
    laser.addAnimation("walkL", [{ x: 0, y: 3, file: 0, xe: 23 }]);
    laser.addAnimation("swalkR", [{ x: 0, y: 2, file: 0, xe: 11 }]);
    laser.addAnimation("swalkL", [{ x: 0, y: 3, file: 0, xe: 11 }]);
    laser.addAnimation("qwalkR", [
      { x: 0, y: 2, file: 0, xe: 2 },
      { x: 9, y: 2, file: 0, xe: 11 },
    ]);
    laser.addAnimation("qwalkL", [
      { x: 0, y: 3, file: 0, xe: 2 },
      { x: 9, y: 3, file: 0, xe: 11 },
    ]);
    laser.addOneshot("takeBR", [{ x: 0, y: 4, file: 0, xe: 23 }], "idleR");
    laser.addOneshot("takeBL", [{ x: 0, y: 5, file: 0, xe: 23 }], "idleL");
    laser.addOneshot("putBR", [{ x: 0, y: 6, file: 0, xe: 23 }], "off");
    laser.addOneshot("putBL", [{ x: 0, y: 7, file: 0, xe: 23 }], "off");
    laser.addOneshot("takeFR", [{ x: 0, y: 8, file: 0, xe: 23 }], "idleR");
    laser.addOneshot("takeFL", [{ x: 0, y: 9, file: 0, xe: 23 }], "idleL");
    laser.addOneshot("putFR", [{ x: 0, y: 10, file: 0, xe: 23 }], "off");
    laser.addOneshot("putFL", [{ x: 0, y: 11, file: 0, xe: 23 }], "off");
    player.addSprite(laser, { x: 0, y: 0 });
  }

  let item = new Sprite("heldItem", 16, 16);
  item.addFile("./assets/inUse/itemy_mini_spritesheet.png", 0, 0, 33, 1);
  function copy24x(y: number) {
    let res: { x: 0; y: number; file: 0 }[] = [];
    for (let i = 0; i < 24; i++) {
      res.push({ x: 0, y: y, file: 0 });
    }
    return res;
  }
  item.addAnimation("off", copy24x(33));
  for (let i of getEnumKeys(itemTypes)) {
    //console.log(i, itemList[i]);
    item.addOneshot("takeL-" + i, copy24x(itemTypes[i]!), "off");
    item.addOneshot("takeR-" + i, copy24x(itemTypes[i]!), "off");
    item.addOneshot("putL-" + i, copy24x(itemTypes[i]!), "off");
    item.addOneshot("putR-" + i, copy24x(itemTypes[i]!), "off");
  } //add movement animation

  //player.addSprite(item, { x: 0, y: 0 });

  //let asteroid = new Sprite("heldAsteroid", 32, 32);
  {
    player.addSync(
      "idleL",
      () => {
        return [true, false]; // add function for asteroid check
      },
      { anim: "idleL" },
      { anim: "idleL" },
    );
    player.addSync(
      "idleR",
      () => {
        return [true, false]; // add function for asteroid check
      },
      { anim: "idleR" },
      { anim: "idleR" },
    );
    player.addSync(
      "walkR",
      () => {
        return [true, false]; // add function for asteroid check
      },
      { anim: "walkR" },
      { anim: "walkR" },
    );
    player.addSync(
      "swalkR",
      () => {
        return [true, false]; // add function for asteroid check
      },
      { anim: "swalkR" },
      { anim: "swalkR" },
    );
    player.addSync(
      "qwalkR",
      () => {
        return [true, false]; // add function for asteroid check
      },
      { anim: "qwalkR" },
      { anim: "qwalkR" },
    );

    player.addSync(
      "walkL",
      () => {
        return [true, false]; // add function for asteroid check
      },
      { anim: "walkL" },
      { anim: "walkL" },
    );
    player.addSync(
      "swalkL",
      () => {
        return [true, false]; // add function for asteroid check
      },
      { anim: "swalkL" },
      { anim: "swalkL" },
    );
    player.addSync(
      "qwalkL",
      () => {
        return [true, false]; // add function for asteroid check
      },
      { anim: "qwalkL" },
      { anim: "qwalkL" },
    );

    player.addSync("runR", true, { anim: "runR" }, {});
    player.addSync("srunR", true, { anim: "srunR" }, {});
    player.addSync("qrunR", true, { anim: "qrunR" }, {});

    player.addSync("runL", true, { anim: "runL" }, {});
    player.addSync("srunL", true, { anim: "srunL" }, {});
    player.addSync("qrunL", true, { anim: "qrunL" }, {});
  }

  return player;
} // not completed
function defineHEAT() {
  let tank = new Sprite("HEAT_R", 112, 128);
  tank.addFile("./assets/inUse/HEATER_kapacita4.png", 112, 0, 24, 30);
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

  let heater = new Sprite("HEAT_L", 168, 128);
  heater.addFile("./assets/inUse/HEAT_L_water.png", 168, 0, 24, 6);
  heater.addAnimation("idle", [{ x: 0, y: 0, file: 0, xe: 23 }]);
  heater.addOneshot("insertIce", [{ x: 0, y: 1, file: 0, xe: 23 }], undefined, "heat");
  heater.addOneshot("heat", [{ x: 0, y: 2, file: 0, xe: 23, ye: 3 }], "idleFull");
  heater.addOneshot("flush", [{ x: 0, y: 4, file: 0, xe: 23 }], "idle");
  heater.addAnimation("idleFull", [{ x: 0, y: 5, file: 0, xe: 23 }]);
  heater.addAnimation("empty", [{ x: 0, y: 6, file: 0, xe: 23 }]);

  let heat = new Model("HEAT", 1536 + 168 - 120, 816 - 128);
  heat.addSprite(heater, { x: 0, y: 0 });
  heat.addSprite(tank, { x: 168, y: 0 });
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
  let stor = new Model("STOR", 880 + 160 - 120, 1632 / 2 - 176);
  let storage = new Sprite("storage", 240, 176);
  stor.addSprite(storage, { x: 0, y: 0 });

  storage.addFile("./assets/inUse/STOR_idle.png", 240, 0, 24, 18);
  storage.addAnimation("idle", [{ x: 0, y: 13, file: 0, xe: 23, ye: 14 }]);
  storage.addOneshot("closeDoor", [{ x: 0, y: 1, file: 0, xe: 23, ye: 2 }], "idle");
  //storage.addOneshot("idle1", [{ x: 0, y: 3, file: 0, xe: 23, ye: 3 }], "idle");
  //storage.addOneshot("idle2", [{ x: 0, y: 5, file: 0, xe: 23, ye: 6 }], "idle");
  //storage.addOneshot("idle3", [{ x: 0, y: 8, file: 0, xe: 23, ye: 9 }], "idle");

  function addItemToStorage(item: string, lStor = stor) {
    lStor.spriteList[0]!.sprite.addFile("./assets/inUse/STOR_" + item + ".png", 240, 0, 24, 10);

    lStor.spriteList[0]!.sprite.addOneshot(
      "request-" + item,
      [
        {
          x: 0,
          y: 0,
          file: lStor.spriteList[0]!.sprite.fileList.length - 1,
          xe: 23,
          ye: 3,
        },
      ],
      undefined,
      "closeDoor",
    );
    lStor.spriteList[0]!.sprite.addOneshot("insert-" + item, [
      {
        x: 0,
        y: 4,
        file: lStor.spriteList[0]!.sprite.fileList.length - 1,
        xe: 23,
        ye: 7,
      },
    ]);
    lStor.spriteList[0]!.sprite.addOneshot("no-" + item, [
      {
        x: 0,
        y: 8,
        file: lStor.spriteList[0]!.sprite.fileList.length - 1,
        xe: 23,
        ye: 9,
      },
    ]);
    lStor.addSync(
      "request-" + item,
      () => {
        console.log(item, lStor.customObject[item]);
        if ((lStor.customObject[item] as number) > 0) {
          (lStor.customObject[item] as number)--;
          return true;
        }
        /*console.log(
          lStor.spriteList[0]!.sprite.setOneshot("no-" + item),
        );*/
        return false;
      },
      { name: "request-" + item },
    );
    lStor.addSync(
      "insert-" + item,
      () => {
        (stor.customObject[item] as number)++;
        return true;
      },
      {
        name: "insert-" + item,
      },
    );
    lStor.customObject[item] = 0;
  }

  for (let i of getEnumKeys(itemTypes)) {
    addItemToStorage(i, stor);
  }

  let co = stor.customObject;
  co.ice = 5;
  co.fuse = 1;

  return stor;
}
function defineOx() {
  let ox = new Model("Ox", 256 + 288 / 2 - 176 / 2, 1138 - 128, true);
  let separator = new Sprite("separator", 176, 128);
  {
    separator.addFile("./assets/inUse/OX_HLAVNI.png", 176, 0, 24, 12);
    separator.addAnimation("off", [{ x: 0, y: 0, file: 0, xe: 23 }]);
    separator.setAnimation("off");
    separator.addOneshot("fill", [{ x: 0, y: 1, file: 0, xe: 23 }], "idle");
    separator.addAnimation("idle", [{ x: 0, y: 2, file: 0, xe: 23 }]);
    separator.addOneshot("work", [{ x: 0, y: 7, file: 0, xe: 23, ye: 10 }], "off");
    ox.addSprite(separator, { x: 0, y: 0 });
  }

  let oxygen = new Sprite("ox_oxygen_tank", 40, 128);
  {
    oxygen.addFile("./assets/inUse/OX_NADRZ_KYSLIK.png", 40, 0, 24, 27);
    oxygen.addAnimation("idle0", [{ x: 0, y: 0, file: 0, xe: 23 }]);
    oxygen.setAnimation("idle0");
    oxygen.addAnimation("idle1", [{ x: 0, y: 1, file: 0, xe: 23 }]);
    oxygen.addAnimation("idle2", [{ x: 0, y: 2, file: 0, xe: 23 }]);
    oxygen.addAnimation("idle3", [{ x: 0, y: 3, file: 0, xe: 23 }]);
    oxygen.addAnimation("idle4", [{ x: 0, y: 4, file: 0, xe: 23 }]);
    oxygen.addOneshot("drain2", [{ x: 0, y: 9, file: 0, xe: 23 }], "idle0");
    oxygen.addOneshot("drain3", [{ x: 0, y: 10, file: 0, xe: 23 }], "idle1");
    oxygen.addOneshot("drain4", [{ x: 0, y: 11, file: 0, xe: 23 }], "idle2");
    oxygen.addOneshot("work0", [{ x: 0, y: 12, file: 0, xe: 23, ye: 15 }], "idle1");
    oxygen.addOneshot("work1", [{ x: 0, y: 16, file: 0, xe: 23, ye: 19 }], "idle2");
    oxygen.addOneshot("work2", [{ x: 0, y: 20, file: 0, xe: 23, ye: 23 }], "idle3");
    oxygen.addOneshot("work3", [{ x: 0, y: 24, file: 0, xe: 23, ye: 27 }], "idle4");
    ox.addSprite(oxygen, { x: 0, y: 0 });
  }
  let hydrogen = new Sprite("ox_hydrogen_tank", 40, 128);
  {
    hydrogen.addFile("./assets/inUse/OX_NADRZ_VODIK.png", 40, 0, 24, 28);
    hydrogen.addAnimation("idle0", [{ x: 0, y: 0, file: 0, xe: 23 }]);
    hydrogen.setAnimation("idle0");
    hydrogen.addAnimation("idle1", [{ x: 0, y: 1, file: 0, xe: 23 }]);
    hydrogen.addAnimation("idle2", [{ x: 0, y: 2, file: 0, xe: 23 }]);
    hydrogen.addAnimation("idle3", [{ x: 0, y: 3, file: 0, xe: 23 }]);
    hydrogen.addAnimation("idle4", [{ x: 0, y: 4, file: 0, xe: 23 }]);
    hydrogen.addOneshot("drain1", [{ x: 0, y: 12, file: 0, xe: 23 }], "idle0");
    hydrogen.addOneshot("drain2", [{ x: 0, y: 11, file: 0, xe: 23 }], "idle1");
    hydrogen.addOneshot("drain3", [{ x: 0, y: 10, file: 0, xe: 23 }], "idle2");
    hydrogen.addOneshot("drain4", [{ x: 0, y: 9, file: 0, xe: 23 }], "idle3");
    hydrogen.addOneshot("work0", [{ x: 0, y: 13, file: 0, xe: 23, ye: 16 }], "idle1");
    hydrogen.addOneshot("work1", [{ x: 0, y: 17, file: 0, xe: 23, ye: 20 }], "idle2");
    hydrogen.addOneshot("work2", [{ x: 0, y: 21, file: 0, xe: 23, ye: 27 }], "idle3");
    hydrogen.addOneshot("work3", [{ x: 0, y: 25, file: 0, xe: 23, ye: 28 }], "idle4");
    ox.addSprite(hydrogen, { x: 176 - 40, y: 0 });
  }

  let co = ox.customObject;
  co.water = false;
  co.hydrogen = 0;
  co.oxygen = 0;

  co.riseO = () => {
    return (co.oxygen as number)++;
  };
  co.lowerO = () => {
    (co.oxygen as number) -= 2;
    return (co.oxygen as number) + 2;
  };

  co.riseH = () => {
    return (co.hydrogen as number)++;
  };
  co.lowerH = () => {
    return (co.hydrogen as number)--;
  };

  ox.addSync(
    "fill",
    () => {
      if (!co.water) {
        co.water = true;
        return true;
      }
      return false;
    },
    { name: "fill" },
    {},
    {},
  );

  ox.addSync(
    "work",
    () => {
      if (co.oxygen == 4 || co.hydrogen == 4 || !co.water) {
        return false;
      }
      co.water = false;
      return true;
    },
    { name: "work" },
    { name: "work{riseO}" },
    { name: "work{riseH}" },
  );

  ox.addSync(
    "drainO",
    () => {
      if ((co.oxygen as number) <= 1) return false;
      return true;
    },
    {},
    { name: "drain{lowerO}" },
    {},
  );
  ox.addSync(
    "drainH",
    () => {
      if ((co.hydrogen as number) < 1) return false;
      return true;
    },
    {},
    {},
    { name: "drain{lowerH}" },
  );

  return ox;
}
function defineGEN() {
  let hold = new Sprite("generator_holder", 136, 107);
  hold.pos = { x: 128 + 832 / 4 - 340 / 2 + 104, y: 1632 / 2 - 107 };
  hold.addFile("./assets/inUse/PODPERY_generatoru.png", 0, 0, 1, 1);
  hold.addAnimation("idle", [{ x: 0, y: 0, file: 0 }]);
  drawList.push(hold);
  let gen = new Model("GEN", 128 + 832 / 4 - 340 / 2, 1632 / 2 - 241);

  let connWater = new Sprite("gen_water_conn", 72, 80);
  connWater.addFile("./assets/inUse/SPOJ_voda.png", 72, 0, 48, 6);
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

  let connH = new Sprite("gen_hydrogen_conn", 64, 88);
  connH.addFile("./assets/inUse/SPOJ_vodik.png", 64, 0, 47, 5);
  connH.addAnimation("off", [{ x: 0, y: 0, file: 0, xe: 47 }]);
  connH.addOneshot("start", [{ x: 0, y: 1, file: 0, xe: 47 }], "idle");
  connH.addAnimation("idle", [{ x: 0, y: 2, file: 0, xe: 47 }]);
  connH.addAnimation("highOutput", [{ x: 0, y: 3, file: 0, xe: 47 }]);
  connH.addOneshot("stop", [{ x: 0, y: 4, file: 0, xe: 47 }], "off");
  gen.addSprite(connH, { x: 71, y: 48 });

  let connPlus = new Sprite("gen_conn_plus", 136, 184);
  connPlus.addFile("./assets/inUse/SPOJ_kabel_nabity.png", 136, 0, 48, 6);
  connPlus.addAnimation("idle", [{ x: 0, y: 2, file: 0, xe: 47 }]);
  connPlus.addAnimation("off", [{ x: 0, y: 0, file: 0, xe: 47 }]);
  connPlus.addAnimation("highOutput", [{ x: 0, y: 3, file: 0, xe: 47 }]);
  connPlus.addOneshot("start", [{ x: 0, y: 1, file: 0, xe: 47 }], "idle");
  connPlus.addOneshot("stop", [{ x: 0, y: 4, file: 0, xe: 47 }], "off");
  connPlus.addAnimation("over", [{ x: 0, y: 5, file: 0, xe: 47 }]);
  gen.addSprite(connPlus, { x: 166, y: 3 });

  let connMinus = new Sprite("gen_conn_minus", 104, 160);
  {
    connMinus.addFile("./assets/inUse/SPOJ_kabel_zpetny.png", 104, 0, 48, 6);
    connMinus.addAnimation("idle", [{ x: 0, y: 2, file: 0, xe: 47 }]);
    connMinus.addAnimation("off", [{ x: 0, y: 0, file: 0, xe: 47 }]);
    connMinus.addAnimation("highOutput", [{ x: 0, y: 3, file: 0, xe: 47 }]);
    connMinus.addOneshot("start", [{ x: 0, y: 1, file: 0, xe: 47 }], "idle");
    connMinus.addOneshot("stop", [{ x: 0, y: 4, file: 0, xe: 47 }], "off");
    connMinus.addAnimation("over", [{ x: 0, y: 5, file: 0, xe: 47 }]);
    gen.addSprite(connMinus, { x: 182, y: 21 });
  }

  let h2 = new Sprite("gen_hydrogen_tank", 80, 128);
  {
    h2.addFile("./assets/inUse/H2_klid.png", 80, 0, 48, 10);
    h2.addFile("./assets/inUse/H2_vlozeni.png", 80, 0, 48, 9);
    h2.addFile("./assets/inUse/H2_vyprazdnovani.png", 80, 0, 48, 9);
    h2.addAnimation("idle0", [{ x: 0, y: 0, file: 0, xe: 47 }]);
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
  }

  let water = new Sprite("gen_water_tank", 176, 128);
  {
    water.addFile("./assets/inUse/WATER.png", 176, 0, 48, 15);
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
    water.addFile("./assets/inUse/WATER_dlouhe_plneni_1.png", 176, 0, 24, 9);
    water.addOneshot("slowFill0", [{ x: 0, y: 0, file: 1, xe: 23, ye: 9 }], "idle1");
    water.addFile("./assets/inUse/WATER_dlouhe_plneni_2.png", 176, 0, 24, 9);
    water.addOneshot("slowFill1", [{ x: 0, y: 0, file: 2, xe: 23, ye: 9 }], "idle2");
    water.addFile("./assets/inUse/WATER_dlouhe_plneni_3.png", 176, 0, 24, 9);
    water.addOneshot("slowFill2", [{ x: 0, y: 0, file: 3, xe: 23, ye: 9 }], "idle3");
    water.addFile("./assets/inUse/WATER_dlouhe_plneni_4.png", 176, 0, 24, 9);
    water.addOneshot("slowFill3", [{ x: 0, y: 0, file: 4, xe: 23, ye: 9 }], "idle4");
    gen.addSprite(water, { x: 70, y: 113 });
  }

  let generator = new Sprite("generator", 112, 128);
  {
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
  }

  let trans = new Sprite("transformator", 96, 128);
  trans.addFile("./assets/inUse/TRAFO_klid.png", 96, 0, 1, 48);
  trans.addAnimation("idle", [{ x: 0, y: 0, file: 0, xe: 47 }]);
  trans.addFile("./assets/inUse/TRAFO_idle_off.png", 96, 0, 48, 1);
  trans.addAnimation("off", [{ x: 0, y: 0, file: 1, xe: 47 }]);
  trans.addFile("./assets/inUse/TRAFO_start.png", 96, 0, 48, 1);
  trans.addOneshot("start", [{ x: 0, y: 0, file: 2, xe: 47 }], "idle");
  trans.addFile("./assets/inUse/TRAFO_stop.png", 96, 0, 48, 1);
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

  //add overcharge (full power) sync

  return gen;
}
function defineElevators(left = true): [Model, Sprite] {
  let elevator = new Model("elevator" + (left ? "L" : "R"), left ? 660 : 1348, 500);

  let e = new Sprite("elevator_cabin" + (left ? "L" : "R"), 72, 102);
  e.addFile("./assets/inUse/VYTAH_pozadi.png", 72, -6, 1, 1);
  e.addAnimation("idle", [{ x: 0, y: 0, file: 0 }]);
  let d = new Sprite("elevator_door" + (left ? "L" : "R"), 72, 96);
  d.addFile("./assets/inUse/VYTAH_dvere.png", 72, 0, 8, 2);
  d.addAnimation("idle", [{ x: 0, y: 1, file: 0 }]);
  d.addAnimation("closed", [{ x: 0, y: 0, file: 0 }]);
  d.addOneshot("open", [{ x: 0, y: 0, file: 0, xe: 7 }], "idle");
  d.addOneshot("close", [{ x: 0, y: 1, file: 0, xe: 7 }], "closed");
  elevator.addSprite(e, { x: 0, y: 0 });
  elevator.addSprite(d, { x: 0, y: 0 }, { draw: false });

  elevator.addSync("open", true, {}, { name: "open" });
  elevator.addSync("close", true, {}, { name: "close" });

  elevator.customObject.pos = { x: elevator.pos.x - 20, y: elevator.pos.y };

  return [elevator, d];
}

//room machine connected with enum rooms and with position on map for robot
var roomMap: Record<
  rooms,
  {
    model?: Model;
    pos: Position;
  }
> = {
  [rooms.STOR]: { pos: { x: 880 + 160 - 96, y: 816 - 96 } },
  [rooms.GEN]: { pos: { x: 208, y: 816 - 96 } },
  [rooms.HEAT]: { pos: { x: 0, y: 816 - 96 } },
  [rooms.Ox]: { pos: { x: 340, y: 1136 - 96 } },
  [rooms.HIB]: { pos: { x: 0, y: 1136 - 96 } },
  [rooms.FAB]: { pos: { x: 0, y: 1504 - 96 } },
  [rooms.CATCH]: { pos: { x: 1500, y: 2160 - 96 } },
  [rooms.RES]: { pos: { x: 0, y: 1504 - 96 } },
  [rooms.THR]: { pos: { x: 600, y: 1808 - 96 } },
  [rooms.ASS]: { pos: { x: 0, y: 1504 - 96 } },
  [rooms.CPT]: { pos: { x: 1500, y: 528 - 96 } },
  [rooms.ROCKET]: { pos: { x: 800, y: 448 - 96 } },
};

start(); // can be anywhere (after game start) setups draw
var player: Model, elevatorL: Model, elevatorR: Model;
function start() {
  roomMap[rooms.STOR].model = defineSTOR();
  roomMap[rooms.HEAT].model = defineHEAT();
  roomMap[rooms.GEN].model = defineGEN();
  roomMap[rooms.Ox].model = defineOx();
  let doorL: Sprite, doorR: Sprite;
  [elevatorL, doorL] = defineElevators(true);
  [elevatorR, doorR] = defineElevators(false);
  player = definePlayer();
  drawList.push(doorL, doorR);
  player.pos = { x: 600, y: 448 - 96 };
  requestAnimationFrame(draw);
}

function resetDefault(level: number) {
  // add setups for saved values (before play, afteer achieving next level)
}
/*declare global {
  var roomList: string[];
}
globalThis.*/
let roomList: rooms[] = [rooms.STOR, rooms.GEN, rooms.Ox];

//export {};
