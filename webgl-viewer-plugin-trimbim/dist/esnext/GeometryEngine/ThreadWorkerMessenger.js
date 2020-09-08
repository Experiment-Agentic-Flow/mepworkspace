export class ThreadWorkerMessenger {
    constructor(worker, analytics, onMessage) {
        this.worker = worker;
        this.analytics = analytics;
        this.onMessage = (callback) => (e) => {
            if (e.data.messageId !== undefined)
                this.responseHandler(e.data);
            else
                callback(e.data);
        };
        this.responseHandler = (message) => {
            const callback = this.callbacks.get(message.messageId);
            this.callbacks.delete(message.messageId);
            callback(message);
        };
        this.nextMessageId = 0;
        this.callbacks = new Map();
        worker.addEventListener("message", this.onMessage(onMessage));
    }
    request(request, transfer) {
        request.messageId = this.nextMessageId++;
        return new Promise((resolve, reject) => {
            this.callbacks.set(request.messageId, (response) => {
                if (response.error) {
                    this.analytics.logError(response.error);
                    return reject(new Error(response.error));
                }
                resolve(response);
            });
            this.worker.postMessage(request, transfer);
        });
    }
}
//# sourceMappingURL=ThreadWorkerMessenger.js.map