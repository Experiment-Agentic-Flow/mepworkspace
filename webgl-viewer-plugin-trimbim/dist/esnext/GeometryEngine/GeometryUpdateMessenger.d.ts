import { IAdd, IRemove, ISetBatchState, IUpdateFinished } from "../Model/ModelBuilderTypes";
export declare class GeometryUpdateMessenger {
    private modelId;
    private actions;
    private intervalId;
    constructor(modelId: string);
    send(action: IAdd | IRemove | ISetBatchState | IUpdateFinished): void;
    private update;
    dispose(): void;
}
