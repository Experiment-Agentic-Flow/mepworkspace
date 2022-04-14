export class AbstractWorkerMessenger {
    constructor(onRequest) {
        this.onRequest = onRequest;
        this.nextMessageId = 0;
        this.callbacks = new Map();
        this.processMessage = (e) => {
            if (e.data.isResponse)
                this.processResponse(e.data);
            else
                this.processRequest(e.data);
        };
    }
    setupPort(port) {
        port.onmessage = this.processMessage;
    }
    request(request, transfer) {
        request.messageId = this.nextMessageId++;
        return new Promise(async (resolve, reject) => {
            this.callbacks.set(request.messageId, (response) => {
                if (response.error)
                    reject(response.error);
                else
                    resolve(response);
            });
            const port = await this.getPort(request);
            port.postMessage(request, transfer);
        });
    }
    processResponse(message) {
        const callback = this.callbacks.get(message.messageId);
        this.callbacks.delete(message.messageId);
        callback(message);
    }
    async processRequest(message) {
        try {
            await this.onRequest(message);
        }
        catch (e) {
            console.error(e);
            message.error = e.toString();
        }
        message.isResponse = true;
        (await this.getPort(message)).postMessage(message);
    }
}
//# sourceMappingURL=AbstractWorkerMessenger.js.map