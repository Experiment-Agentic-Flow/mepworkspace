import { GeometryObject3D, HoverableModel, Model, SelectableModel, SnappedPickableModel } from "@technology/webgl-viewer/dist/esnext/Model";
import { IMessage, ITextTextureMessage, ITextureMessage, ITrimbimMaterialsMessage } from "../GeometryEngine/WorkerMessages";
import { Api } from "@technology/webgl-viewer/dist/esnext/Api";
import { Box3, Matrix4, Object3D, Ray } from "three";
import { IIntersection } from "@technology/webgl-viewer/dist/esnext/Picker/IIntersection";
import { Caster } from "@technology/webgl-viewer/dist/esnext/Picker/Caster";
import { TrimbimWorkerMessenger } from "../GeometryEngine/TrimbimWorkerMessenger";
import { DwgXref, Entity, HierarchyType, IMetaMaterial, Product, PropertyAggregation, PropertyDefinition, PropertySet, TrimbimGeometryType, TrimbimPickPriority, TrimbimSettings } from "../common";
import { ModelBuilder } from "./ModelBuilder";
import { PointerInput } from "@technology/webgl-viewer/dist/esnext/InputHandler";
import { Long } from "flatbuffers";
import { ClipPlaneTool } from "../Tools/ClipPlaneTool";
import { Hit } from "../GeometryEngine/HitPoint";
import { TrimbimWorkerProtocol } from "./TrimbimWorkerProtocol";
import { SnapType } from "@technology/webgl-viewer/dist/esnext/common";
export declare class TrimbimModel extends Model implements TrimbimWorkerProtocol, SelectableModel, HoverableModel, SnappedPickableModel {
    #private;
    private _api;
    private _modelBuilder;
    private _clipPlaneTool;
    private _settings;
    protected _messenger: TrimbimWorkerMessenger;
    private _trimbimModels;
    private readonly _inverseTransform;
    _batches: Map<string | number, GeometryObject3D>;
    private _updatingGeometry;
    private _loaded;
    readonly isSelectable = true;
    private transformedRay;
    private transformedFrustum;
    private _clipping;
    private _pauseGeometryUpdate;
    get pauseGeometryUpdate(): boolean;
    set pauseGeometryUpdate(value: boolean);
    constructor(name: string, _api: Api, _modelBuilder: ModelBuilder, _clipPlaneTool: ClipPlaneTool, _settings: TrimbimSettings, _messenger: TrimbimWorkerMessenger, _trimbimModels: Map<string, TrimbimModel>);
    load(buffer: ArrayBuffer, editing: boolean): Promise<void>;
    isLoading(): boolean;
    set clipping(clipping: boolean);
    getLayers(): Promise<string[]>;
    findLayersByEntities(entityIds: number[]): Promise<string[]>;
    setLayerVisibility(layerName: string, visible: boolean): Promise<void>;
    getLayerVisibility(layerName: string): Promise<boolean>;
    transform(matrix: Matrix4): void;
    getBoundingBox(entityIds?: number[]): Promise<Box3>;
    expandBoundingBox(object: Object3D): void;
    getBoundingBoxes(entityIds?: number[]): Promise<Box3[]>;
    getUntransformedBoundingBoxes(entityIds?: number[]): Promise<Box3[]>;
    updateCamera: () => Promise<void>;
    onGeometryUpdateFinished(): void;
    setSelection(entityIds: number[]): Promise<void>;
    private toIntersection;
    private createPickMessage;
    pick(caster: Caster): Promise<IIntersection>;
    pickSnapped(caster: Caster, snapTypes: SnapType[]): Promise<IIntersection[]>;
    private pickOnLineBusy;
    pickOnLine(entityId: number, ray: Ray): Promise<Hit>;
    areaPick(caster: Caster, containedOnly: boolean): Promise<IIntersection>;
    setHoveredFromEvent(event: PointerInput): void;
    setHovered(entityIds: number[]): Promise<void>;
    setVisibility(entityIds: number[], visible: boolean): Promise<void>;
    getVisibleEntityIds(visible: boolean, hierarchical?: boolean): Promise<number[]>;
    resetVisibility(): Promise<void>;
    setCustomMaterial(entityIds: number[], customMaterial: IMetaMaterial): Promise<void>;
    resetCustomMaterials(entityIds?: number[]): Promise<void>;
    getCustomMaterials(entityIds?: number[]): Promise<IMetaMaterial[]>;
    getCustomMaterialEntityIds(): Promise<number[]>;
    setPickPriority(entityIds: number[], pickPriority: TrimbimPickPriority): Promise<void>;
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
     * @param recursive, (default false) if false only direct children are returned, otherwise returns tho whole tree or children
     */
    getHierarchyChildren(entityIds: number[], recursive?: boolean): Promise<number[]>;
    guidsToEntityIds(guids: string[]): Promise<number[]>;
    getPropertySetNames(): Promise<string[]>;
    getPropertyDefinitions(setName: string): Promise<PropertyDefinition[]>;
    getPropertyValues(propertyName: string): Promise<Array<string | number | Long>>;
    aggregateProperties(entityIds: number[], aggregations: PropertyAggregation[]): Promise<PropertyAggregation[]>;
    getEntitiesLength(): Promise<number>;
    getEntities(entityIds?: number[]): Promise<Entity[]>;
    getProducts(entityIds: number[]): Promise<Product[]>;
    getProperties(entityId: number): Promise<PropertySet[]>;
    getXRefs(): Promise<DwgXref[]>;
    getGridTags(entityId: number): Promise<string[]>;
    findEntitiesByProperty(propertyName: string | RegExp, propertyValue: string | RegExp | number): Promise<number[]>;
    findEntitiesByGeometryType(geometryType: TrimbimGeometryType): Promise<number[]>;
    findEntitiesByClass(entityClass: string): Promise<number[]>;
    findEntitiesByLayer(layerName: string): Promise<number[]>;
    processMessage(message: IMessage): Promise<void>;
    addMaterial(message: ITrimbimMaterialsMessage): void;
    addTexture(message: ITextureMessage): Promise<void>;
    addTextTextures(message: ITextTextureMessage): void;
    private _loadFromBuffer;
    clearSelection(): Promise<void>;
    setEntityTransform(entityId: number, transform: Matrix4): Promise<void>;
    /**
     * Creates a copy of model file buffer, including modifications
     */
    getBuffer(): Promise<ArrayBuffer>;
    dispose(): Promise<void>;
}
