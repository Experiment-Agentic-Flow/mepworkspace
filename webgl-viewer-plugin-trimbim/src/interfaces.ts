import {
    Box3,
    Color,
    Matrix4,
    Plane,
    Tool,
    WebglViewerPlugin
} from "@technology/webgl-viewer/dist/esnext/interfaces";
import { Trimble } from "./TrimBim_generated";
import Fbs = Trimble.Technology.TrimBim.Fbs;
export import HierarchyType = Fbs.HierarchyType;
export import PropertyType = Fbs.PropertyType;
export import TrimbimGeometryType = Fbs.GeometryType;

export interface TrimbimSettings {
    workerRootUrl?: string;
    hiddenLayers?: string[];
    // By default mesh textures are rendered fully opaque (performance reasons), set this to true if trb contains png textures with transparent pixels
    transparentMeshTextures?: boolean;
}

export interface Material {
    color?: Color;
    opacity?: number;
}

export const enum TrimbimPickPriority {
    NORMAL = 0,
    HIGH = 1,
    NO_PICK = 2,
}

export interface HierarchyOptions {
    parentId?: number;
    product?: boolean;
    entity?: boolean;
    properties?: boolean;
}

export declare class UUID {
    data: Uint8Array;
    type: string;
    constructor({
                    data,
                    ifcGuid,
                    msGuid
                }: {
        data?: Uint8Array;
        ifcGuid?: string;
        msGuid?: string;
    });
    fromJSON({ type, data }: { type: string; data: string }): void;
    equals(uuid2: UUID): boolean;
    toString(): string;
    readonly msGuid: string;
    setMsGuid(guid: string): void;
    readonly ifcGuid: string;
    setIfcGuid(ifcGuid: string): void;
}

export interface TextStyle {
    font: string;
    size: number;
    alignment: Fbs.AlignmentType;
    verticalAlign: number;
    horizontalAlign: number;
}

export interface EntityInfo {
    id: number;
    entity?: Entity;
    product?: Product;
    properties?: PropertySet[];
    children?: EntityInfo[];
}

export interface Entity {
    id: number;
    identifierType: IdentifierType;
    identifier: string | UUID | number[];
    class: string;
}

export interface Property {
    name: string;
    value: string | number;
    type: PropertyType;
}

export interface PropertyDefinition {
    name: string;
    type: PropertyType;
}

export interface PropertySet {
    name?: string;
    properties?: Property[];
}

export interface Product {
    name?: string;
    description: string;
    objectType: string;
}

export const enum IdentifierType {
    Guid = 0,
    String = 1,
    SpatialHash = 2,
    DwgHandle = 3,
    None = 4
}

export const enum AggregationOperator {
    SUM,
    SHARED
}

export interface PropertyAggregation {
    propertySetName: string;
    propertyName: string;
    operator: AggregationOperator;
    value?: string | number;
    type?: PropertyType;
}

export interface Query {
    find?: {
        // use output.find.callback to get result instead of output.find.entityIds
        stream?: boolean;

        // find by entity properties
        // $filter: {
        //     $and: [
        //         {'CalculatedGeometryValues.Area': {$gt: 0}},
        //         {'CalculatedGeometryValues.Area': {$lt: 100}},
        //     ]
        // },
        $filter?: any;

        // find children and parents of entities
        // $hierarchy: {
        //   $uniqueIdentifiers: ["19uM$S000K4J4oCparCJGu"], $scope: 'DescendantsAndSelf', $hierarchyType: 'ElementAssembly'
        // }
        $hierarchy?: any;

        // limit the result entities to specific entity propertySet
        // $selector: {
        //     'CalculatedGeometryValues': {}
        // }
        $selector?: any;

        // find entities belonging to Ifc products, filter product parameters (NOT IMPLEMENTED)
        // $product: {
        //   name: 'Insulation'
        // }
        $product?: any;

        // find entities by entity parameters
        // $entity: {
        //   class: 'IFCSLAB'
        // }
        $entity?: any;

        // find by entity instance definition
        // $definition: {geometryType: TrimbimGeometryType.AlignmentCurve}
        $definition?: any;
    };

    output?: {
        find?: {
            streamId?: number;
            length?: number;
            entityIds?: number[];
            callback?: (params: { page: number; pageSize: number }) => Promise<any[]>; // rename to getResult, used when find.stream === true
        };
    };

    /**
     * @deprecated do not use
     */
    modelId?: string;
}

export const enum ClipPlaneEventName {
    Added = "clipplaneadded"
}

export interface ClipPlaneTool extends Tool {
    [Symbol.iterator]: () => Iterator<Plane>;
    length: number;

    /**
     * Set true to make clip planes intersect each other.
     */
    intersectingClipPlanes: boolean;

