import { AbstractWorkerMessenger } from "./AbstractWorkerMessenger.js";
export class TrimbimWorkerMessenger extends AbstractWorkerMessenger {
    workerUrl;
    workers = new Map();
    modelIdsToWorker = new Map();
    workersToPort = new Map();
    dummy = {};
    constructor(workerUrl, onRequest) {
        super(onRequest);
        this.workerUrl = workerUrl;
    }
    async getPort(message) {
        let worker = this.modelIdsToWorker.get(message.modelId);
        if (worker === this.dummy)
            throw new Error("Unable to get message port while worker is being created");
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
    createWorker(workerUrl) {
        const worker = new Worker(workerUrl);
        const channel = new MessageChannel();
        this.setupPort(channel.port1);
        this.workersToPort.set(worker, channel.port1);
        worker.postMessage(channel.port2, [channel.port2]);
        this.workers.set(worker, 1);
        return worker;
    }
    async call(modelId, callerMethod, args) {
        return (await this.request({
            type: 0 /* MessageType.CALL */,
            modelId: modelId,
            methodName: callerMethod,
            args: Array.from(args),
        })).result;
    }
    removeModel(modelId) {
        const worker = this.modelIdsToWorker.get(modelId);
        this.modelIdsToWorker.delete(modelId);
        const modelCount = this.workers.get(worker) - 1;
        if (modelCount === 0) {
            this.workers.delete(worker);
            this.workersToPort.delete(worker);
            worker.terminate();
        }
    }
}
//# sourceMappingURL=TrimbimWorkerMessenger.js.map