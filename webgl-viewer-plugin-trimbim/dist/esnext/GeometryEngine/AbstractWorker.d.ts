import { WorkerMessenger } from "./WorkerMessenger";
export declare class AbstractWorker {
    protected it: {
        [index: number]: any;
    };
    protected messenger: WorkerMessenger;
    setPort(port: MessagePort): void;
}
