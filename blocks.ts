var BlockId = 0;
export var SvgTag = document.createElementNS(
  "http://www.w3.org/2000/svg",
  "svg",
);
export var SvgMenuTag = document.createElementNS(
  "http://www.w3.org/2000/svg",
  "svg",
);
document.getElementById("scratch")?.append(SvgTag);
document.getElementById("menuDiv")?.append(SvgMenuTag);

SvgTag.setAttribute(
  "viewBox",
  `0 0 ${Math.floor(document.body.offsetWidth * 0.4) * 2} ${document.body.offsetHeight * 2}`,
);
SvgMenuTag.setAttribute(
  "viewBox",
  `0 0 ${Math.floor(document.body.offsetWidth * 0.4 * 0.375) * 2} ${document.body.offsetHeight * 2}`,
);

document.body.onresize = (e) => {
  SvgTag.setAttribute(
    "viewBox",
    `0 0 ${Math.floor(document.body.offsetWidth * 0.4) * 2} ${document.body.offsetHeight * 2}`,
  );
  SvgMenuTag.setAttribute(
    "viewBox",
    `0 0 ${Math.floor(document.body.offsetWidth * 0.4 * 0.375) * 2} ${document.body.offsetHeight * 2}`,
  );
  SvgTag.setAttribute(
    "originalSize",
    `${Math.floor(document.body.offsetWidth * 0.4)} ${document.body.offsetHeight}`,
  );
};
SvgTag.id = "svgScratch";
SvgMenuTag.id = "blockMenu";
SvgMenuTag.classList.add("menu");
SvgTag.setAttribute(
  "originalSize",
  `${Math.floor(document.body.offsetWidth * 0.4)} ${document.body.offsetHeight}`,
);

/**
 * get length in px of text with style
 * @param text original text
 * @param styleOptions text styling
 * @returns length in px
 * @author matkolo1
 */
function getDOMTextWidth(text: string, styleOptions = {}) {
  const div = document.createElement("div");
  Object.assign(div.style, {
    position: "absolute",
    visibility: "hidden",
    whiteSpace: "nowrap",
    ...styleOptions,
  });

  div.textContent = text;
  document.body.appendChild(div);

  const width = div.clientWidth;
  document.body.removeChild(div);
  return width;
}

enum blockState {
  normal,
  menu,
  shadow,
}

/**
 * class to handle snapping of 2 blocks
 * @author matkolo1
 */
export class Snap {
  b1: Block;
  b2: Block;
  result = { x: 0, y: 0 };
  snapped = false;
  shade: Block | null = null;
  /**
   * @param b1 block 1
   * @param b2 block 2
   */
  constructor(b1: Block, b2: Block) {
    this.b1 = b1;
    this.b2 = b2;
    this.apply();
  }

  apply() {
    this.result = { x: 0, y: 0 };
    let diff: { x: number; y: number }[] = [];
    if (this.b2.snappedBlock == null && this.b1.parentBlock == null)
      diff.push({
        x: this.b1.snapPoints.i.x - this.b2.snapPoints.o.x,
        y: this.b1.snapPoints.i.y - this.b2.snapPoints.o.y,
      });
    if (this.b1.snappedBlock == null && this.b2.parentBlock == null)
      diff.push({
        x: this.b1.snapPoints.o.x - this.b2.snapPoints.i.x,
        y: this.b1.snapPoints.o.y - this.b2.snapPoints.i.y,
      });
    if (this.b1.snapPoints.c != null && this.b2.snapPoints.c != null) {
      diff.push({
        x: this.b1.snapPoints.c.x - this.b2.snapPoints.c.x,
        y: this.b1.snapPoints.c.y - this.b2.snapPoints.c.y,
      });
    }
    if (diff.length == 0) return false;

    diff.sort(
      (a, b) => Math.abs(a.x) + Math.abs(a.y) - (Math.abs(b.x) + Math.abs(b.y)),
    );

    if (diff[0]) this.result = diff[0];

    return true;
  }

  sum() {
    return Math.abs(this.result.x) + Math.abs(this.result.y);
  }

  snap(heldBlock: Block) {
    this.apply();
    if (this.sum() > 100) return;
    console.log(this.result);
    let [lower, higher] =
      this.b1.y > this.b2.y ? [this.b1, this.b2] : [this.b2, this.b1];
    console.log(lower.id, higher.id);
    if (heldBlock == lower) lower.move(this.result.x, this.result.y);
    else lower.move(-this.result.x, -this.result.y);
    higher.snappedBlock = lower;
    lower.parentBlock = higher;
    higher.snap = this;
    this.removeShadow();
    this.snapped = true;
  }

