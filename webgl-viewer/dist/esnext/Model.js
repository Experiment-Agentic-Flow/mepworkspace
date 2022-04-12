import { BehaviorSubject } from "rxjs";
import { Box3, Matrix4, Object3D } from "three";
import { Vector3Const } from "./Helpers/common-utils";
export class Model extends Object3D {
    constructor(name) {
        super();
        super.name = name;
        this.boundingBox = new BehaviorSubject(new Box3());
        this.up.copy(Vector3Const.up);
    }
    get modelId() {
        return this.name;
    }
    getModelBoundingBox() {
        return this.boundingBox.value.clone().applyMatrix4(this.matrixWorld);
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
        matrix.decompose(this.position, this.quaternion, this.scale);
        this.updateMatrixWorld(true);
        if (this.transformCallback)
            this.transformCallback();
    }
    isLoading() {
        return false;
    }
    dispose() { }
    ;
}
//# sourceMappingURL=Model.js.map