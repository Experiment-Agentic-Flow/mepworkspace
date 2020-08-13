import { Trimble } from "../TrimBim_generated";
import { Entity, Hierarchy, Product } from "./ThreadWorkerMessages";
import { HierarchyOptions, HierarchyType, PropertyDefinition, PropertySet } from "../interfaces";
import { Expression, LogicalNode } from "./QueryHandling/Expression";
import Fbs = Trimble.Technology.TrimBim.Fbs;
import { flatbuffers } from "flatbuffers";
export declare type IndexedExpressions = {
    expression: Expression;
    definitionIds: Map<number, number>;
};
export declare class EntityManager {
    private modelEntities;
    private properties;
    private hierarchyIndex;
    private productIndex;
    private propertyIndex;
    streams: {
        entityIds: number[];
        setIds: Set<number>;
    }[];
    constructor(modelEntities: Fbs.ModelEntities, properties: Fbs.ModelProperties);
    getProductId(entityId: number): number;
    getProduct(productId: number): Product;
    getPropertySetIdsFromEntity(entityId: number): Set<number>;
    getPropertySet(propSetId: number): PropertySet;
    getPropertySetNames(): string[];
    getSetNameId(name: string): number;
    getPropertySetIdsFromName(name: string): Set<number>;
    getDefinitionIdsFromNames(setName: string, propertyName?: string): Map<number, number>;
    getPropertyDefinitions(propertySetName: string): PropertyDefinition[];
    getPropertyNameIds(name: string): Set<number>;
    getPropertyValues(propertyName: string): Array<string | number | flatbuffers.Long>;
    queryHierarchy(object: any): Set<number>;
    indexEntityQuery(expressions: Expression[]): IndexedExpressions[];
    indexProductQuery(expressions: Expression[]): Map<string, Set<number>>;
    getAllEntityIds(): Set<number>;
    findProducts(node: LogicalNode): Set<number>;
    filterEntities(node: LogicalNode): Set<number>;
    /**
     * Find identifiers of entities which satisfy conditions by checking property set definitions directly.
     */
    filterProperties(node: LogicalNode): Set<number>;
    startPropertyStreaming(entityIds: Set<number>, filter: LogicalNode): {
        streamId: number;
        length: number;
    };
    getPropertyStreamPage(streamId: number, page: number, pageSize: number): Array<Array<{
        [name: string]: (string | number);
    }>>;
    getParents(entityIds: number[], type: HierarchyType): number[];
    getChildren(entityId: number, type: HierarchyType): Set<number>;
    getHierarchyTree(entityIds: number[], hierarchyType: HierarchyType): {
        parentIds: number[];
        childrenIds?: number[];
    };
    private checkEntityConditions;
    /**
     * Extracts entity ids from an array of property set binding ids.
     */
    private getEntitiesFromBinding;
    getHierarchy(type: HierarchyType, options?: HierarchyOptions): Hierarchy;
    /**
     * Converts static ids to runtime ids that are used for modifying the model.
     * @param  {string[]} guids
     * @returns {number[]}
     */
    getEntityIdsFromGuids(guids: string[]): number[];
    private getIdentifier;
    getEntity(entityId: number): Entity;
    getEntitiesFromIds(entityIds: number[]): Entity[];
    private getHierarchyInternal;
    private loadProductIndex;
    private loadPropertyIndex;
    private loadHierarchyIndex;
    private getSinglePropertyDefinitions;
    private getValue;
}
