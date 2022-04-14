import {Matrix4, Ray} from "three";
import {
    DwgXref,
    Entity,
    HierarchyType,
    IMetaMaterial,
    Product,
    PropertySet,
    TrimbimGeometryType,
    TrimbimPickPriority
} from "../common";
import {Hit} from "../GeometryEngine/HitPoint";

export interface TrimbimWorkerProtocol {
    setSelection(entityIds: number[]): void | Promise<void>;
    setCustomMaterial(entityIds: number[], customMaterial: IMetaMaterial): void | Promise<void>;
    getCustomMaterials(entityIds: number[]): IMetaMaterial[] | Promise<IMetaMaterial[]>;
    getCustomMaterialEntityIds(): number[] | Promise<number[]>;
    setVisibility(entityIds: number[], visible: boolean): void | Promise<void>;
    setHovered(entityIds: number[]): void | Promise<void>;
    setPickPriority(entityIds: number[], pickPriority: TrimbimPickPriority): void | Promise<void>;
    getEntityIdsWithGeometry(): number[] | Promise<number[]>;

    getEntitiesLength(): number | Promise<number>;
    getEntities(entityIds?: number[]): Entity[] | Promise<Entity[]>;
    getProducts(entityIds: number[]): Product[] | Promise<Product[]>;
    getProperties(entityId: number): PropertySet[] | Promise<PropertySet[]>;
    getXRefs(): DwgXref[] | Promise<DwgXref[]>;
    getGridTags(entityId: number): string[] | Promise<string[]>;

    findEntitiesByClass(entityClass: string): number[] | Promise<number[]>;
    findEntitiesByProperty(propertyName: string | RegExp, propertyValue: string | RegExp): number[] | Promise<number[]>;
    findEntitiesByGeometryType(geometryType: TrimbimGeometryType): number[] | Promise<number[]>;
    findEntitiesByLayer(layerName: string): number[] | Promise<number[]>;

    resetCustomMaterials(entityIds: number[]): void | Promise<void>;
    clearSelection(): void | Promise<void>;
    resetVisibility(): void | Promise<void>;
    resetPickPriority(): void | Promise<void>;

    getLayers(): string[] | Promise<string[]>;
    findLayersByEntities(entityIds: number[]): string[] | Promise<string[]>;
    setLayerVisibility(layerName: string, visible: boolean): void | Promise<void>;
    getLayerVisibility(layerName: string): boolean | Promise<boolean>;
    getVisibleEntityIds(visible: boolean, hierarchical?: boolean): number[] | Promise<number[]>;
    getEntityIdsByPickPriority(pickPriority: TrimbimPickPriority, hierarchical?: boolean): number[] | Promise<number[]>;

    getBuffer(): ArrayBuffer | Promise<ArrayBuffer>;
    setEntityTransform(entityId: number, transform: Matrix4): void | Promise<void>;

    getHierarchyRoots(hierarchyType?: HierarchyType): number[] | Promise<number[]>;
    getHierarchyOrphans(entityIds: number[], hierarchyType?: HierarchyType): number[] | Promise<number[]>;
    getHierarchyParents(entityIds: number[], hierarchyType?: HierarchyType, recursive?: boolean, containedOnly?: boolean): number[] | Promise<number[]>;
    getHierarchyChildren(entityIds: number[], recursive?: boolean): number[] | Promise<number[]>;

    pickOnLine(entityId: number, ray: Ray): Hit | Promise<Hit>;
}
