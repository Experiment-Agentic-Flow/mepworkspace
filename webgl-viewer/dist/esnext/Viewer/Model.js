import { BehaviorSubject } from "rxjs";
import { Object3D, Box3 } from "three";
import { Vector3Const } from "./Helpers/Utils";
export class Model extends Object3D {
    constructor(name) {
        super();
        super.name = name;
        this.boundingBox = new BehaviorSubject(new Box3());
        this.up.copy(Vector3Const.up);
    }
    getBoundingBox(ids) {
        return Promise.resolve(this.boundingBox.value);
    }
    dispose() { }
    ;
}
//# sourceMappingURL=Model.js.map