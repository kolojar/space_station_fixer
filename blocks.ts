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

/**
 * class to handle snapping of 2 blocks
 * @author matkolo1
 */
export class snap {
  b1: Block;
  b2: Block;
  result = { x: 0, y: 0 };
  /**
   * @param b1 block to try snapping to
   * @param b2 held block
   */
  constructor(b1: Block, b2: Block) {
    this.b1 = b1;
    this.b2 = b2;
    let diff: { x: number; y: number }[] = [];
    diff.push({
      x: b1.snapPoints.i.x - b2.snapPoints.o.x,
      y: b1.snapPoints.i.y - b2.snapPoints.o.y,
    });
    diff.push({
      x: b1.snapPoints.o.x - b2.snapPoints.i.x,
      y: b1.snapPoints.o.y - b2.snapPoints.i.y,
    });
    if (b1.snapPoints.c != null && b2.snapPoints.c != null) {
      diff.push({
        x: b1.snapPoints.c.x - b2.snapPoints.c.x,
        y: b1.snapPoints.c.y - b2.snapPoints.c.y,
      });
    }
    for (let d of diff) {
      if (
        this.result.x + this.result.y == 0 ||
        d.x + d.y < this.result.x + this.result.y
      ) {
        this.result = d;
      }
    }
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
  id: number;
  container: SVGGElement;
  menu: boolean;
  abstract snapPoints: {
    i: { x: number; y: number };
    o: { x: number; y: number };
    c: { x: number; y: number } | null;
  };
  /**
   * @param x position x
   * @param y position y
   * @param w width
   * @param h height
   * @param menu stationary menu item
   */
  constructor(x: number, y: number, w: number, h: number, menu = false) {
    this.id = BlockId++;
    console.log("created block with id: " + this.id);
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.menu = menu;
    this.container = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "g",
    );
    this.container.id = "block-" + this.id;
    this.container.style.zIndex = "1";
    if (!this.menu) {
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

  move(dx: number, dy: number) {
    this.x -= dx;
    this.y -= dy;
    if (this.snappedBlock) this.snappedBlock.move(dx, dy);
    this.container.setAttribute("transform", `translate(${this.x}, ${this.y})`);
  }

  delete() {
    if (this.snappedBlock) this.snappedBlock.delete();
    this.container.remove();
  }
}

/**
 * class representing "go to" statement in scratch editor
 * @author matkolo1
 */
export class goToBlock extends Block {
  options: { value: string; txt: string }[] = [];
  snapPoints = {
    i: { x: 40, y: 10 },
    o: { x: 40, y: 80 },
    c: null,
  };
  /**
   * @param x position x
   * @param y position y
   * @param menu stationary menu item
   */
  constructor(x: number, y: number, menu = false) {
    super(x, y, 190, 70, menu);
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
        fill="#00f" stroke="#000" stroke-width="1" />
    <text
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

    this.container.innerHTML = innerhtml;
  }

  createSelf(x: number, y: number): Block {
    return new goToBlock(x, y);
  }

  addOption(value: string, txt = value): void {
    if (txt == null) txt = value;
    this.options.push({ value: value, txt: txt });
  }
}

/**
 * class representing "while" statement in scratch editor
 * @author matkolo1
 */
export class whileBlock extends Block {
  snapPoints = {
    i: { x: 60, y: 120 },
    o: { x: 60, y: 60 },
    c: null,
  };
  /**
   * @param x position x
   * @param y position y
   * @param menu stationary menu item
   */
  constructor(x: number, y: number, menu = false) {
    super(x, y, 270, 130, menu);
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
  }

  createSelf(x: number, y: number): Block {
    return new whileBlock(x, y);
  }
}
