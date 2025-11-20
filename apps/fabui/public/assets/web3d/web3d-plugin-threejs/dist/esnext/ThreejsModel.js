import { Box3 } from "three";
import { GenericModel } from "@technology/web3d/dist/esnext/GenericModel.js";
export class ThreejsModel extends GenericModel {
    constructor(api) {
        super("threejs", api);
    }
    add = (() => {
        const box = new Box3();
        const accumulatedBox = new Box3();
        return (...object) => {
            this.root.add(...object);
            accumulatedBox.makeEmpty();
            for (const o of object) {
                box.setFromObject(o); // Sets box from o including o's children
                accumulatedBox.union(box);
            }
            this.boundingBox.next(this.boundingBox.value.union(accumulatedBox));
        };
    })();
    // Used in tests
    _highlight(id, groups) {
        const object = this.root.getObjectById(id);
        if (groups)
            this._api.selectionEffectPass.addObjectGroups(this.modelId, id, object, groups);
        else
            this._api.selectionEffectPass.addObject(this.modelId, id, object);
    }
    remove(...object) {
        this.root.remove(...object);
    }
    clear() {
        this.boundingBox.next(this.boundingBox.value.makeEmpty());
        this.root.clear();
    }
}
//# sourceMappingURL=ThreejsModel.js.map