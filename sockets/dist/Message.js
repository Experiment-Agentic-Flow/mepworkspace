export class Message {
    constructor(messageType, key) {
        this.messageType = messageType;
        this.key = key;
        this.id = Message.newGuid();
        this.messageType = messageType;
        this.key = key;
    }
    static newGuid() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }
}
export class MessageReply {
    constructor(requestId, succeeded, errorDescription) {
        this.requestId = requestId;
        this.succeeded = succeeded;
        this.errorDescription = errorDescription;
        this.requestId = requestId;
        this.succeeded = succeeded;
        this.errorDescription = errorDescription;
    }
}
//# sourceMappingURL=Message.js.map