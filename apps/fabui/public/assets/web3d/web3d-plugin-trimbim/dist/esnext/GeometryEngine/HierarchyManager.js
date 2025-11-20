import { iterate } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
import { HierarchyNode } from "../TrimBim_generated/index.js";
export class HierarchyManager {
    entities;
    node = new HierarchyNode();
    childToParents; // single number to avoid memory allocations and GC
    childToParentsTypes;
    parentToChildren;
    parentToChildrenTypes;
    constructor(model) {
        this.entities = model.entities();
        this.createCache();
    }
    createCache() {
        this.childToParents = new Array(this.entities.entitiesLength());
        this.childToParentsTypes = new Array(this.entities.entitiesLength());
        this.parentToChildren = new Array(this.entities.entitiesLength());
        this.parentToChildrenTypes = new Array(this.entities.entitiesLength());
        for (let i = 0, l = this.entities.hierarchiesLength(); i < l; i++) {
            this.entities.hierarchies(i, this.node);
            const parents = this.childToParents[this.node.childElementId()];
            const parentsTypes = this.childToParentsTypes[this.node.childElementId()];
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
            if (!children) {
                this.parentToChildren[this.node.parentElementId()] = [this.node.childElementId()];
                this.parentToChildrenTypes[this.node.parentElementId()] = [this.node.type()];
            }
            else {
                children.push(this.node.childElementId());
                this.parentToChildrenTypes[this.node.parentElementId()].push(this.node.type());
            }
        }
    }
    getDirectParents(entityId) {
        return this.childToParents[entityId];
    }
    getDirectChildren(entityId) {
        return this.parentToChildren[entityId];
    }
    getRoots(type) {
        const parentIds = new Set();
        const childIds = new Set();
        this.fillChildrenAndParents(childIds, parentIds, type);
        return Array.from(parentIds).filter(id => !childIds.has(id));
    }
    getOrphans(entityIds, type) {
        const parentIds = new Set();
        const childIds = new Set();
        this.fillChildrenAndParents(childIds, parentIds, type);
        return entityIds.filter(id => !childIds.has(id) && !parentIds.has(id));
    }
    fillChildrenAndParents(childIds, parentIds, type) {
        for (let i = 0, l = this.entities.hierarchiesLength(); i < l; i++) {
            this.entities.hierarchies(i, this.node);
            if (type !== undefined && this.node.type() !== type)
                continue;
            parentIds.add(this.node.parentElementId());
            childIds.add(this.node.childElementId());
        }
    }
    getParents(entityIds, type, recursive, containedOnly) {
        const result = new Set();
        let ids = new Set(entityIds);
        let nextIds = new Set();
        let parentFound = true;
        while (parentFound) {
            parentFound = false;
            for (const entityId of ids) {
                const parents = this.childToParents[entityId];
                if (parents !== undefined) {
                    const types = this.childToParentsTypes[entityId];
                    iterate(parents, (parentId, i) => {
                        const ht = Array.isArray(types) ? types[i] : types;
                        if (type !== undefined && ht !== type)
                            return;
                        // if containedOnly==true, check if selection contains all children of the parent
                        if (containedOnly && !this.parentToChildren[parentId].every(id => ids.has(id) || result.has(id)))
                            return;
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
            if (!recursive)
                break;
        }
        return Array.from(result);
    }
    getChildren(entityIds, hierarchyType, recursive) {
        const result = new Set();
        const addChildren = (entityId) => {
            const children = this.parentToChildren[entityId];
            const types = this.parentToChildrenTypes[entityId];
            if (children !== undefined) {
                for (let i = 0; i < children.length; i++) {
                    const c = children[i];
                    const t = types[i];
                    if (!result.has(c) && (hierarchyType === undefined || t === hierarchyType)) {
                        result.add(c);
                        if (recursive)
                            addChildren(c);
                    }
                }
            }
        };
        for (const entityId of entityIds)
            addChildren(entityId);
        return Array.from(result);
    }
}
//# sourceMappingURL=HierarchyManager.js.map