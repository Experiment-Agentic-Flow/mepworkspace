import { worldToScreenPoint } from "../Picker/Picker";
import { Vector3 } from "three";
export class StickyElement extends HTMLElement {
    constructor(camera, position, adjustAlign) {
        super();
        this.camera = camera;
        this.position = position;
        this.adjustAlign = adjustAlign;
        this.visible = true;
        this._currentAlign = new Vector3();
        this.style.position = "absolute";
        this.style.zIndex = "1";
        this.style.left = this._currentAlign.x + "px";
        this.style.top = this._currentAlign.y + "px";
        this.style.willChange = "transform";
        this._originalPosition = position.clone();
    }
    static get is() {
        return "sticky-element";
    }
    get height() {
        return this.clientHeight;
    }
    get width() {
        return this.clientWidth;
    }
    applyMatrix4() {
        if (!this.matrix)
            return;
        this.position.copy(this._originalPosition);
        this.position.applyMatrix4(this.matrix);
    }
    updatePosition(canvas) {
        this.applyMatrix4();
        const screenPoint = worldToScreenPoint(this.position, this.camera, canvas.width, canvas.height);
        if (!this.visible || !screenPoint) {
            this.style.display = "none";
            return;
        }
        else {
            this._currentAlign.copy(screenPoint);
            if (this.adjustAlign)
                this.adjustAlign(this._currentAlign);
            if (this._currentAlign.x >= StickyElement.delta &&
                this._currentAlign.x <= canvas.right - StickyElement.delta &&
                this._currentAlign.y >= StickyElement.delta &&
                this._currentAlign.y <= canvas.bottom - StickyElement.delta) {
                if (this.style.display !== "block")
                    this.style.display = "block";
                this.style.transform = `translate3d(${this._currentAlign.x}px,${this._currentAlign.y}px,${this._currentAlign.z}px)`;
            }
            else {
                if (this.style.display !== "none")
                    this.style.display = "none";
            }
        }
    }
}
StickyElement.delta = -0.01;
//# sourceMappingURL=StickyElement.js.map