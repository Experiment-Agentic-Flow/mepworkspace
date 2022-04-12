import { AbstractWorkerMessenger } from "./AbstractWorkerMessenger";
import { IMessage } from "./WorkerMessages";
export declare class WorkerMessenger extends AbstractWorkerMessenger {
    private messagePort;
    constructor(messagePort: MessagePort, onRequest?: (message: IMessage) => Promise<void>);
    protected getPort(message: IMessage): Promise<MessagePort>;
}
