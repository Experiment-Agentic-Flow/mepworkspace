import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass";

export class ScreenRenderPass extends RenderPass {
    get renderToScreen(): boolean {
        return true;
    }

    set renderToScreen(value: boolean) {
        // ignore
    }
}
