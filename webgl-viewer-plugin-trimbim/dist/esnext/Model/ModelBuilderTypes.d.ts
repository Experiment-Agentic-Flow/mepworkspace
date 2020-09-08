import { DisplayGroup } from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/DisplayGroup";
import { Trimble } from "../TrimBim_generated";
import { Material, TextStyle } from "../interfaces";
export interface GeometryUpdateAction {
    actionType: ActionType;
    modelId: string;
}
export interface IAdd extends GeometryUpdateAction {
    actionType: ActionType.ADD;
    objectType: ObjectType;
    batchId: number | string;
    state: BatchState;
    userData: IUserData;
    indices: Uint16Array | Uint8Array | Uint32Array;
    positions: Float32Array;
    normals: Int16Array;
    uvs: Float32Array;
    pointSizes: Float32Array;
    materialId: number;
    position: Float64Array;
    text?: string;
    textStyle?: TextStyle;
}
export interface IAddGrid extends IAdd {
    objectType: ObjectType.GRID;
    gridLabels: IText[];
}
export interface IRemove extends GeometryUpdateAction {
    actionType: ActionType.REMOVAL;
    batchId: number | string;
    userData: IUserData;
}
export interface ISetBatchState extends GeometryUpdateAction {
    actionType: ActionType.SET_BATCH_STATE;
    state: BatchState;
    batchId: number;
}
export interface IUpdateFinished extends GeometryUpdateAction {
    actionType: ActionType.UPDATE_FINISHED;
}
export interface BatchState {
    visible: DisplayGroup[];
    selected: DisplayGroup[];
    hovered?: DisplayGroup[];
}
export interface IUserData {
    id?: number | string;
    clusterId?: string;
}
export interface IText {
    position: Float64Array;
    text: string;
}
export declare const enum ActionType {
    REMOVAL = 0,
    ADD = 1,
    SET_BATCH_STATE = 2,
    UPDATE_FINISHED = 3
}
export declare const enum ObjectType {
    MESH = 0,
    LINE = 1,
    GRID = 2,
    POINT = 3,
    ATTENUATED_POINT = 4
}
export interface IMetaMaterial extends Material {
    color?: number;
    side?: Trimble.Technology.TrimBim.Fbs.Sidedness;
    opacity?: number;
    transparent?: boolean;
    image?: Int8Array | number;
}
