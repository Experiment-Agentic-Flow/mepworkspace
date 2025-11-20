import { GeometryObject3D, HoverableModel, Model, GeometryModel, SelectableModel, SnappedPickableModel, CollidableModel, AlignmentPickableModel, ClippableModel } from "@technology/web3d/dist/esnext/Model.js";
import { IMessage } from "../GeometryEngine/WorkerMessages.js";
import { Api } from "@technology/web3d/dist/esnext/Api.js";
import { Box3, Matrix4, Object3D, Ray, Vector3 } from "three";
import { IIntersection } from "@technology/web3d/dist/esnext/Picker/IIntersection.js";
import { Caster } from "@technology/web3d/dist/esnext/Picker/Caster.js";
import { TrimbimWorkerMessenger } from "../GeometryEngine/TrimbimWorkerMessenger.js";
import { DwgXref, Entity, EntityGeometry, HierarchyType, IMetaMaterial, Product, PropertyAggregation, PropertyDefinition, PropertySet, TrimbimGeometryType, TrimbimLoadOptions, TrimbimPickPriority, TrimbimSettings, MapConversion } from "../public-interfaces.js";
import { ModelBuilder } from "./ModelBuilder.js";
import { PointerInput } from "@technology/web3d/dist/esnext/InputHandler.js";
import { TrimbimWorkerProtocol } from "./TrimbimWorkerProtocol.js";
import { Geometry, SnapType } from "@technology/web3d/dist/esnext/common.js";
import { Collision } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
export declare class TrimbimModel extends Model implements TrimbimWorkerProtocol, SelectableModel, HoverableModel, SnappedPickableModel, AlignmentPickableModel, CollidableModel, ClippableModel, GeometryModel {
    #private;
    readonly isSelectable = true;
    readonly isCollidable = true;
    get pauseGeometryUpdate(): boolean;
    set pauseGeometryUpdate(value: boolean);
    constructor(name: string, api: Api, modelBuilder: ModelBuilder, settings: TrimbimSettings, messenger: TrimbimWorkerMessenger, trimbimModels: Map<string, TrimbimModel>);
    load(buffer: ArrayBuffer | SharedArrayBuffer, loadOptions: TrimbimLoadOptions): Promise<void>;
    isLoading(): boolean;
    set clipping(clipping: boolean);
    getLayers(): Promise<string[]>;
    findEntityLayers(entityIds: number[]): Promise<number[]>;
    setLayerVisibilities(layerIds: number[], visible: boolean): Promise<void>;
    getLayerVisibilities(layerIds: number[]): Promise<boolean[]>;
    /**
     * This method has memory and performance issues
     * @deprecated use findEntityLayers instead
     */
    findLayersByEntities(entityIds: number[]): Promise<string[]>;
    /**
     * This method has memory and performance issues
     * @deprecated use setLayerVisibilities instead
     */
    setLayerVisibility(layerName: string, visible: boolean): Promise<void>;
    /**
     * This method has memory and performance issues
     * @deprecated use getLayerVisibilities instead
     */
    getLayerVisibility(layerName: string): Promise<boolean>;
    transform(matrix: Matrix4): void;
    getBoundingBox(entityIds?: number[]): Promise<Box3>;
    expandBoundingBox(object: Object3D): void;
    getBoundingBoxes(entityIds?: number[]): Promise<Box3[]>;
    /**
     * @deprecated use getBoundingBoxesForConnectIdentifier for identifier calculations, or getBoundingBoxes for everything else
     */
    getUntransformedBoundingBoxes(entityIds?: number[]): Promise<Box3[]>;
    getBoundingBoxesForConnectIdentifier(entityIds?: number[]): Promise<Box3[]>;
    updateCamera: () => Promise<void>;
    onGeometryUpdateFinished(): void;
    _setSelection(entityIds: number[]): Promise<void>;
    getSelection(): Promise<number[]>;
    pick(caster: Caster): Promise<IIntersection>;
    pickSnapped(caster: Caster, snapTypes: SnapType[]): Promise<IIntersection[]>;
    pickFollowLine(entityId: number, ray: Ray, originInstanceId?: number): Promise<IIntersection | undefined>;
    areaPick(caster: Caster, containedOnly: boolean): Promise<IIntersection>;
    setHoveredFromEvent(event: PointerInput): void;
    setHovered(entityIds: number[] | undefined): Promise<void>;
    setVisibility(entityIds: number[] | undefined, visible: boolean): Promise<void>;
    getVisibility(entityIds: number[]): Promise<boolean[]>;
    /**
     * Get list of visible entities, takes hierarchical and self visibility into account, does not take layer visibility into account
     * @param visible
     * @param hierarchical @deprecated, doesnt do anything
     */
    getVisibleEntityIds(visible: boolean, hierarchical?: boolean): Promise<number[]>;
    resetVisibility(): Promise<void>;
    setSelfVisibility(entityIds: number[] | undefined, visible: boolean): Promise<void>;
    getSelfVisibility(entityIds: number[]): Promise<boolean[]>;
    resetSelfVisibility(): Promise<void>;
    setCustomMaterial(entityIds: number[] | undefined, customMaterial: IMetaMaterial): Promise<void>;
    resetCustomMaterials(entityIds?: number[]): Promise<void>;
    getCustomMaterials(entityIds?: number[]): Promise<IMetaMaterial[]>;
    getCustomMaterialEntityIds(): Promise<number[]>;
    setPickPriority(entityIds: number[] | undefined, pickPriority: TrimbimPickPriority): Promise<void>;
    getPickPriorities(entityIds?: number[]): Promise<TrimbimPickPriority[]>;
    resetPickPriority(): Promise<void>;
    getEntityIdsByPickPriority(pickPriority: TrimbimPickPriority, hierarchical?: boolean): Promise<number[]>;
    getHierarchyRoots(hierarchyType?: HierarchyType): Promise<number[]>;
    getHierarchyOrphans(entityIds: number[], hierarchyType?: HierarchyType): Promise<number[]>;
    getEntityIdsWithGeometry(): Promise<number[]>;
    /**
     * Retreives hierarchy parents of given children
     * @param entityIds - child ids
     * @param hierarchyType - limit parents to this hierarchy type
     * @param recursive, (default false) if false only direct parents are returned, otherwise returns all parents up to hierarchy roots
     * @param containedOnly, (default false) if false the parent will be returned when atleast one child is given in entityIds, otherwise parent is returned only when all its children are
     */
    getHierarchyParents(entityIds: number[], hierarchyType?: HierarchyType, recursive?: boolean, containedOnly?: boolean): Promise<number[]>;
    /**
     * Retreives hierarchy children of given parents
     * @param entityIds - parents ids
     * @param hierarchyType - limit children to this hierarchy type
     * @param recursive, (default false) if false only direct children are returned, otherwise returns tho whole tree or children
     */
    getHierarchyChildren(entityIds: number[], hierarchyType?: HierarchyType, recursive?: boolean): Promise<number[]>;
    guidsToEntityIds(guids: string[]): Promise<number[]>;
    getPropertySetNames(): Promise<string[]>;
    getPropertyDefinitions(setName: string): Promise<PropertyDefinition[]>;
    getPropertyValues(propertyName: string): Promise<Array<string | number | bigint>>;
    aggregateProperties(entityIds: number[], aggregations: PropertyAggregation[]): Promise<PropertyAggregation[]>;
    getEntitiesLength(): Promise<number>;
    getEntities(entityIds?: number[]): Promise<Entity[]>;
    getProducts(entityIds: number[]): Promise<Product[]>;
    getProperties(entityId: number): Promise<PropertySet[]>;
    getXRefs(): Promise<DwgXref[]>;
    getGridTags(entityId: number): Promise<string[]>;
    getMapConversions(): Promise<MapConversion[]>;
    /**
     * A more general method that returns the geometry of an array of entities has been created to replace this
     * @deprecated use getGeometry instead
     */
    getEntityGeometry(entityId: number): Promise<EntityGeometry[]>;
    getGeometry(entityIds: number[]): Promise<Geometry[][]>;
    findEntitiesByProperty(propertySetNameMatch: string | RegExp | undefined, propertyNameMatch: string | RegExp | undefined, valueMatch: string | RegExp | number | bigint | undefined): Promise<number[]>;
    findEntitiesByGeometryType(geometryType: TrimbimGeometryType): Promise<number[]>;
    findEntitiesByClass(entityClass: string): Promise<number[]>;
    findEntitiesByLayer(layerName: string): Promise<number[]>;
    processMessage(message: IMessage): Promise<void>;
    _clearSelection(): Promise<void>;
    /**
     * @experimental feature, do not use in production
     */
    setEntityTransform(entityId: number, transform: Matrix4): Promise<void>;
    /**
     * Creates a copy of model file buffer, including modifications
     */
    getBuffer(): Promise<ArrayBuffer | SharedArrayBuffer>;
    dispose(): Promise<void>;
    _addBatch(batchObject: GeometryObject3D): void;
    _getBatch(batchId: number): GeometryObject3D;
    _removeBatch(batchId: number): void;
    /**
     * @experimental feature, do not use in production
     */
    undo(): Promise<void>;
    /**
     * @experimental feature, do not use in production
     */
    redo(): Promise<void>;
    private createCollisionArray;
    requestCollision: (collisionId: number, position: Vector3, displacement: Vector3, capsuleHeight: number, capsuleWidth: number) => void;
    pollCollision(output: Collision): number;
    collideRay: (position: Vector3, direction: Vector3) => Promise<boolean>;
}
