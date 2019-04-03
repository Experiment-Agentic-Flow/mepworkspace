export class ReplyDispatcher {
    constructor() { }
    static Register(messageId, callback) {
        if (ReplyDispatcher.registry.hasOwnProperty(messageId)) {
            throw ('Message ' + messageId + ' is already registered.');
        }
        ReplyDispatcher.registry[messageId] = callback;
    }
    static Dispatch(reply) {
        const obj = JSON.parse(reply);
        if (!obj.requestId) {
            return false;
        }
        const msg = obj;
        const callback = ReplyDispatcher.Remove(msg.requestId);
        if (!callback) {
            return false;
        }
        try {
            callback(msg);
        }
        catch (_a) { }
        return true;
    }
    static Remove(messageId) {
        const callback = ReplyDispatcher.registry[messageId];
        if (callback) {
            delete ReplyDispatcher.registry[messageId];
        }
        return callback;
    }
}
ReplyDispatcher.registry = {};
//# sourceMappingURL=ReplyDispatcher.js.map