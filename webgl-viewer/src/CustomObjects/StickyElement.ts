import { worldToScreenPoint } from "../Picker/Picker";
import {Vector3, Matrix4} from "three";
import { WVCamera } from "../Rendering/WVCamera";

export abstract class StickyElement extends HTMLElement {
    matrix: Matrix4;
    private readonly _originalPosition: Vector3;

    static get is(): string {
        return "sticky-element";
    }

    public visible = true;

    private static delta = -0.01;

    private _currentAlign = new Vector3();

    constructor(
        protected camera: WVCamera,
        public position: Vector3,
        public adjustAlign?: (pos: Vector3) => void
    ) {
        super();
        this.style.position = "absolute";
        this.style.zIndex = "1";
        this.style.left = this._currentAlign.x + "px";
        this.style.top = this._currentAlign.y + "px";
        this.style.willChange = "transform";

        this._originalPosition = position.clone();
    }

    get height(): number {
        return this.clientHeight;
    }

    get width(): number {
        return this.clientWidth;
    }

    private applyMatrix4(): void {
        if (!this.matrix) return;

        this.position.copy(this._originalPosition);
        this.position.applyMatrix4(this.matrix);
    }

    updatePosition(canvas: ClientRect): void {
        this.applyMatrix4();

        const screenPoint = worldToScreenPoint(
            this.position,
            this.camera,
            canvas.width,
            canvas.height
        );

        if (!this.visible || !screenPoint) {
            this.style.display = "none";
            return;
        } else {
            this._currentAlign.copy(screenPoint);
            if (this.adjustAlign)
                this.adjustAlign(this._currentAlign);

            if (this._currentAlign.x >= StickyElement.delta &&
                this._currentAlign.x <= canvas.right - StickyElement.delta &&
                this._currentAlign.y >= StickyElement.delta &&
                this._currentAlign.y <= canvas.bottom - StickyElement.delta
            ) {
                if (this.style.display !== "block")
                    this.style.display = "block";
                this.style.transform = `translate3d(${this._currentAlign.x}px,${this._currentAlign.y}px,${this._currentAlign.z}px)`;
            } else {
                if (this.style.display !== "none")
                    this.style.display = "none";
            }
        }
    }
}

