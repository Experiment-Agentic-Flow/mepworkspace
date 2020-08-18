import { StickyElement } from "@technology/webgl-viewer/dist/esnext/CustomObjects/StickyElement";
import { Vector3 } from "three";
import { CameraSubject } from "@technology/webgl-viewer/dist/esnext/Viewer/CameraSubject";
export declare class GridLabel extends StickyElement {
    static get is(): string;
    isGridLabel: boolean;
    constructor(camera: CameraSubject, position: Vector3, text: string);
}
