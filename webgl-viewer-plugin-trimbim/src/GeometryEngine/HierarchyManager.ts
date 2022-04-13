import {HierarchyType} from "../common";
import {iterate} from "@technology/webgl-viewer/dist/esnext/Helpers/common-utils";
import {HierarchyNode, Model, ModelEntities} from "../TrimBim_generated";

export class HierarchyManager {
    private entities: ModelEntities;
    private node = new HierarchyNode();
    protected childToParents: Array<number[] | number>; // single number to avoid memory allocations and GC
    protected childToParentsTypes: Array<HierarchyType[] | HierarchyType>;
    protected parentToChildren: number[][];

    constructor(model: Model) {
        this.entities = model.entities();
        this.createCache();
    }

    protected createCache(): void {
        this.childToParents = new Array(this.entities.entitiesLength());
        this.childToParentsTypes = new Array(this.entities.entitiesLength());
        this.parentToChildren = new Array(this.entities.entitiesLength());
        for (let i = 0, l = this.entities.hierarchiesLength(); i < l; i++) {
            this.entities.hierarchies(i, this.node);
            const parents = this.childToParents[this.node.childElementId()] as number[];
            const parentsTypes = this.childToParentsTypes[this.node.childElementId()] as number[];
            if (parents === undefined && parentsTypes === undefined) {
                this.childToParents[this.node.childElementId()] = this.node.parentElementId();
                this.childToParentsTypes[this.node.childElementId()] = this.node.type();
            }
            else if (typeof parents === "number" && typeof parentsTypes === "number") {
                this.childToParents[this.node.childElementId()] = [parents, this.node.parentElementId()];
                this.childToParentsTypes[this.node.childElementId()] = [parentsTypes, this.node.type()];
            }
            else {
                parents.push(this.node.parentElementId());
                parentsTypes.push(this.node.type());
            }

            const children = this.parentToChildren[this.node.parentElementId()];
            if (!children)
                this.parentToChildren[this.node.parentElementId()] = [this.node.childElementId()];
            else
                children.push(this.node.childElementId());
        }
    }

    getDirectParents(entityId: number): number[] | number {
        return this.childToParents[entityId];
    }

    getDirectChildren(entityId: number): number[] {
        return this.parentToChildren[entityId];
    }

    getRoots(type?: HierarchyType): number[] {
        const parentIds = new Set<number>();
        const childIds = new Set<number>();
        this.fillChildrenAndParents(childIds, parentIds, type);
        return Array.from(parentIds).filter(id => !childIds.has(id));
    }

    getOrphans(entityIds: number[], type?: HierarchyType): number[] {
        const parentIds = new Set<number>();
        const childIds = new Set<number>();
        this.fillChildrenAndParents(childIds, parentIds, type);
        return entityIds.filter(id => !childIds.has(id) && !parentIds.has(id));
    }

    private fillChildrenAndParents(childIds: Set<number>, parentIds: Set<number>, type: HierarchyType): void {
        for (let i = 0, l = this.entities.hierarchiesLength(); i < l; i++) {
            this.entities.hierarchies(i, this.node);
            if (type !== undefined && this.node.type() !== type) continue;

            parentIds.add(this.node.parentElementId());
            childIds.add(this.node.childElementId());
        }
    }

    getParents(entityIds: number[], type?: HierarchyType, recursive?: boolean, containedOnly?: boolean): number[] {
        const result = new Set<number>();
        let ids = new Set<number>(entityIds);
        let nextIds = new Set<number>();
        let parentFound = true;

        while (parentFound) {
            parentFound = false;

            for (const entityId of ids) {
                const parents = this.childToParents[entityId];
                if (parents) {
                    const types = this.childToParentsTypes[entityId];
                    iterate(parents, (parentId, i) => {
                        const ht = Array.isArray(types) ? types[i] : types;
                        if (type !== undefined && ht !== type) return;
                        // if containedOnly==true, check if selection contains all children of the parent
                        if (containedOnly && !this.parentToChildren[parentId].every(id => ids.has(id) || result.has(id))) return;

                        result.add(parentId);
                        nextIds.add(parentId);
                        parentFound = true;
                    });
                }
            }

            const tmp = ids;
            ids = nextIds;
            nextIds = tmp;
            nextIds.clear();
            if (!recursive) break;
        }

        return Array.from(result);
    }

    getChildren(entityIds: number[], recursive: boolean): number[] {
        const result = new Set<number>();

        const addChildren = (entityId: number) => {
            const children = this.parentToChildren[entityId];
            if (children) {
                children.forEach(c => {
                    if (!result.has(c)) {
                        result.add(c);
                        if (recursive) addChildren(c);
                    }
                });
            }
        };
        for (const entityId of entityIds)
            addChildren(entityId);

        return Array.from(result);
    }
}
