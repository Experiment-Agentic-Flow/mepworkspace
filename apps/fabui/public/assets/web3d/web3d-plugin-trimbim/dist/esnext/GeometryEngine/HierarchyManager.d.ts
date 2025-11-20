import { HierarchyType } from "../public-interfaces.js";
import { Model } from "../TrimBim_generated/index.js";
export declare class HierarchyManager {
    private entities;
    private node;
    protected childToParents: Array<number[] | number>;
    protected childToParentsTypes: Array<HierarchyType[] | HierarchyType>;
    protected parentToChildren: number[][];
    protected parentToChildrenTypes: HierarchyType[][];
    constructor(model: Model);
    protected createCache(): void;
    getDirectParents(entityId: number): number[] | number;
    getDirectChildren(entityId: number): number[];
    getRoots(type?: HierarchyType): number[];
    getOrphans(entityIds: number[], type?: HierarchyType): number[];
    private fillChildrenAndParents;
    getParents(entityIds: number[], type?: HierarchyType, recursive?: boolean, containedOnly?: boolean): number[];
    getChildren(entityIds: number[], hierarchyType: HierarchyType, recursive: boolean): number[];
}
