import { AbstractWorkerMessenger } from "./AbstractWorkerMessenger.js";
export class WorkerMessenger extends AbstractWorkerMessenger {
    messagePort;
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