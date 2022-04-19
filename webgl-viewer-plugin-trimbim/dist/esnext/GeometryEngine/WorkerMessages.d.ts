import { GeometryUpdateAction } from "../Model/ModelBuilderTypes";
import { Box3, Frustum, Ray } from "three";
import { IMetaMaterial, PropertyAggregation, PropertyDefinition, WorkerCamera } from "../common";
import { Long } from "flatbuffers";
import { Hit } from "./HitPoint";
import { SnapType } from "@technology/webgl-viewer/dist/esnext/common";
import { TextureType } from "../TrimBim_generated";
export interface IMessage {
    type: MessageType;
    modelId: string;
    messageId?: number;
    isResponse?: boolean;
    error?: string;
}
export interface ILoadMessage extends IMessage {
    type: MessageType.LOAD;
    buffer: ArrayBuffer;
    editing: boolean;
    boundingBox?: Box3;
}
export interface IUnloadMessage extends IMessage {
    type: MessageType.UNLOAD;
}
export interface IGetPropertySetNamesMessage extends IMessage {
    type: MessageType.PROPERTY_GETSETNAMES;
    names?: string[];
}
export interface IGetPropertyDefinitionsMessage extends IMessage {
    type: MessageType.PROPERTY_GETPROPERTYDEFINITIONS;
    setName: string;
    properties?: PropertyDefinition[];
}
export interface IGetPropertyValuesMessage extends IMessage {
    type: MessageType.PROPERTY_GETPROPERTYVALUES;
    propertyName: string;
    properties?: Array<string | number | Long>;
}
export interface IGuidsToEntityIdsMessage extends IMessage {
    type: MessageType.GUIDS_TO_ENTITYIDS;
    guids: string[];
    entityIds?: number[];
}
export interface ICameraUpdateMessage extends IMessage {
    type: MessageType.CAMERA_UPDATE;
    camera: WorkerCamera;
}
export declare const enum StateType {
    MATERIAL = 0,
    VISIBILITY = 1,
    SELECTION = 2,
    HOVER = 3,
    PICK_PRIORITY = 4
}
export interface IGetBoundingBoxesMessage extends IMessage {
    type: MessageType.GET_BOUNDINGBOXES;
    entityIdGroups: number[][];
    boundingBoxes?: Box3[];
}
export interface UpdateGeometryMessage extends IMessage {
    type: MessageType.UPDATE_GEOMETRY;
    actions: GeometryUpdateAction[];
}
export interface IPickMessage extends IMessage {
    type: MessageType.PICK;
    ray: Ray;
    frustum: Frustum;
    frustumPickContainedOnly?: boolean;
    navigation: boolean;
    snapTypes?: SnapType[];
    hits?: Hit[];
    childrenEntityIds?: number[];
}
export interface ITextureMessage extends IMessage {
    type: MessageType.ADD_TEXTURE;
    textureId: number;
    image: Int8Array;
    imageFormat: TextureType;
    transparent?: boolean;
}
export interface ITextTextureMessage extends IMessage {
    type: MessageType.ADD_TEXT_TEXTURES;
    texts: string[];
    styles: FontStyle[];
    textureDesc?: TextTextureDescription[];
}
export interface FontStyle {
    font: string;
    size: number;
    underlined?: boolean;
}
export interface TextTextureDescription {
    textureId: number;
    width: number;
    height: number;
    pointUvs: number[];
}
export interface ITrimbimMaterialsMessage extends IMessage {
    type: MessageType.ADD_MATERIAL;
    materials: IMetaMaterial[];
}
export interface AggregatePropertiesMessage extends IMessage {
    type: MessageType.AGGREGATE_PROPERTIES;
    entityIds: number[];
    aggregations: PropertyAggregation[];
}
export interface ICallMessage extends IMessage {
    type: MessageType.CALL;
    methodName: string;
    args: any[];
    result: any;
}
export interface ErrorMessage extends IMessage {
    type: MessageType.ERROR;
    errorMessage: string;
    stackTrace: string;
}
export declare const enum MessageType {
    CALL = 0,
    ERROR = 1,
    UPDATE_GEOMETRY = 2,
    ADD_TEXTURE = 3,
    ADD_TEXT_TEXTURES = 4,
    ADD_MATERIAL = 5,
    LOAD = 6,
    UNLOAD = 7,
    CAMERA_UPDATE = 8,
    GET_BOUNDINGBOXES = 9,
    PICK = 10,
    PROPERTY_GETSETNAMES = 11,
    PROPERTY_GETPROPERTYDEFINITIONS = 12,
    PROPERTY_GETPROPERTYVALUES = 13,
    GUIDS_TO_ENTITYIDS = 14,
    AGGREGATE_PROPERTIES = 15
}
