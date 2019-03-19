"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var Wss;
(function (Wss) {
    let MessageType;
    (function (MessageType) {
        MessageType[MessageType["WsAuth"] = 1] = "WsAuth";
        MessageType[MessageType["WsRequest"] = 2] = "WsRequest";
        MessageType[MessageType["WsSubscribe"] = 3] = "WsSubscribe";
        MessageType[MessageType["WsUnsubscribe"] = 4] = "WsUnsubscribe";
        MessageType[MessageType["WsNotify"] = 5] = "WsNotify";
    })(MessageType = Wss.MessageType || (Wss.MessageType = {}));
    class Server {
        static connect(url, listener, messageKeyPrefix, protocols) {
            const connection = new WssConnection();
            connection.connect(url, listener, messageKeyPrefix, protocols);
            return connection;
        }
    }
    Wss.Server = Server;
    class WssConnection {
        get rawSocket() {
            return this.socket;
        }
        connect(url, listener, messageKeyPrefix, protocols) {
            this.listener = listener;
            this.messageKeyPrefix = messageKeyPrefix;
            const s = this.socket = new WebSocket(url, protocols);
            s.onopen = this.onSocketOpen;
            s.onclose = this.onSocketClose;
            s.onerror = this.onSocketError;
            s.onmessage = this.onSocketMessage;
        }
        sendMessage(message) {
            if (this.needsPrefix(message.type)) {
                message = Object.assign({}, message);
                message.key = this.messageKeyPrefix + '/' + message.key;
            }
            this.socket.send(JSON.stringify(message));
        }
        close(code, reason) {
            this.socket.close(code, reason);
        }
        needsPrefix(type) {
            if (type === MessageType.WsSubscribe ||
                type === MessageType.WsUnsubscribe ||
                type === MessageType.WsNotify) {
                return !!this.messageKeyPrefix;
            }
            return false;
        }
        onSocketMessage(message) {
            this.listener.onMessage(this, message.data);
        }
        onSocketOpen(event) {
            if (this.listener.onOpen) {
                this.listener.onOpen(this, event);
            }
        }
        onSocketClose(event) {
            if (this.listener.onClose) {
                this.listener.onClose(this, event);
            }
        }
        onSocketError(event) {
            if (this.listener.onError) {
                this.listener.onError(this, event);
            }
        }
    }
})(Wss = exports.Wss || (exports.Wss = {}));
;
//# sourceMappingURL=wss.js.map