import {
    GeometryUpdateAction
} from "../Model/ModelBuilderTypes";
import {Box3, Frustum, Ray} from "three";
import {
    IMetaMaterial,
    PropertyAggregation,
    PropertyDefinition,
    WorkerCamera,
} from "../common";
import {Long} from "flatbuffers";
import {Hit} from "./HitPoint";
import {SnapType} from "@technology/webgl-viewer/dist/esnext/common";
import {TextureType} from "../TrimBim_generated";

export interface IMessage {
    type: MessageType;
    modelId: string;
    messageId?: number; // the request-response correlation identifier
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
    names?: string[]; // output
}

export interface IGetPropertyDefinitionsMessage extends IMessage {
    type: MessageType.PROPERTY_GETPROPERTYDEFINITIONS;
    setName: string; // input, setId
    properties?: PropertyDefinition[]; // output
}

export interface IGetPropertyValuesMessage extends IMessage {
    type: MessageType.PROPERTY_GETPROPERTYVALUES;
    propertyName: string;
    properties?: Array<string | number | Long>; // output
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

export const enum StateType {
    MATERIAL,
    VISIBILITY,
    SELECTION,
    HOVER,
    PICK_PRIORITY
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

export const enum MessageType {
    // TODO: most (all?) messages can be replaced with just CALL message
    CALL,

    ERROR,
    UPDATE_GEOMETRY,
    ADD_TEXTURE,
    ADD_TEXT_TEXTURES,
    ADD_MATERIAL,
    LOAD,
    UNLOAD,
    CAMERA_UPDATE,
    GET_BOUNDINGBOXES,
    PICK,

    // TODO: rework the data query logic, all these messages can be optimized to 1-2 messge types
    PROPERTY_GETSETNAMES,
    PROPERTY_GETPROPERTYDEFINITIONS,
    PROPERTY_GETPROPERTYVALUES,
    GUIDS_TO_ENTITYIDS,
    AGGREGATE_PROPERTIES
}
