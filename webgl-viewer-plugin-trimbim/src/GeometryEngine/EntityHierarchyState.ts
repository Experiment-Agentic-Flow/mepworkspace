import {ModelState} from "./ModelState";
import {TrimbimPickPriority} from "../common";
import {HierarchyManager} from "./HierarchyManager";
import {StateType} from "./WorkerMessages";
import {Model} from "../TrimBim_generated";

export class EntityHierarchyState extends ModelState {
    private hierarchyManager: HierarchyManager;

    constructor(model: Model, hierarchyManager: HierarchyManager) {
        super(model.entities().entitiesLength());
        this.state.fill(1 << StateType.VISIBILITY);
        this.hierarchyManager = hierarchyManager;
    }

    getPickPriorityByHierarchy(entityId: number): TrimbimPickPriority {
        return this.getValueByHierarchy(entityId,
            id => this.getPickPriority(id),
            id => this.getPickPriorityByHierarchy(id));
    }

    isSelectedByHierarchy(entityId: number): boolean {
        return !!this.getValueByHierarchy(entityId,
            id => this.isSelected(id),
            id => this.isSelectedByHierarchy(id));
    }

    isVisibleByHierarchy(entityId: number): boolean {
        return !this.getValueByHierarchy(entityId,
            id => !this.isVisible(id),
            id => !this.isVisibleByHierarchy(id));
    }

    isHoveredByHierarchy(entityId: number): boolean {
        return !!this.getValueByHierarchy(entityId,
            id => this.isHovered(id),
            id => this.isHoveredByHierarchy(id));
    }

    getCustomMaterialIdByHierarchy(entityId: number): number {
        // own material has priority
        let value = this.getCustomMaterialId(entityId);
        if (value) return value;

        const parents = this.hierarchyManager.getDirectParents(entityId);
        if (parents === undefined) return value;
        else if (typeof parents === "number") return this.getCustomMaterialIdByHierarchy(parents);

        for (const parentId of parents) {
            value = this.getCustomMaterialIdByHierarchy(parentId);
            if (value) return value;
        }
    }

    private getValueByHierarchy(entityId: number, getValue: (entityId: number) => any, getValueByHierarchy:  (entityId: number) => any): any {
        let value = getValue(entityId);
        const parents = this.hierarchyManager.getDirectParents(entityId);
        if (parents === undefined) return value;
        else if (typeof parents === "number") return Math.max(value, getValueByHierarchy(parents));

        for (const parentId of parents)
            value = Math.max(value, getValueByHierarchy(parentId));
        return value;
    }
}
