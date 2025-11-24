import { IMessage } from "./WorkerMessages.js";
export declare abstract class AbstractWorkerMessenger {
    private onRequest;
    protected nextMessageId: number;
    protected callbacks: Map<number, (response: any) => void>;
    protected constructor(onRequest: (message: IMessage) => void);
    protected abstract getPort(message: IMessage): Promise<MessagePort>;
    protected setupPort(port: MessagePort): void;
    request<T>(request: T & IMessage, transfer?: Transferable[]): Promise<T & IMessage>;
    protected processMessage: (e: MessageEvent) => void;
    protected processResponse(message: IMessage): void;
    protected processRequest(message: IMessage): Promise<void>;
}