    /**
     * Insert a clip plane with provided position and direction.
     * @param clipPlane: clip plane with position and direction vectors.
     */
    add(clipPlane: Plane): void;

    /**
     * delete clip plane
     * @param clipPlane: clipPlane to be deleted.
     */
    remove(clipPlane: Plane): void;

    clear(): void;

    removeById(id: number): void;
}

export interface TrimbimModel {
    transform(matrix: Matrix4): void;
    isBuilding(): boolean;
    getBoundingBox(entityIds?: number[]): Promise<Box3>;
    getUntransformedBoundingBoxes(entityIds: number[]): Promise<Box3[]>;

    setVisibility(visible: boolean, entityIds?: number[]): Promise<void>;
    resetVisibility(): Promise<void>;
    getVisibleEntityIds(visible: boolean): Promise<number[]>;

    setMaterial(material: Material, entityIds?: number[]): Promise<void>;
    resetMaterial(entityIds?: number[]): Promise<void>;
    getMaterials(entityIds: number[]): Promise<Material[]>;
    getCustomMaterialEntityIds(): number[];

    resetPickPriority(): Promise<void>;
    setPickPriority(pickPriority: TrimbimPickPriority, entityIds?: number[]): Promise<void>;
    getEntityIdsByPickPriority(pickPriority: TrimbimPickPriority): Promise<number[]>;

    guidsToEntityIds(guids: string[]): Promise<number[]>;
    aggregateProperties(entityIds: number[], aggregations: PropertyAggregation[]): Promise<PropertyAggregation[]>;
    query(query: Query): Promise<Query>;
    /**
     * @deprecated use query() instead
     * Fetch hierarchy information.
     * By default (if options are undefined) only ids are returned in a tree structure,
     * but based on provided options additional information can be fetched for each node.
     * Possible options:
     *  - if "parentId" is passed then subtree starting from this node is returned
     *  - if "entity" property is passed then Entity information is fetched
     *  - if "product" property is passed then Product information is fetched
     *  - if "properties" property is passed then PropetySet[] information is fetched
     */
    getHierarchy(type: HierarchyType, options?: HierarchyOptions): Promise<EntityInfo[]>;
    getHierarchyTree(entityIds: number[], hierarchyType: HierarchyType): Promise<{parentIds: number[], childrenIds: number[]}>;
    getPropertySetNames(): Promise<string[]>;
    getPropertyDefinitions(propertySetName: string): Promise<PropertyDefinition[]>;
    getPropertyValues(propertyName: string): Promise<any[]>;
    getEntityIdsByQuery(conditions: any): Promise<number[]>;
    getEntities(entityIds: number[]): Promise<Entity[]>;
    getEntityInfo(entityId: number, hierarchyType?: HierarchyType): Promise<EntityInfo>;
}

export interface TrimbimPlugin extends WebglViewerPlugin {
    getModelIds(): string[];
    getModel(modelId: string): TrimbimModel;

    /** @deprecated */ getHierarchy(modelId: string, type: HierarchyType, options?: HierarchyOptions): Promise<EntityInfo[]>;
    /** @deprecated */ query(query: Query): Promise<Query>;
    /** @deprecated */ setVisibility(param: { modelId?: string; entityIds?: number[]; visible: boolean; }): Promise<boolean[]>;
    /** @deprecated */ resetVisibility(modelId?: string): Promise<void>;
    /** @deprecated */ getVisibleEntityIds(modelId: string, visible: boolean): Promise<number[]>;
    /** @deprecated */ setMaterial(param: { modelId?: string; entityIds?: number[]; material: Material;}): Promise<boolean[]>;
    /** @deprecated */ resetMaterial(modelId?: string, entityIds?: number[]): Promise<void>;
    /** @deprecated */ resetPickPriority(modelId?: string): Promise<void>;
    /** @deprecated */ setPickPriority({ modelId, entityIds, pickPriority }: { modelId?: string; entityIds?: number[]; pickPriority: TrimbimPickPriority; }): Promise<any>;
    /** @deprecated */ getEntityIds(modelId: string, guids: string[]): Promise<number[]>;
    /** @deprecated */ getPropertySetNames(modelId: string): Promise<string[]>;
    /** @deprecated */ getPropertyDefinitions(modelId: string, propertySetName: string): Promise<PropertyDefinition[]>;
    /** @deprecated */ getPropertyValues(modelId: string, propertyName: string): Promise<any[]>;
    /** @deprecated */ getEntityIdsByQuery(modelId: string, conditions: any): Promise<number[]>;
    /** @deprecated */ getEntities(modelId: string, entityIds: number[]): Promise<Entity[]>;
    /** @deprecated */ getEntityInfo(modelId: string, entityId: number): Promise<EntityInfo>;
    /** @deprecated */ transform(modelId: string, matrix: Matrix4): void;
}

