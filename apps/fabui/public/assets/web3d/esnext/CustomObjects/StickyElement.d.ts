import { Vector3 } from "three";
import { Web3DCamera } from "../Rendering/Web3DCamera.js";
export declare abstract class StickyElement {
    protected camera: Web3DCamera;
    position: Vector3;
    adjustAlign?: (pos: Vector3) => void;
    private readonly _originalPosition;
    visible: boolean;
    private static delta;
    private _currentAlign;
    private _rotation;
    modelId: string;
    objectId: number;
    isSelectable: boolean;
    element: HTMLDivElement;
    constructor(camera: Web3DCamera, position: Vector3, adjustAlign?: (pos: Vector3) => void);
    get height(): number;
    get width(): number;
    get rotation(): number;
    set rotation(value: number);
    updatePosition(canvas: ClientRect): void;
}
