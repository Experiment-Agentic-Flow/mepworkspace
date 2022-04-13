import { Vector3, Matrix4 } from "three";
import { WVCamera } from "../Rendering/WVCamera";
export declare abstract class StickyElement extends HTMLElement {
    protected camera: WVCamera;
    position: Vector3;
    adjustAlign?: (pos: Vector3) => void;
    matrix: Matrix4;
    private readonly _originalPosition;
    static get is(): string;
    visible: boolean;
    private static delta;
    private _currentAlign;
    constructor(camera: WVCamera, position: Vector3, adjustAlign?: (pos: Vector3) => void);
    get height(): number;
    get width(): number;
    private applyMatrix4;
    updatePosition(canvas: ClientRect): void;
}
