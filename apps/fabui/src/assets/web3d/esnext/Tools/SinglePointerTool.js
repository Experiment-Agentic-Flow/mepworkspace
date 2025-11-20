import { Tool } from "./Tool.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { Scene } from "three";
import { PivotPointMesh } from "../CustomObjects/PivotPointMesh.js";
export class SinglePointerTool extends Tool {
    _pivotPoint;
    _renderPass;
    get mouseButton() {
        return this.observableOptions.button;
    }
    set mouseButton(v) {
        this.observableOptions.button = v;
    }
    get touchCount() {
        return this.observableOptions.touchCount;
    }
    set touchCount(v) {
        this.observableOptions.touchCount = v;
    }
    observableOptions = { button: 0 /* MouseButton.left */, touchCount: 1 };
    createPivotPoint(webgpu) {
        this._pivotPoint = new PivotPointMesh(webgpu);
        this._pivotPoint.scale.setScalar(0.25);
    }
    updatePivotPoint(rotationPoint) {
        this._pivotPoint.position.copy(rotationPoint);
        this._pivotPoint.updateMatrixWorld();
        this._pivotPoint.visible = true;
    }
    createRenderPass(camera, composer) {
        this._renderPass = new RenderPass(new Scene(), camera);
        this._renderPass.clear = false;
        composer.addPassAfterAntialiasing(this._renderPass);
    }
}
//# sourceMappingURL=SinglePointerTool.js.map