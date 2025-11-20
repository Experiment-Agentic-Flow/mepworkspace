import { HierarchyType, Product, PropertyAggregation, PropertyDefinition, PropertySet, TrimbimGeometryType, Entity, DwgXref, MapConversion } from "../public-interfaces.js";
import { BoundingBoxManager } from "./BoundingBoxManager.js";
import { Box3 } from "three";
import { HierarchyManager } from "./HierarchyManager.js";
import { Model } from "../TrimBim_generated/index.js";
export declare class QueryManager {
    private model;
    private boundingBoxManager;
    private hierarchyManager;
    private modelEntities;
    private properties;
    private geometry;
    private productIndex;
    private propertyIndex;
    private trbEntity;
    private placement;
    private vec;
    constructor(model: Model, boundingBoxManager: BoundingBoxManager, hierarchyManager: HierarchyManager);
    findByClass(entityClass: string): number[];
    findProfileByKeyWords(entityId: number, profileNames: string[], profileTypeMsgNums: number[]): boolean;
    private searchProperty;
    private searchPropertySet;
    findByProperty(propertySetNameMatch: string | RegExp | undefined, propertyNameMatch: string | RegExp | undefined, valueMatch: string | RegExp | number | bigint | undefined): number[];
    getProperties(entityId: number): PropertySet[];
    aggregateProperties(entityIds: number[], aggregations: PropertyAggregation[]): void;
    private getProperty;
    private aggregate;
    getMapConversions(): MapConversion[];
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
    getPropertyValues(propertyName: string): Array<string | number | bigint>;
    /**
     * Converts static ids to runtime ids that are used for modifying the model.
     * @param  {string[]} guids
     * @returns {number[]}
     */
    getEntityIdsFromGuids(guids: string[]): number[];
    getEntitiesFromIds(entityIds?: number[]): Entity[];
    getXRefs(): DwgXref[];
}
