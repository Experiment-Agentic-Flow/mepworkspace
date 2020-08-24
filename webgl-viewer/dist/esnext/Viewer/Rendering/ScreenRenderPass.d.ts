import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass";
export declare class ScreenRenderPass extends RenderPass {
    get renderToScreen(): boolean;
    set renderToScreen(value: boolean);
}
