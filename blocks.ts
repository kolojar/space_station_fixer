var BlockId = 0;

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
 * general block class
 * @author matkolo1
 */
export abstract class Block {
  x: number;
  y: number;
  w: number;
  h: number;
  snappedBlock: Block | null = null;
  svgTag: SVGSVGElement;
  id: number;
  constructor(x: number, y: number, w: number, h: number) {
    this.id = BlockId++;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    //this.snappedBlock = new goToBlock(0, 0);
    this.svgTag = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.svgTag.setAttribute("viewBox", "0 0 300 120");
    this.svgTag.id = "svg-" + this.id;
    document.getElementById("scratch")?.appendChild(this.svgTag);
  }

  abstract draw(): void;
}

export class goToBlock extends Block {
  options: { value: string; txt: string }[] = [];
  constructor(x: number, y: number) {
    super(x, y, 190, 70);
  }

  draw(): void {
    let maxTxtLen = 0;
    for (let option of this.options) {
      if (
        getDOMTextWidth(option.txt, { fontSize: "20px", fontFamily: "monospace" }) >
        maxTxtLen
      )
        maxTxtLen = getDOMTextWidth(option.txt, {
          fontSize: "20px",
          fontFamily: "monospace",
        });
      console.log(maxTxtLen);
    }
    console.log(maxTxtLen);
    let innerhtml = `
      <path d="M10 0A10 10 90 000 10v50a10 10 90 0010 10h20l10 10 10-10h${maxTxtLen + 100}a10 10 90 0010-10V10a10 10 90 00-10-10H50L40 10 30 0Z"
        fill="#00f"/>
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

    this.svgTag.innerHTML = innerhtml;
  }

  addOption(value: string, txt = value): void {
    if (txt == null) txt = value;
    this.options.push({ value: value, txt: txt });
  }
}
