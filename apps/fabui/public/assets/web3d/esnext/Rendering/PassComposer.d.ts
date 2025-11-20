import { Background } from "./Background.js";
import { EdgesAndSsaoRenderPass } from "./EdgesAndSsaoRenderPass.js";
import { SelectionEffectPass } from "./SelectionEffectPass.js";
import { Api } from "../Api.js";
import { DepthTexture, RenderTarget, Texture } from "three";
import { Pass } from "three/examples/jsm/postprocessing/Pass.js";
import { RenderingManager } from "./RenderingManager.js";
export interface OrderedPass extends Pass {
    renderOrder: number;
}
export declare abstract class PassComposer {
    protected api: Api;
    protected renderingManager: RenderingManager;
    protected mainRenderTarget: RenderTarget;
    protected renderTarget: RenderTarget;
    protected abstract background: Background;
    protected abstract edgesAndSsaoRenderPass: EdgesAndSsaoRenderPass;
    protected abstract selectionEffectPass: SelectionEffectPass;
    protected fxaaEnabled: boolean;
    protected beforeMainPasses: Pass[];
    protected beforeSelectionPasses: Pass[];
    protected afterSelectionPasses: Pass[];
    protected beforeAntialiasingPasses: Pass[];
    protected afterAntialiasingPasses: Pass[];
    protected constructor(api: Api, renderingManager: RenderingManager);
    abstract render(renderMain?: boolean): void;
    protected abstract blit(src: RenderTarget, dst: RenderTarget): void;
    protected abstract updateFxaa(): void;
    get colorTexture(): Texture;
    get normalTexture(): Texture;
    get depthTexture(): DepthTexture;
    isCubeBackground(): boolean;
    addPassBeforeMain(pass: Pass): void;
    addPassBeforeSelection(pass: Pass): void;
    addPassAfterSelection(pass: Pass): void;
    addPassBeforeAntialiasing(pass: Pass): void;
    addPassAfterAntialiasing(pass: Pass): void;
    protected sortPasses(passes: Pass[]): void;
    protected renderPasses(passes: Pass[], renderTarget: RenderTarget, renderToScreen: boolean): void;
    setSize(width: number, height: number): void;
    dispose(): void;
}
