import { WebGLRenderer, WebGLRenderTarget, Mesh, LineSegments, Points } from "three";
import { EffectPass } from "./EffectPass";
import { CameraSubject } from "../CameraSubject";
import { DisplayGroup } from "./DisplayGroup";
export declare class SelectionEffectPass extends EffectPass {
    private selectionScene;
    private renderTargetMask;
    private renderTargetEdges;
    private maskPass;
    private outlineEdgesPass;
    private maskMaterial;
    private shouldClear;
    constructor(camera: CameraSubject);
    addObject(modelId: string, id: number | string, object: Mesh | LineSegments | Points, groups?: DisplayGroup[]): SelectionEffectPass;
    removeObject(modelId: string, id: number | string): SelectionEffectPass;
    render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget, readBuffer: WebGLRenderTarget): void;
    setSize(width: number, height: number): void;
}
