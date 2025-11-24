import { Web3DCamera } from "@technology/web3d/dist/esnext/Rendering/Web3DCamera.js";
import { Object3D, Vector3 } from 'three';
import { CubeTileQuadtreeNode } from "./CubeTileQuadtreeNode.js";
import { Rect } from "./Rect.js";
import { PlanarSettings } from "./PlanarSettings.js";
export declare class XYInfo {
    x: number;
    y: number;
    constructor(x: number, y: number);
    static fromRect(boundingSquare: Rect): XYInfo | null;
}
export declare class TileInfo {
    level: number;
    x: number;
    y: number;
    constructor(level: number, x: number, y: number);
    toNameString(): string;
}
export declare class PlanarLodAnalyzer {
    #private;
    private settings;
    private xOffset;
    private clientHeight;
    private debug;
    private render;
    private root;
    private camera;
    visible: boolean;
    constructor(settings: PlanarSettings, xOffset: number, clientHeight: number, debug: boolean, render: () => void, root: Object3D, camera: Web3DCamera);
    getPlanarCenterPoint(): Vector3;
    getRootNode(): CubeTileQuadtreeNode | undefined;
    setClientHeight(height: number): void;
    update(): void;
    destroy(): void;
    setOpacity(opacity: number): void;
    setDepthTest(enable: boolean): void;
    setDepthWrite(enable: boolean): void;
    private createTransformationMatrix;
    private createRootNode;
    private addPrincipalPoint;
    private addCenterPoint;
    private getMaxLevel;
    private createChildAabb;
    private setNodeVisibility;
    private checkTileVisibility;
    private getFovLevel;
    private resetVisibility;
    private requestTexture;
    private useTexture;
    private loadGeometry;
    private addTextToTexture;
    private computeTileName;
    private calculateTileName;
    private computeBoundingSphere;
    private removeNodes;
    private setNodeOpacity;
    private setNodeDepthTest;
    private setNodeDepthWrite;
}
