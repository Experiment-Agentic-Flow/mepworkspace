import { ModelState } from "./ModelState.js";
export class EntityHierarchyState extends ModelState {
    hierarchyManager;
    constructor(model, hierarchyManager) {
        super(model.entities().entitiesLength());
        this.state.fill(1 << 1 /* StateType.VISIBILITY */ | 1 << 2 /* StateType.SELF_VISIBILITY */);
        this.hierarchyManager = hierarchyManager;
    }
    getPickPriorityByHierarchy(entityId) {
        return this.getValueByHierarchy(entityId, id => this.getPickPriority(id), id => this.getPickPriorityByHierarchy(id));
    }
    isSelectedByHierarchy(entityId) {
        return !!this.getValueByHierarchy(entityId, id => this.isSelected(id), id => this.isSelectedByHierarchy(id));
    }
    isVisibleByHierarchy(entityId) {
        return !this.getValueByHierarchy(entityId, id => !this.isVisible(id), id => !this.isVisibleByHierarchy(id));
    }
    isHoveredByHierarchy(entityId) {
        return !!this.getValueByHierarchy(entityId, id => this.isHovered(id), id => this.isHoveredByHierarchy(id));
    }
    getCustomMaterialIdByHierarchy(entityId) {
        // own material has priority
        let value = this.getCustomMaterialId(entityId);
        if (value)
            return value;
        const parents = this.hierarchyManager.getDirectParents(entityId);
        if (parents === undefined)
            return value;
        else if (typeof parents === "number")
            return this.getCustomMaterialIdByHierarchy(parents);
        for (const parentId of parents) {
            value = this.getCustomMaterialIdByHierarchy(parentId);
            if (value)
                return value;
        }
        return 0;
    }
    getValueByHierarchy(entityId, getValue, getValueByHierarchy) {
        let value = getValue(entityId);
        const parents = this.hierarchyManager.getDirectParents(entityId);
        if (parents === undefined)
            return value;
        else if (typeof parents === "number")
            return Math.max(value, getValueByHierarchy(parents));
        for (const parentId of parents)
            value = Math.max(value, getValueByHierarchy(parentId));
        return value;
    }
}
//# sourceMappingURL=EntityHierarchyState.js.map