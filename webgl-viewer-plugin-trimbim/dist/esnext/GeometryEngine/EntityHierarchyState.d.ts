import { ModelState } from "./ModelState";
import { TrimbimPickPriority } from "../common";
import { HierarchyManager } from "./HierarchyManager";
import { Model } from "../TrimBim_generated";
export declare class EntityHierarchyState extends ModelState {
    private hierarchyManager;
    constructor(model: Model, hierarchyManager: HierarchyManager);
    getPickPriorityByHierarchy(entityId: number): TrimbimPickPriority;
    isSelectedByHierarchy(entityId: number): boolean;
    isVisibleByHierarchy(entityId: number): boolean;
    isHoveredByHierarchy(entityId: number): boolean;
    getCustomMaterialIdByHierarchy(entityId: number): number;
    private getValueByHierarchy;
}
