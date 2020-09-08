import { IMessage } from "./ThreadWorkerMessages";
import { Analytics } from "@technology/webgl-viewer/dist/esnext/Viewer/Analytics";
export declare class ThreadWorkerMessenger {
    private worker;
    private analytics;
    private nextMessageId;
    private callbacks;
    constructor(worker: Worker, analytics: Analytics, onMessage: (d: any) => void);
    request<T>(request: T & IMessage, transfer?: Transferable[]): Promise<T & IMessage>;
    private onMessage;
    private responseHandler;
}
