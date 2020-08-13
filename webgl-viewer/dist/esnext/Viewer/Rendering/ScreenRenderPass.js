import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass";
export class ScreenRenderPass extends RenderPass {
    get renderToScreen() {
        return true;
    }
    set renderToScreen(value) {
        // ignore
    }
}
//# sourceMappingURL=ScreenRenderPass.js.map