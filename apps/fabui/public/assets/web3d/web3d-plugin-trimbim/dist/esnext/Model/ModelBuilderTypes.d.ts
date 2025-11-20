import { TypedRanges } from "@technology/web3d/dist/esnext/Rendering/DisplayGroup.js";
import { Box3, Matrix4 } from "three";
export interface GeometryUpdateAction {
    actionType: ActionType;
    modelId: string;
}
export interface AddGeometryAction extends GeometryUpdateAction {
    objectType: ObjectType;
    indices: Uint16Array | Uint8Array | Uint32Array;
    positions: Float32Array;
    normals: Int16Array;
    uvs: Float32Array;
    pointUvs: Float32Array;
    pointSizes: Float32Array;
    ids?: Float32Array;
    materialId: number;
    textureId: number;
    boundingBox: Box3;
    lodLevel: number;
}
export interface AddGeometryBatchAction extends AddGeometryAction {
    actionType: ActionType.ADD_BATCH;
    batchId: number;
    state: BatchState;
    userData: IUserData;
    transform: Matrix4;
}
export interface RemoveGeometryBatchAction extends GeometryUpdateAction {
    actionType: ActionType.REMOVE_BATCH;
    batchId: number;
    userData: IUserData;
}
export interface SetBatchStateAction extends GeometryUpdateAction {
    actionType: ActionType.SET_BATCH_STATE;
    state: BatchState;
    batchId: number;
    objectType: ObjectType;
    materialId: number;
    textureId: number;
    lodLevel: number;
}
export type GeometryBatchAction = AddGeometryBatchAction | RemoveGeometryBatchAction | SetBatchStateAction;
export interface IUpdateFinished extends GeometryUpdateAction {
    actionType: ActionType.UPDATE_FINISHED;
}
export interface BatchState {
    visible: TypedRanges;
    selected: TypedRanges;
    hovered: TypedRanges;
    customMaterialRanges: TypedRanges;
    customMaterialIds: Uint16Array;
}
export interface IUserData {
    id?: number | string;
    entityId?: number;
    clusterId?: string;
}
export declare const enum ActionType {
    ADD_BATCH = 0,
    REMOVE_BATCH = 1,
    SET_BATCH_STATE = 2,
    UPDATE_FINISHED = 3
}
export declare const enum ObjectType {
    MESH = 0,
    LINE = 1,
    POINT = 2,
    ATTENUATED_POINT = 3
}
