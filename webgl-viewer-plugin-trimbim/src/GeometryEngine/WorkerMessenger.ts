import {AbstractWorkerMessenger} from "./AbstractWorkerMessenger";
import {IMessage} from "./WorkerMessages";

export class WorkerMessenger extends AbstractWorkerMessenger {
    constructor(private messagePort: MessagePort, onRequest?: (message: IMessage) => Promise<void>) {
        super(onRequest);
        this.setupPort(messagePort);
    }

    protected async getPort(message: IMessage): Promise<MessagePort> {
        return this.messagePort;
    }
}
