import { DisplayGroup } from "@technology/webgl-viewer/dist/esnext/Rendering/DisplayGroup";
import {Box3, Matrix4} from "three";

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
    visible: DisplayGroup[];
    selected: DisplayGroup[];
    hovered?: DisplayGroup[];
    customMaterialIds: Map<number, DisplayGroup[]>;
}

export interface IUserData {
    id?: number | string;
    entityId?: number;
    clusterId?: string;
}

export const enum ActionType {
    ADD_BATCH,
    REMOVE_BATCH,
    SET_BATCH_STATE,
    UPDATE_FINISHED
}

export const enum ObjectType {
    MESH,
    LINE,
    POINT,
    ATTENUATED_POINT
}
