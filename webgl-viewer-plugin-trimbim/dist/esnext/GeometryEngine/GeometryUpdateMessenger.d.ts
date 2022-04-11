import { AddGeometryBatchAction, IUpdateFinished, RemoveGeometryBatchAction, SetBatchStateAction } from "../Model/ModelBuilderTypes";
import { UpdateGeometryMessage } from "./WorkerMessages";
import { AbstractWorkerMessenger } from "./AbstractWorkerMessenger";
export declare class GeometryUpdateMessenger {
    private modelId;
    private messenger;
    private actions;
    private intervalId;
    constructor(modelId: string, messenger: AbstractWorkerMessenger);
    send(action: AddGeometryBatchAction | RemoveGeometryBatchAction | SetBatchStateAction | IUpdateFinished): void;
    private update;
    static getTransferables(message: UpdateGeometryMessage): Transferable[];
    removePendingUpdateFinishedAction(): void;
    dispose(): void;
}
