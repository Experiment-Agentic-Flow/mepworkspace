import { ModelState } from "./ModelState.js";
import { TrimbimPickPriority } from "../public-interfaces.js";
import { HierarchyManager } from "./HierarchyManager.js";
import { Model } from "../TrimBim_generated/index.js";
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
