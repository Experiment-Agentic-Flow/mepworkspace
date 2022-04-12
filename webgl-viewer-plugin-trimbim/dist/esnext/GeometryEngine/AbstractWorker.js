import { WorkerMessenger } from "./WorkerMessenger";
export class AbstractWorker {
    constructor() {
        this.it = this;
    }
    setPort(port) {
        this.messenger = new WorkerMessenger(port, async (message) => {
            const handler = this.it[message.type];
            if (handler)
                await handler(message);
            else
                console.warn("Handler not found for worker message type " + message.type);
        });
    }
}
//# sourceMappingURL=AbstractWorker.js.map