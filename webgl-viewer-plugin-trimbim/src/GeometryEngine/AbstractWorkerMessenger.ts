import {IMessage} from "./WorkerMessages";

export abstract class AbstractWorkerMessenger {
    protected nextMessageId: number = 0;
    protected callbacks: Map<number, (response: any) => void> = new Map();

    protected constructor(private onRequest: (message: IMessage) => void) {
    }

    protected abstract getPort(message: IMessage): Promise<MessagePort>;

    protected setupPort(port: MessagePort): void {
        port.onmessage = this.processMessage;
    }

    request<T>(request: T & IMessage, transfer?: Transferable[]): Promise<T & IMessage> {
        request.messageId = this.nextMessageId++;

        return new Promise(async (resolve, reject) => {
            this.callbacks.set(request.messageId, (response: T & IMessage) => {
                if (response.error)
                    reject(response.error);
                else
                    resolve(response);
            });
            const port = await this.getPort(request);
            port.postMessage(request, transfer);
        });
    }

    protected processMessage = (e: MessageEvent) => {
        if (e.data.isResponse)
            this.processResponse(e.data);
        else
            this.processRequest(e.data);
    }

    protected processResponse(message: IMessage): void {
        const callback = this.callbacks.get(message.messageId);
        this.callbacks.delete(message.messageId);
        callback(message);
    }

    protected async processRequest(message: IMessage): Promise<void> {
        try {
            await this.onRequest(message);
        }
        catch (e) {
            console.error(e);
            message.error = e.toString();
        }
        message.isResponse = true;
        (await this.getPort(message)).postMessage(message);
    }
}
