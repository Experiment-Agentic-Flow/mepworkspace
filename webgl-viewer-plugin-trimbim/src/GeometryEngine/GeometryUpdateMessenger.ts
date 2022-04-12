import {
    ActionType,
    AddGeometryBatchAction,
    IUpdateFinished,
    RemoveGeometryBatchAction,
    SetBatchStateAction
} from "../Model/ModelBuilderTypes";
import {MessageType, UpdateGeometryMessage} from "./WorkerMessages";
import {AbstractWorkerMessenger} from "./AbstractWorkerMessenger";

export class GeometryUpdateMessenger {
    private actions: Array<AddGeometryBatchAction | RemoveGeometryBatchAction | SetBatchStateAction | IUpdateFinished> = [];
    private intervalId: any;

    constructor(private modelId: string, private messenger: AbstractWorkerMessenger) {
        this.intervalId = setInterval(() => this.update(), 50);
    }

    send(action: AddGeometryBatchAction | RemoveGeometryBatchAction | SetBatchStateAction | IUpdateFinished): void {
        this.actions.push(action);
        if (this.actions.length > 20) this.update();
    }

    private update(): void {
        if (this.actions.length === 0) return;

        const message = {
            type: MessageType.UPDATE_GEOMETRY,
            modelId: this.modelId,
            actions: this.actions
        } as UpdateGeometryMessage;
        this.actions = [];

        this.messenger.request(message, GeometryUpdateMessenger.getTransferables(message));
    }

    static getTransferables(message: UpdateGeometryMessage): Transferable[] {
        const transfer: Transferable[] = [];
        for (const action of message.actions) {
            if (action.actionType === ActionType.ADD_BATCH) {
                const a = action as AddGeometryBatchAction;
                if (a.positions) transfer.push(a.positions.buffer);
                if (a.indices) transfer.push(a.indices.buffer);
                if (a.normals) transfer.push(a.normals.buffer);
                if (a.uvs) transfer.push(a.uvs.buffer);
                if (a.pointUvs) transfer.push(a.pointUvs.buffer);
                if (a.pointSizes) transfer.push(a.pointSizes.buffer);
                if (a.ids) transfer.push(a.ids.buffer);
            }
        }
        return transfer;
    }

    removePendingUpdateFinishedAction(): void {
        this.actions = this.actions.filter(a => a.actionType !== ActionType.UPDATE_FINISHED);
    }

    dispose(): void {
        clearInterval(this.intervalId);
    }
}
