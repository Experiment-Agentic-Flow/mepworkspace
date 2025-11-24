import { Model } from "@technology/web3d/dist/esnext/Model.js";
import { MathUtils, Sphere, Vector3 } from 'three';
import { PlanarLodAnalyzer } from "./PlanarLodAnalyzer.js";
export class PlanarModel extends Model {
    settings;
    api;
    scene;
    debug;
    #lodLeft;
    #lodRight;
    #updating = true;
    constructor(settings, api, scene, debug) {
        super(settings.id);
        this.settings = settings;
        this.api = api;
        this.scene = scene;
        this.debug = debug;
        this.#lodLeft = this.createLodAnalyzer(0);
        this.#lodRight = this.createLodAnalyzer(this.settings.worldWidth / 2.0);
        this.#updating = false;
        this.update();
        this.addListener();
        this.setBoundingBox();
    }
    pick(caster) {
        const intersections = caster.intersectObjects([this.#lodLeft.getRootNode().mesh, this.#lodRight.getRootNode().mesh], false);
        if (intersections.length > 0) {
            const result = { model: this, id: intersections[0].object.id, object: null, ray: caster.ray, caster: caster, pickPriority: 1 };
            return Promise.resolve(result);
        }
    }
    dispose() {
        this.removeListener();
        if (this.#lodLeft != null) {
            this.#lodLeft.destroy();
        }
        if (this.#lodRight != null) {
            this.#lodRight.destroy();
        }
    }
    update = () => {
        if (this.#updating || !this.api.container)
            return;
        this.#updating = true;
        if (this.#lodLeft != null) {
            this.#lodLeft.setClientHeight(this.api.container.clientHeight);
            this.#lodLeft.update();
        }
        if (this.#lodRight != null) {
            this.#lodRight.setClientHeight(this.api.container.clientHeight);
            this.#lodRight.update();
        }
        this.#updating = false;
    };
    setVisible(visible) {
        if (this.#lodLeft) {
            this.#lodLeft.visible = visible;
        }
        if (this.#lodRight) {
            this.#lodRight.visible = visible;
        }
    }
    getCenter() {
        return this.#lodLeft.getPlanarCenterPoint();
    }
    setOpacity(opacity) {
        const clampedOpacity = MathUtils.clamp(opacity, 0.0, 1.0);
        this.#lodLeft.setOpacity(clampedOpacity);
        this.#lodRight.setOpacity(clampedOpacity);
    }
    setDepthTest(enable) {
        this.#lodLeft.setDepthTest(enable);
        this.#lodRight.setDepthTest(enable);
    }
    setDepthWrite(enable) {
        this.#lodLeft.setDepthWrite(enable);
        this.#lodRight.setDepthWrite(enable);
    }
    createLodAnalyzer(xOffset) {
        if (!this.api.container) {
            return undefined;
        }
        return new PlanarLodAnalyzer(this.settings, xOffset, this.api.container.clientHeight, this.debug, () => this.api.renderingManager?.redraw(), this.scene, this.api.camera);
    }
    addListener() {
        if (this.api.renderingManager) {
            this.api.renderingManager.addAnimationFrameListener(this.update);
        }
    }
    removeListener() {
        if (this.api.renderingManager) {
            this.api.renderingManager.removeAnimationFrameListener(this.update);
        }
    }
    setBoundingBox() {
        const radius = Math.max(this.settings.worldWidth, this.settings.worldHeight);
        this.boundingBox.next(new Sphere(new Vector3().copy(this.settings.position), radius)
            .getBoundingBox(this.boundingBox.value));
    }
}
//# sourceMappingURL=PlanarModel.js.map