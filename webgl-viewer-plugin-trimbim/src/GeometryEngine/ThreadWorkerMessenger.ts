import { IMessage } from "./ThreadWorkerMessages";
import { Analytics } from "@technology/webgl-viewer/dist/esnext/Viewer/Analytics";

export class ThreadWorkerMessenger {
    private nextMessageId: number;
    private callbacks: Map<number, any>;

    constructor(private worker: Worker, private analytics: Analytics, onMessage: (d: any) => void) {
        this.nextMessageId = 0;
        this.callbacks = new Map();
        worker.addEventListener("message", this.onMessage(onMessage));
    }

    request<T>(request: T & IMessage, transfer?: Transferable[]): Promise<T & IMessage> {
        request.messageId = this.nextMessageId++;

        return new Promise((resolve, reject) => {
            this.callbacks.set(request.messageId, (response: T & IMessage) => {
                if (response.error) {
                    this.analytics.logError(response.error);
                    return reject(new Error(response.error));
                }
                resolve(response);
            });

            this.worker.postMessage(request, transfer);
        });
    }

    private onMessage = (callback: (data: any) => void) => (e: MessageEvent) => {
        if (e.data.messageId !== undefined)
            this.responseHandler(e.data);
        else
            callback(e.data);
    };

    private responseHandler = (message: IMessage) => {
        const callback = this.callbacks.get(message.messageId);
        this.callbacks.delete(message.messageId);
        callback(message);
    };
}
