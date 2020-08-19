import { BufferGeometry, Matrix4 } from "three";
import { IAddGrid } from "../ModelBuilderTypes";
import { CameraSubject } from "@technology/webgl-viewer/dist/esnext/Viewer/CameraSubject";
import { HtmlElementPositioner } from "@technology/webgl-viewer/dist/esnext/Viewer/HtmlElementPositioner";
export declare class GridGeometry extends BufferGeometry {
    private labels;
    private htmlElementPositioner;
    initLabels(metaGrid: IAddGrid, matrix: Matrix4, camera: CameraSubject, htmlElementPositioner: HtmlElementPositioner): void;
    addGroup(start: number, count: number, materialIndex?: number): void;
    dispose(): void;
}
