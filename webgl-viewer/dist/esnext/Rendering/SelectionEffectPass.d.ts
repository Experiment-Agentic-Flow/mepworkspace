import { WebGLRenderer, WebGLRenderTarget, Color } from "three";
import { EffectPass } from "./EffectPass";
import { WVCamera } from "./WVCamera";
import { DisplayGroup } from "./DisplayGroup";
import { GeometryObject3D } from "../Model";
export declare class SelectionEffectPass extends EffectPass {
    private selectionScene;
    private renderTargetMask;
    private renderTargetOutline;
    private maskPass;
    private outlinePass;
    private maskMaterial;
    private shouldClear;
    constructor(camera: WVCamera, color: Color);
    addObject(modelId: string, id: number | string, object: GeometryObject3D, groups?: DisplayGroup[]): SelectionEffectPass;
    removeObject(modelId: string, id: number | string): SelectionEffectPass;
    render(renderer: WebGLRenderer, writeBuffer: WebGLRenderTarget): void;
    setSize(width: number, height: number): void;
}
