import { HierarchyType, Product, PropertyAggregation, PropertyDefinition, PropertySet, TrimbimGeometryType, Entity, DwgXref } from "../common";
import { BoundingBoxManager } from "./BoundingBoxManager";
import { Box3 } from "three";
import { HierarchyManager } from "./HierarchyManager";
import { Model } from "../TrimBim_generated";
import { Long } from "flatbuffers";
export declare class QueryManager {
    private model;
    private boundingBoxManager;
    private hierarchyManager;
    private modelEntities;
    private properties;
    private geometry;
    private productIndex;
    private propertyIndex;
    constructor(model: Model, boundingBoxManager: BoundingBoxManager, hierarchyManager: HierarchyManager);
    findByClass(entityClass: string): number[];
    findByProperty(nameMatch: string | RegExp, valueMatch: string | RegExp | number): number[];
    getProperties(entityId: number): PropertySet[];
    aggregateProperties(entityIds: number[], aggregations: PropertyAggregation[]): void;
    private getProperty;
    private aggregate;
    findByGeometryType(geometryType: TrimbimGeometryType): number[];
    findEntitiesByLayer(layerIndex: number): number[];
    getAABBFromIds(entityIds: number[], box: Box3): void;
    getParents(entityIds: number[], type: HierarchyType): number[];
    getEntity(entityId: number): Entity;
    private getIdentifier;
    getProductId(entityId: number): number;
    private loadProductIndex;
    getProduct(productId: number): Product;
    getPropertySetIdsFromEntity(entityId: number): Set<number>;
    private loadPropertyIndex;
    getPropertySet(propSetId: number): PropertySet;
    private getSinglePropertyDefinitions;
    private getValue;
    getPropertySetNames(): string[];
    getPropertyDefinitions(propertySetName: string): PropertyDefinition[];
    private getDefinitionIdsFromNames;
    private getSetNameId;
    getPropertyNameIds(name: string): Set<number>;
    getPropertyValues(propertyName: string): Array<string | number | Long>;
    /**
     * Converts static ids to runtime ids that are used for modifying the model.
     * @param  {string[]} guids
     * @returns {number[]}
     */
    getEntityIdsFromGuids(guids: string[]): number[];
    getEntitiesFromIds(entityIds?: number[]): Entity[];
    getXRefs(): DwgXref[];
}
