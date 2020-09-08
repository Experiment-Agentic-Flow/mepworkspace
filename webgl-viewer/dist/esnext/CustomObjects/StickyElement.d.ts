import { Vector3, Matrix4 } from "three";
import { CameraSubject } from "../Viewer/CameraSubject";
export declare class StickyElement extends HTMLElement {
    protected camera: CameraSubject;
    position: Vector3;
    align: string;
    private _width?;
    private _height?;
    matrix: Matrix4;
    private readonly _originalPosition;
    static get is(): string;
    visible: boolean;
    private static delta;
    private _currentTop;
    private _currentLeft;
    constructor(camera: CameraSubject, position: Vector3, align?: string, _width?: number, _height?: number);
    get height(): number;
    get width(): number;
    private applyMatrix4;
    updatePosition(canvas: ClientRect): void;
}
