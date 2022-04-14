import {ICallMessage, IMessage, MessageType} from "./WorkerMessages";
import {AbstractWorkerMessenger} from "./AbstractWorkerMessenger";

export class TrimbimWorkerMessenger extends AbstractWorkerMessenger {
    private workers: Map<Worker, number> = new Map();
    private modelIdsToWorker: Map<string, Worker> = new Map();
    private workersToPort: Map<Worker, MessagePort> = new Map();
    private dummy = {} as Worker;

    constructor(private workerUrl: Promise<string>, onRequest: (message: IMessage) => void) {
        super(onRequest);
    }

    protected async getPort(message: IMessage): Promise<MessagePort> {
        let worker = this.modelIdsToWorker.get(message.modelId);
        if (worker === this.dummy) throw new Error("Unable to get message port while worker is being created");

        if (!worker) {
            this.modelIdsToWorker.set(message.modelId, this.dummy);
            // leave some cores for UI and system
            const coresCount = navigator.hardwareConcurrency ? navigator.hardwareConcurrency - 3 : 0;
            if (this.workers.size < Math.max(coresCount, 2)) {
                // add new worker if we have free CPU cores available
                worker = this.createWorker(await this.workerUrl);
            }
            else {
                // balance models between available workers
                worker = Array.from(this.workers.keys()).reduce((w1, w2) => {
                    return this.workers.get(w1) < this.workers.get(w2) ? w1 : w2;
                });
                this.workers.set(worker, this.workers.get(worker) + 1);
            }
            this.modelIdsToWorker.set(message.modelId, worker);
        }
        return this.workersToPort.get(worker);
    }

    private createWorker(workerUrl: string): Worker {
        const worker = new Worker(workerUrl);
        const channel = new MessageChannel();
        this.setupPort(channel.port1);
        this.workersToPort.set(worker, channel.port1);
        worker.postMessage(channel.port2, [channel.port2]);
        this.workers.set(worker, 1);
        return worker;
    }

    async call(modelId: string, callerMethod: string, args: IArguments): Promise<any> {
        return (await this.request({
            type: MessageType.CALL,
            modelId: modelId,
            methodName: callerMethod,
            args: Array.from(args),
        } as ICallMessage)).result;
    }
}
