import { worldToScreenPoint } from "../Viewer/Picker/Picker";
export class StickyElement extends HTMLElement {
    constructor(camera, position, align = "default", _width, _height) {
        super();
        this.camera = camera;
        this.position = position;
        this.align = align;
        this._width = _width;
        this._height = _height;
        this.visible = true;
        this.style.position = "absolute";
        this.style.zIndex = "1";
        this._currentLeft = 0;
        this._currentTop = 0;
        this.style.left = this._currentLeft + "px";
        this.style.top = this._currentTop + "px";
        this.style.willChange = "transform";
        this._originalPosition = position.clone();
    }
    static get is() {
        return "sticky-element";
    }
    get height() {
        return this._height ? this._height : this.clientHeight;
    }
    get width() {
        return this._width ? this._width : this.clientWidth;
    }
    applyMatrix4() {
        if (!this.matrix)
            return;
        this.position.copy(this._originalPosition);
        this.position.applyMatrix4(this.matrix);
    }
    updatePosition(canvas) {
        this.applyMatrix4();
        const screenPosition = worldToScreenPoint(this.position, this.camera.value, canvas.width, canvas.height);
        if (!screenPosition || !this.visible) {
            this.style.display = "none";
            return;
        }
        else {
            let top = 0;
            let left = 0;
            if (this.align === "above") {
                top = screenPosition.y - this.height;
                left = screenPosition.x - this.width / 2;
            }
            else if (this.align === "default") {
                top = screenPosition.y;
                left = screenPosition.x;
            }
            else if (this.align === "center") {
                top = screenPosition.y - this.height / 2;
                left = screenPosition.x - this.width / 2;
            }
            else if (this.align === "left") {
                top = screenPosition.y - this.height;
                left = screenPosition.x;
            }
            else if (this.align === "right") {
                top = screenPosition.y - this.height;
                left = screenPosition.x - this.width;
            }
            else if (this.align === "left-center-offset") {
                top = screenPosition.y - this.height / 2;
                left = screenPosition.x + this.height;
            }
            else {
                return;
            }
            if (screenPosition.x >= StickyElement.delta &&
                screenPosition.x <= canvas.right - StickyElement.delta &&
                screenPosition.y >= StickyElement.delta &&
                screenPosition.y <= canvas.bottom - StickyElement.delta) {
                if (this.style.display !== "block") {
                    this.style.display = "block";
                }
                if (top !== this._currentTop || this._currentLeft !== left) {
                    this.style.transform = `translate3d(${left}px,${top}px,0px)`;
                    this._currentLeft = left;
                    this._currentTop = top;
                }
            }
            else {
                if (this.style.display !== "none") {
                    this.style.display = "none";
                }
            }
        }
    }
}
StickyElement.delta = -0.01;
if (window.customElements && !window.customElements.get(StickyElement.is))
    window.customElements.define(StickyElement.is, StickyElement);
//# sourceMappingURL=StickyElement.js.map