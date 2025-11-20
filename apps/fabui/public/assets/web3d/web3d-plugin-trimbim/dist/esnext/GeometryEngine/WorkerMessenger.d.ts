import { AbstractWorkerMessenger } from "./AbstractWorkerMessenger.js";
import { IMessage } from "./WorkerMessages.js";
export declare class WorkerMessenger extends AbstractWorkerMessenger {
    private messagePort;
    constructor(messagePort: MessagePort, onRequest?: (message: IMessage) => Promise<void>);
    protected getPort(message: IMessage): Promise<MessagePort>;
}
