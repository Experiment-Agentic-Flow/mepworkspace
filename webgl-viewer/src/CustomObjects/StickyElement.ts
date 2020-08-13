import { worldToScreenPoint } from "../Viewer/Picker/Picker";
import { Vector3, Matrix4 } from "three";
import { CameraSubject } from "../Viewer/CameraSubject";

export class StickyElement extends HTMLElement {
    matrix: Matrix4;
    private readonly _originalPosition: Vector3;

    static get is(): string {
        return "sticky-element";
    }

    public visible = true;

    private static delta = -0.01;

    private _currentTop: number;
    private _currentLeft: number;

    constructor(
        protected camera: CameraSubject,
        public position: Vector3,
        public align: string = "default",
        private _width?: number,
        private _height?: number
    ) {
        super();
        this.style.position = "absolute";
        this.style.zIndex = "1";
        this._currentLeft = 0;
        this._currentTop = 0;
        this.style.left = this._currentLeft + "px";
        this.style.top = this._currentTop + "px";
        this.style.willChange = "transform";

        this._originalPosition = position.clone();
    }

    get height(): number {
        return this._height ? this._height : this.clientHeight;
    }

    get width(): number {
        return this._width ? this._width : this.clientWidth;
    }

    private applyMatrix4(): void {
        if (!this.matrix) return;

        this.position.copy(this._originalPosition);
        this.position.applyMatrix4(this.matrix);
    }

    updatePosition(canvas: ClientRect): void {
        this.applyMatrix4();

        const screenPosition = worldToScreenPoint(
            this.position,
            this.camera.value,
            canvas.width,
            canvas.height
        );

        if (!screenPosition || !this.visible) {
            this.style.display = "none";
            return;
        } else {
            let top = 0;
            let left = 0;

            if (this.align === "above") {
                top = screenPosition.y - this.height;
                left = screenPosition.x - this.width / 2;
            } else if (this.align === "default") {
                top = screenPosition.y;
                left = screenPosition.x;
            } else if (this.align === "center") {
                top = screenPosition.y - this.height / 2;
                left = screenPosition.x - this.width / 2;
            } else if (this.align === "left") {
                top = screenPosition.y - this.height;
                left = screenPosition.x;
            } else if (this.align === "right") {
                top = screenPosition.y - this.height;
                left = screenPosition.x - this.width;
            } else if (this.align === "left-center-offset") {
                top = screenPosition.y - this.height / 2;
                left = screenPosition.x + this.height;
            } else {
                return;
            }

            if (
                screenPosition.x >= StickyElement.delta &&
                screenPosition.x <= canvas.right - StickyElement.delta &&
                screenPosition.y >= StickyElement.delta &&
                screenPosition.y <= canvas.bottom - StickyElement.delta
            ) {
                if (this.style.display !== "block") {
                    this.style.display = "block";
                }

                if (top !== this._currentTop || this._currentLeft !== left) {
                    this.style.transform = `translate3d(${left}px,${top}px,0px)`;
                    this._currentLeft = left;
                    this._currentTop = top;
                }
            } else {
                if (this.style.display !== "none") {
                    this.style.display = "none";
                }
            }
        }
    }
}

if (window.customElements && !window.customElements.get(StickyElement.is))
    window.customElements.define(StickyElement.is, StickyElement);
