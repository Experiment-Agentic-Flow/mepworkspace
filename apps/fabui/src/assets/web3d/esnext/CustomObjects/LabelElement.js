import { StickyElement } from "./StickyElement.js";
const stopImmediatePropagation = (event) => {
    event.stopImmediatePropagation();
};
export class LabelElement extends StickyElement {
    constructor(_camera, _position, adjustAlign) {
        super(_camera, _position, adjustAlign ? adjustAlign : (pos) => {
            // left middle
            pos.y = pos.y - this.height / 2;
        });
        this.element.spellcheck = false;
        this.element.style.userSelect = "none";
        this.element.style.pointerEvents = "none";
        this.element.style.border = "none";
        this.element.style.borderRadius = "2px";
        this.element.style.top = "-4x";
        this.element.style.padding = "0px 2px";
        this.element.style.fontFamily = '"Open Sans", sans-serif';
        this.element.style.overflow = "hidden";
        this.element.style.fontSize = ".8rem";
        this.element.style.fontWeight = "600";
        this.element.style.boxShadow = "none";
        this.element.style.backgroundColor = "#EC00B6";
        this.element.style.color = "#ffffff";
        this.text = "Label";
    }
    set color(color) {
        this.element.style.color = "#" + color.getHexString();
    }
    set backgroundColor(color) {
        this.element.style.backgroundColor = "#" + color.getHexString();
    }
    get text() {
        return this.element.innerText;
    }
    set text(text) {
        this.element.innerText = text;
    }
    connectedCallback() {
        this.element.addEventListener("mousemove", stopImmediatePropagation);
        this.element.addEventListener("mousedown", stopImmediatePropagation);
    }
    disconnectedCallback() {
        this.element.removeEventListener("mousemove", stopImmediatePropagation);
        this.element.removeEventListener("mousedown", stopImmediatePropagation);
    }
}
//# sourceMappingURL=LabelElement.js.map