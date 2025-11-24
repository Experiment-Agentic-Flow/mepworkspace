import { StickyElement } from "./StickyElement.js";
import { Web3DCamera } from "../Rendering/Web3DCamera.js";
import { Color, Vector3 } from "three";
export declare class LabelElement extends StickyElement {
    constructor(_camera: Web3DCamera, _position: Vector3, adjustAlign?: (pos: Vector3) => void);
    set color(color: Color);
    set backgroundColor(color: Color);
    get text(): string;
    set text(text: string);
    connectedCallback(): void;
    disconnectedCallback(): void;
}
