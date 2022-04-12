import { IMessage } from "./WorkerMessages";
import { AbstractWorkerMessenger } from "./AbstractWorkerMessenger";
export declare class TrimbimWorkerMessenger extends AbstractWorkerMessenger {
    private workerUrl;
    private workers;
    private modelIdsToWorker;
    private workersToPort;
    private dummy;
    constructor(workerUrl: Promise<string>, onRequest: (message: IMessage) => void);
    protected getPort(message: IMessage): Promise<MessagePort>;
    private createWorker;
    call(modelId: string, callerMethod: string, args: IArguments): Promise<any>;
}