  shadow(draggedBlock: Block) {
    //console.log(this.result);
    this.removeShadow();

    let dx = draggedBlock == this.b1 ? -this.result.x : this.result.x;

    let dy = draggedBlock == this.b1 ? -this.result.y : this.result.y;

    this.shade = draggedBlock.createSelf(
      draggedBlock.x + dx,
      draggedBlock.y + dy,
      { shadow: true },
    );

    this.shade.draw();
  }

  removeShadow() {
    this.shade?.delete();
    this.shade = null;
  }
}

/**
 * general block class
 * @author matkolo1
 */
export abstract class Block {
  x: number;
  y: number;
  w: number;
  h: number;
  snappedBlock: Block | null = null;
  parentBlock: Block | null = null;
  readonly id: number;
  container: SVGGElement;
  state: blockState;
  snap: Snap | null = null;
  snapPoints: {
    i: { x: number; y: number };
    o: { x: number; y: number };
    c: { x: number; y: number } | null;
  } = { i: { x: 0, y: 0 }, o: { x: 0, y: 0 }, c: null };
  /**
   * @param x position x
   * @param y position y
   * @param w width
   * @param h height
   * @param menu stationary menu item
   */
  constructor(
    x: number,
    y: number,
    w: number,
    h: number,
    menu = false,
    shadow = false,
  ) {
    if (!shadow) this.id = BlockId++;
    else this.id = 0;
    //console.log("created block with id: " + this.id);
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    if (menu) this.state = blockState.menu;
    else if (shadow) this.state = blockState.shadow;
    else this.state = blockState.normal;
    this.container = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "g",
    );
    if (!shadow) this.container.id = "block-" + this.id;
    else this.container.id = "shadow";
    this.container.style.zIndex = "1";
    if (this.state != blockState.menu) {
      this.container.classList.add("block");
      SvgTag.append(this.container);
    } else {
      this.container.classList.add("menuBlock");
      SvgMenuTag.append(this.container);
    }
    this.container.setAttribute("transform", `translate(${this.x}, ${this.y})`);
  }

  abstract draw(): void;
  abstract createSelf(...args: any[]): Block;

  move(dx: number, dy: number, handHeld = false) {
    //console.log(this.parentBlock, this.parentBlock?.snappedBlock, this.snappedBlock);
    if (handHeld) {
      if (this.parentBlock) {
        //console.log(this.parentBlock, this.parentBlock.snappedBlock);
        this.parentBlock.snappedBlock = null;
        if (this.parentBlock.snap) this.parentBlock.snap.snapped = false;
        this.parentBlock.snap = null;
        this.parentBlock = null;
      }
    }
    //console.log(dx, dy);
    this.x -= dx;
    this.y -= dy;
    this.snapPoints.i.x -= dx;
    this.snapPoints.o.x -= dx;
    if (this.snapPoints.c != null) {
      this.snapPoints.c.x -= dx;
      this.snapPoints.c.y -= dy;
    }
    this.snapPoints.i.y -= dy;
    this.snapPoints.o.y -= dy;
    this.snappedBlock?.move(dx, dy);
    this.container.setAttribute("transform", `translate(${this.x}, ${this.y})`);
  }

  delete() {
    if (this.snappedBlock) this.snappedBlock.delete();
    this.container.remove();
  }

  //abstract createShadow(): void;
}

/**
 * class representing "go to" statement in scratch editor
 * @author matkolo1
 */
export class goToBlock extends Block {
  options: { value: string; txt: string }[] = [];

  /**
   * @param x position x
   * @param y position y
   * @param menu stationary menu item
   */
  constructor(x: number, y: number, menu = false, shadow = false) {
    super(x, y, 190, 70, menu, shadow);
    this.snapPoints = {
      i: { x: 40 + x, y: 10 + y },
      o: { x: 40 + x, y: 80 + y },
      c: null,
    };
  }

  draw(): void {
    let maxTxtLen = 0;
    for (let option of this.options) {
      if (
        getDOMTextWidth(option.txt, {
          fontSize: "20px",
          fontFamily: "monospace",
        }) > maxTxtLen
      )
        maxTxtLen = getDOMTextWidth(option.txt, {
          fontSize: "20px",
          fontFamily: "monospace",
        });
    }
    this.w = 160 + maxTxtLen;
    let innerhtml = `
      <path d="M10 0a10 10 90 00-10 10v50a10 10 90 0010 10h20l10 10 10-10h${maxTxtLen + 100}a10 10 90 0010-10v-50a10 10 90 00-10-10H50l-10 10-10-10z"
        fill="${
          this.state != blockState.shadow ? "#00f" : "#555555"
        } " stroke="#000" stroke-width="1" />`;
    if (this.state != blockState.shadow) {
      innerhtml += `<text
        x="12"
        y="42"
        fill="#fff"
        font-family="monospace"
        font-size="30"
        font-weight="600"
    >go to</text>
      <foreignObject x="120" y="15" width="${maxTxtLen + 25}" height="40">
        <select
            id="select-${this.id}"
            xmlns="http://www.w3.org/1999/xhtml"
            style="
                width: ${maxTxtLen + 25}px;
                height: 40px;
                border-radius: 5px;
                border: 2px solid #2b68b3;
                background: #2462ad;
                color: white;
                font-size: 20px;
                font-family: monospace;
            "
        >`;
      for (let option of this.options) {
        innerhtml += `<option class="select-${this.id}" value="${option.value}">${option.txt}</option>`;
      }
      innerhtml += `</select>
    </foreignObject>`;
    }

    this.container.innerHTML = innerhtml;
    this.snappedBlock?.draw();
  }

