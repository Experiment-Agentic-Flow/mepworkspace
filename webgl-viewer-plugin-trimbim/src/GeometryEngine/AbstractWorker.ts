import {
    IMessage
} from "./WorkerMessages";
import {WorkerMessenger} from "./WorkerMessenger";

export class AbstractWorker {
    protected it = this as any as {[index: number]: any};
    protected messenger: WorkerMessenger;

    setPort(port: MessagePort): void {
        this.messenger = new WorkerMessenger(port, async (message: IMessage) => {
            const handler = this.it[message.type];
            if (handler)
                await handler(message);
            else
                console.warn("Handler not found for worker message type " + message.type);
        });
    }
}
