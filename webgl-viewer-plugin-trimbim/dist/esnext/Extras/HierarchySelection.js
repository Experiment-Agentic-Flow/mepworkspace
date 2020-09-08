import { Selection } from "@technology/webgl-viewer/dist/esnext/Viewer/Selection";
import { HierarchyType } from "../interfaces";
export class HierarchySelection extends Selection {
    constructor(selection, trimbimPlugin, selectionTools) {
        super();
        this.selection = selection;
        this.trimbimPlugin = trimbimPlugin;
        this.selectionTools = selectionTools;
        this.hierarchyType = HierarchyType.ElementAssembly;
        this.onSelectionChange = (modelId, ids, mode) => {
            if (modelId === undefined && ids === undefined) {
                this.clear();
                return;
            }
            const model = this.trimbimPlugin.getModel(modelId);
            if (model)
                return this.selectHierarchy(modelId, model, ids, mode);
            return Promise.resolve(ids);
        };
    }
    get enabled() {
        return this._enabled;
    }
    set enabled(value) {
        this.selectionTools.forEach(t => t.onChange = value ? this.onSelectionChange : undefined);
        this.clear();
        if (value)
            this.convertToHierarchy();
        this._enabled = value;
    }
    async convertToHierarchy() {
        for (const [modelId, ids] of this.selection) {
            const model = this.trimbimPlugin.getModel(modelId);
            if (model)
                await this.selectHierarchy(modelId, model, ids, "add" /* Add */);
        }
    }
    async selectHierarchy(modelId, model, entityIds, mode) {
        const tree = await model.getHierarchyTree(entityIds, this.hierarchyType);
        if (mode === "subtract" /* Subtract */)
            this.subtract(modelId, tree.parentIds);
        else if (mode === "add" /* Add */)
            this.add(modelId, tree.parentIds);
        else
            this.setOnly(modelId, tree.parentIds);
        return tree.childrenIds;
    }
}
//# sourceMappingURL=HierarchySelection.js.map