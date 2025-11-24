import { BehaviorSubject } from "rxjs";
import { Box3, Matrix4, Object3D } from "three";
import { Vector3Const } from "./Helpers/common-utils.js";
export class Model {
    get modelId() {
        return this.root.name;
    }
    // TODO: make protected
    root = new Object3D();
    boundingBox;
    transformCallback;
    constructor(name) {
        this.root.name = name;
        this.boundingBox = new BehaviorSubject(new Box3());
        this.root.up.copy(Vector3Const.up);
    }
    getModelBoundingBox() {
        return this.boundingBox.value.clone().applyMatrix4(this.root.matrixWorld);
    }
    async getBoundingBox(ids) {
        return this.getModelBoundingBox();
    }
    subscribeToBoundingBox(callback) {
        this.boundingBox.subscribe(() => callback());
    }
    subscribeToTransform(callback) {
        this.transformCallback = callback;
    }
    transform(matrix) {
        if (!matrix.decompose)
            matrix = new Matrix4().fromArray(matrix.elements);
        matrix.decompose(this.root.position, this.root.quaternion, this.root.scale);
        this.root.updateMatrixWorld(true);
        if (this.transformCallback)
            this.transformCallback();
    }
    isLoading() {
        return false;
    }
    dispose() { }
}
//# sourceMappingURL=Model.js.map