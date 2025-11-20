import { Web3DPlugin } from "@technology/web3d/dist/esnext/Web3DPlugin.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { Scene } from "three";
import { PlanarModel } from "./PlanarModel.js";
import { PlanarControls } from "./PlanarControls.js";
export class PlanarPlugin extends Web3DPlugin {
    #api;
    #pass;
    get renderOrder() {
        return this.#pass.renderOrder;
    }
    set renderOrder(renderOrder) {
        this.#pass.renderOrder = renderOrder;
    }
    get name() {
        return 'planar';
    }
    set api(api) {
        this.#api = api;
        this.#pass = new RenderPass(new Scene(), api.camera);
        api.renderingManager.composer.addPassBeforeMain(this.#pass);
        api.toolManager.addTool(new PlanarControls(this.#api));
    }
    async load(settings) {
        const model = new PlanarModel(settings, this.#api, this.#pass.scene, settings.debug);
        this.#api.models.add(model);
        return model;
    }
}
//# sourceMappingURL=PlanarPlugin.js.map