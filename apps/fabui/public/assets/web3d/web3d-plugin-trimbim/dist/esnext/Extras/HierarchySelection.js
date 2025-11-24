import { HierarchyType } from "../public-interfaces.js";
import { TrimbimModel } from "../Model/TrimbimModel.js";
export class HierarchySelection {
    viewer;
    selectionTools;
    hierarchyType = HierarchyType.Group;
    _enabled;
    get enabled() {
        return this._enabled;
    }
    set enabled(value) {
        this.selectionTools.forEach(t => t.onChange = value ? this.onSelectionChange : undefined);
        this._enabled = value;
    }
    constructor(viewer, selectionTools) {
        this.viewer = viewer;
        this.selectionTools = selectionTools;
    }
    onSelectionChange = (modelId, ids, containedOnly) => {
        const model = this.viewer.getModel(modelId, TrimbimModel);
        if (model)
            return this.selectHierarchy(model, ids, containedOnly);
        return Promise.resolve(ids);
    };
    async selectHierarchy(model, entityIds, containedOnly) {
        let parentIds = await model.getHierarchyParents(entityIds, this.hierarchyType, true, containedOnly);
        if (parentIds.length) {
            // we should return only hierarchy roots
            const rootIds = await model.getHierarchyRoots(this.hierarchyType);
            parentIds = parentIds.filter(id => rootIds.includes(id));
        }
        const orphanIds = await model.getHierarchyOrphans(entityIds, this.hierarchyType);
        return parentIds.concat(orphanIds);
    }
}
//# sourceMappingURL=HierarchySelection.js.map