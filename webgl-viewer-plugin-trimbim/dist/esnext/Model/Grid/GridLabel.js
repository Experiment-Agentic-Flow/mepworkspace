import { StickyElement } from "@technology/webgl-viewer/dist/esnext/CustomObjects/StickyElement";
export class GridLabel extends StickyElement {
    constructor(camera, position, text) {
        super(camera, position, "above", 28, 28);
        this.isGridLabel = true;
        this.style.fontSize = "24px";
        this.style.fontFamily = "'Open Sans', sans-serif";
        this.style.color = "rgba(0,0,0,0.87)";
        this.style.textAlign = "center";
        this.style.lineHeight = "100%";
        this.style.textShadow = "-1px 0 #ffffff,0 1px #ffffff,1px 0 #ffffff,0 -1px #ffffff";
        this.style.width = "28px";
        this.style.height = "28px";
        this.innerHTML = text;
    }
    static get is() {
        return "grid-label";
    }
}
if (window.customElements && !window.customElements.get(GridLabel.is))
    window.customElements.define(GridLabel.is, GridLabel);
//# sourceMappingURL=GridLabel.js.map