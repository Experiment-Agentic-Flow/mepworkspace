import { AbstractWorkerMessenger } from "./AbstractWorkerMessenger";
export class WorkerMessenger extends AbstractWorkerMessenger {
    constructor(messagePort, onRequest) {
        super(onRequest);
        this.messagePort = messagePort;
        this.setupPort(messagePort);
    }
    async getPort(message) {
        return this.messagePort;
    }
}
//# sourceMappingURL=WorkerMessenger.js.map