  createSelf(x: number, y: number, args: any): Block {
    let blk: goToBlock;
    if (!args.shadow) blk = new goToBlock(x, y);
    else {
      blk = new goToBlock(x, y, false, true);
      //console.log("shadow", blk);
    }
    //console.log(args);
    if (args.goToOptions) {
      for (let opt of args.goToOptions) {
        blk.addOption(opt);
      }
    }
    return blk;
  }

  addOption(value: string, txt = value): void {
    if (txt == null) txt = value;
    this.options.push({ value: value, txt: txt });
    //console.log(this.options);
  }

  /*createShadow(): void {
    if (this.snap == null) return;
    document.getElementById("shadow")?.remove();
    let g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.id = "shadow";
    g.style.zIndex = "1";
    g.setAttribute("transform", `translate(${this.x + this.snap.result.x}, ${this.y + this.snap.result.y})`);

    g.innerHTML = `
      <path d="M10 0a10 10 90 00-10 10v50a10 10 90 0010 10h20l10 10 10-10h100a10 10 90 0010-10v-50a10 10 90 00-10-10H50l-10 10-10-10z"
        fill="#555555" stroke="#000" stroke-width="1" />`;
    g.classList.add("block");
    SvgTag.prepend(g);
  }*/
}

/**
 * class representing "while" statement in scratch editor
 * @author matkolo1
 */
export class whileBlock extends Block {
  /**
   * @param x position x
   * @param y position y
   * @param menu stationary menu item
   */
  constructor(x: number, y: number, menu = false) {
    super(x, y, 270, 130, menu);
    this.snapPoints = {
      i: { x: 60 + x, y: 120 + y },
      o: { x: 60 + x, y: 60 + y },
      c: null,
    };
  }

  draw(): void {
    let innerhtml = `
    <path
      d="M0 10A10 10 0 0110 0h250a10 10 0 0110 10v20a10 10 0 01-10 10H70l-10 10-10-10H30A10 10 0 0020 50v50a10 10 0 0010 10h20l10 10 10-10h190a10 10 0 0110 10 10 10 0 01-10 10H10A10 10 0 010 120Z"
      fill="#FFAB19" stroke="#000" stroke-width="1"
    />
    <text
      x="10"
      y="30"
      fill="#fff"
      font-family="monospace"
      font-size="25"
      font-weight="500"
    >while</text>
    <rect x="90" y="7.3" width="42" height="27" rx="13.5" fill="#fff" />
    `;

    this.container.innerHTML = innerhtml;
    this.snappedBlock?.draw();
  }

  move(dx: number, dy: number, handHeld = false) {
    if (!handHeld) return;

    if (handHeld) {
      if (this.parentBlock) {
        console.log(this.parentBlock, this.parentBlock.snappedBlock);
        this.parentBlock.snappedBlock = null;
        this.parentBlock = null;
      }
    }
    this.x -= dx;
    this.y -= dy;
    this.snapPoints.i.x -= dx;
    this.snapPoints.o.x -= dx;
    if (this.snapPoints.c != null) {
      this.snapPoints.c.x -= dx;
      this.snapPoints.c.y -= dy;
    }
    this.snapPoints.i.y -= dy;
    this.snapPoints.o.y -= dy;
    this.snappedBlock?.move(dx, dy);
    this.container.setAttribute("transform", `translate(${this.x}, ${this.y})`);
  }

  createSelf(x: number, y: number): Block {
    return new whileBlock(x, y);
  }

  /*createShadow(): void {
    if (this.snap == null) return;
    document.getElementById("shadow")?.remove();
    let g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.id = "shadow";
    g.style.zIndex = "1";
    g.setAttribute("transform", `translate(${this.x + this.snap.result.x}, ${this.y + this.snap.result.y})`);
    g.innerHTML = `<path d="M0 10A10 10 0 0110 0h250a10 10 0 0110 10v20a10 10 0 01-10 10H70l-10 10-10-10H30A10 10 0 0020 50v50a10 10 0 0010 10h20l10 10 10-10h190a10 10 0 0110 10 10 10 0 01-10 10H10A10 10 0 010 120Z"
        fill="#555555" stroke="#000" stroke-width="1"/>`;
    g.classList.add("block");
    SvgTag.prepend(g);
    }*/
}
