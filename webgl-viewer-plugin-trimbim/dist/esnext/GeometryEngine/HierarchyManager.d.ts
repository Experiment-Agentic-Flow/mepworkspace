import { HierarchyType } from "../common";
import { Model } from "../TrimBim_generated";
export declare class HierarchyManager {
    private entities;
    private node;
    protected childToParents: Array<number[] | number>;
    protected childToParentsTypes: Array<HierarchyType[] | HierarchyType>;
    protected parentToChildren: number[][];
    constructor(model: Model);
    protected createCache(): void;
    getDirectParents(entityId: number): number[] | number;
    getDirectChildren(entityId: number): number[];
    getRoots(type?: HierarchyType): number[];
    getOrphans(entityIds: number[], type?: HierarchyType): number[];
    private fillChildrenAndParents;
    getParents(entityIds: number[], type?: HierarchyType, recursive?: boolean, containedOnly?: boolean): number[];
    getChildren(entityIds: number[], recursive: boolean): number[];
}
