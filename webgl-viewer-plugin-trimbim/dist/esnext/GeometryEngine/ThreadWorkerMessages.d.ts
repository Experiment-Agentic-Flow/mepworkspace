import * as interfaces from "../interfaces";
import { UUID } from "../UUID";
import { IAdd, IRemove, IMetaMaterial, ISetBatchState, IUpdateFinished } from "../Model/ModelBuilderTypes";
import { Plane, Box3, Frustum, Vector3, Ray } from "./ThreeMath";
import { PropertySet, Query, TrimbimPickPriority, TrimbimSettings } from "../interfaces";
import { flatbuffers } from "flatbuffers";
import { PropertyAggregation } from "../interfaces";
import { Hit } from "./HitPoint";
import { SnapType } from "@technology/webgl-viewer/dist/esnext/Viewer/Picker/IIntersection";
export interface IMessage {
    type: MessageType;
    messageId?: number;
    error?: string;
    modelId: string;
}
export declare class Hierarchy {
    products?: Map<number, Product>;
    entities?: Map<number, Entity>;
    propertySets?: Map<number, PropertySet>;
    hierarchy: EntityInfo[];
}
export declare class EntityInfo implements interfaces.EntityInfo {
    id: number;
    productId?: number;
    propertySetIds?: number[];
    children?: EntityInfo[];
}
export interface Product {
    name: string;
    description: string;
    objectType: string;
}
export declare class Entity implements interfaces.Entity {
    id: number;
    identifierType: interfaces.IdentifierType;
    identifier: string | UUID | number[];
    class: string;
}
export interface ILoadMessage extends IMessage {
    type: MessageType.LOAD;
    buffer: ArrayBuffer;
    boundingBox?: Box3;
}
export interface IUnloadMessage extends IMessage {
    type: MessageType.UNLOAD;
}
export interface IGetEntitiesMessage extends IMessage {
    type: MessageType.ENTITY_GETENTITIESFROMIDS;
    entityIds: number[];
    entities?: Entity[];
}
export interface IGetEntityInfoMessage extends IMessage {
    type: MessageType.ENTITY_GETINFO;
    id: number;
    entity?: Entity;
    properties?: PropertySet[];
    product?: Product;
    hierarchyType: interfaces.HierarchyType;
}
export interface IGetPropertySetNamesMessage extends IMessage {
    type: MessageType.PROPERTY_GETSETNAMES;
    names?: string[];
}
export interface IGetPropertyDefinitionsMessage extends IMessage {
    type: MessageType.PROPERTY_GETPROPERTYDEFINITIONS;
    setName: string;
    properties?: interfaces.PropertyDefinition[];
}
export interface IGetPropertyValuesMessage extends IMessage {
    type: MessageType.PROPERTY_GETPROPERTYVALUES;
    propertyName: string;
    properties?: Array<string | number | flatbuffers.Long>;
}
export interface IFilterEntitiesMessage extends IMessage {
    type: MessageType.ENTITY_FILTER;
    conditions: any;
    entities?: number[];
}
export interface IQueryPageMessage extends IMessage {
    type: MessageType.QUERYPAGE;
    streamId: number;
    page: number;
    pageSize: number;
    data?: Array<Array<{
        [name: string]: (string | number);
    }>>;
}
export interface IGuidsToEntityIdsMessage extends IMessage {
    type: MessageType.GUIDS_TO_ENTITYIDS;
    guids: string[];
    entityIds?: number[];
}
export interface IGetHierarchyMessage extends IMessage {
    type: MessageType.ENTITY_GETHIERARCHY;
    hierarchyType: interfaces.HierarchyType;
    options?: any;
    hierarchy?: Hierarchy;
}
export interface IGetHierarchyTreeMessage extends IMessage {
    type: MessageType.ENTITY_GETHIERARCHYTREE;
    hierarchyType: interfaces.HierarchyType;
    entityIds: number[];
    parentIds?: number[];
    childrenIds?: number[];
}
export interface ICameraUpdateMessage extends IMessage {
    type: MessageType.CAMERA_UPDATE;
    frustum: Frustum;
    position: Vector3;
}
export declare const enum StateType {
    MATERIAL = 0,
    VISIBILITY = 1,
    SELECTION = 2,
    HOVER = 3,
    PICK_PRIORITY = 4
}
export interface IModifyStateMessage extends IMessage {
    type: MessageType.MODIFY_STATE;
    stateType: StateType;
    entityIds: number[];
    material?: IMetaMaterial;
    visible?: boolean;
    pickPriority?: interfaces.TrimbimPickPriority;
}
export interface IResetStateMessage extends IMessage {
    type: MessageType.RESET_STATE;
    stateType: StateType;
    entityIds?: number[];
}
export interface IGetBoundingBoxesMessage extends IMessage {
    type: MessageType.GET_BOUNDINGBOXES;
    entityIdGroups: number[][];
    boundingBoxes?: Box3[];
}
export interface UpdateGeometryMessage extends IMessage {
    type: MessageType.UPDATE_GEOMETRY;
    actions: Array<IAdd | IRemove | ISetBatchState | IUpdateFinished>;
}
export interface ISettingsMessage extends IMessage {
    type: MessageType.SETTINGS;
    settings: TrimbimSettings;
}
export interface IPickMessage extends IMessage {
    type: MessageType.PICK;
    ray: Ray;
    frustum: Frustum;
    snapTypes?: SnapType[];
    clipPlanes: Plane[];
    hits?: Hit[];
    childrenEntityIds?: number[];
}
export interface ITrimbimMaterialsMessage extends IMessage {
    type: MessageType.UPDATE_MATERIAL;
    materials: IMetaMaterial[];
}
export interface IGetMaterialsMessage extends IMessage {
    type: MessageType.GET_MATERIALS;
    entityIds: number[];
    materials?: IMetaMaterial[];
}
export interface IQueryMessage extends IMessage {
    type: MessageType.QUERY;
    query: Query;
}
export interface IGetByStateMessage extends IMessage {
    type: MessageType.GET_BY_STATE;
    visible?: boolean;
    pickPriority?: TrimbimPickPriority;
    entityIds?: number[];
}
export interface AggregatePropertiesMessage extends IMessage {
    type: MessageType.AGGREGATE_PROPERTIES;
    entityIds: number[];
    aggregations: PropertyAggregation[];
}
export declare const enum MessageType {
    UPDATE_GEOMETRY = 0,
    UPDATE_MATERIAL = 1,
    LOAD = 2,
    UNLOAD = 3,
    GET_MATERIALS = 4,
    CAMERA_UPDATE = 5,
    GET_BOUNDINGBOXES = 6,
    MODIFY_STATE = 7,
    RESET_STATE = 8,
    PICK = 9,
    SETTINGS = 10,
    QUERY = 11,
    QUERYPAGE = 12,
    GET_BY_STATE = 13,
    PROPERTY_GETSETNAMES = 14,
    PROPERTY_GETPROPERTYDEFINITIONS = 15,
    ENTITY_FILTER = 16,
    PROPERTY_GETPROPERTYVALUES = 17,
    GUIDS_TO_ENTITYIDS = 18,
    ENTITY_GETHIERARCHY = 19,
    ENTITY_GETHIERARCHYTREE = 20,
    ENTITY_GETENTITIESFROMIDS = 21,
    ENTITY_GETINFO = 22,
    AGGREGATE_PROPERTIES = 23
}
