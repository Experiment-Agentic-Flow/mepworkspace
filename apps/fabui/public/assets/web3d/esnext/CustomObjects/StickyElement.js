import { worldToScreenPoint } from "../Picker/Picker.js";
import { Vector3 } from "three";
export class StickyElement {
    camera;
    position;
    adjustAlign;
    _originalPosition;
    visible = true;
    static delta = -0.01;
    _currentAlign = new Vector3();
    _rotation = 0;
    modelId = undefined;
    objectId = undefined;
    isSelectable = true;
    element;
    constructor(camera, position, adjustAlign) {
        this.camera = camera;
        this.position = position;
        this.adjustAlign = adjustAlign;
        this.element = document.createElement("div");
        this.element.style.position = "absolute";
        this.element.style.zIndex = "1";
        this.element.style.left = this._currentAlign.x + "px";
        this.element.style.top = this._currentAlign.y + "px";
        this.element.style.willChange = "transform";
        this._originalPosition = position.clone();
    }
    get height() {
        return this.element.clientHeight;
    }
    get width() {
        return this.element.clientWidth;
    }
    get rotation() {
        return this._rotation;
    }
    set rotation(value) {
        this._rotation = value;
    }
    updatePosition(canvas) {
        this.camera.updateMatrixWorld();
        const screenPoint = worldToScreenPoint(this.position, this.camera, canvas.width, canvas.height);
        if (!this.visible || !screenPoint) {
            this.element.style.display = "none";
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
                if (this.element.style.display !== "block")
                    this.element.style.display = "block";
                this.element.style.transform = `translate3d(${this._currentAlign.x}px,${this._currentAlign.y}px,${this._currentAlign.z}px) rotate(${this._rotation}rad)`;
            }
            else {
                if (this.element.style.display !== "none")
                    this.element.style.display = "none";
            }
        }
    }
}
//# sourceMappingURL=StickyElement.js.map