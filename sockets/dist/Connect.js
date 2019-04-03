import { WssCloseEvent } from './IConnectionListener';
import { MessageType } from './MessageType';
import { Message } from './Message';
import { ReplyDispatcher } from './ReplyDispatcher';
class Connect {
    static toServer(url, accessToken, listener, messageKeyPrefix, protocols) {
        return new Promise((resolve, reject) => {
            try {
                const connection = new WssConnection(url, accessToken, listener, messageKeyPrefix);
                connection
                    .connect(protocols)
                    .then(() => resolve(connection), err => reject(err))
                    .catch(err => reject(err));
            }
            catch (err) {
                reject(err);
            }
        });
    }
}
class WssConnection {
    constructor(url, accessToken, listener, messageKeyPrefix) {
        this.isConnecting = false;
        this.url = url;
        this.accessToken = accessToken;
        this.listener = listener;
        this.messageKeyPrefix = messageKeyPrefix;
    }
    get rawSocket() {
        return this.socket;
    }
    sendMessage(message) {
        if (this.needsPrefix(message.messageType)) {
            message = Object.assign({}, message);
            message.key = this.messageKeyPrefix + '/' + message.key;
        }
        return new Promise((resolve, reject) => {
            try {
                ReplyDispatcher.Register(message.id, this.isConnecting && this.connectReplyCallback
                    ? this.connectReplyCallback
                    : reply => {
                        if (reply.succeeded) {
                            resolve(reply);
                        }
                        else {
                            reject((reply.errorDescription === null || reply.errorDescription.length === 0) ? "Unspecified error." : reply.errorDescription);
                        }
                    });
                this.socket.send(JSON.stringify(message));
            }
            catch (err) {
                reject(err);
            }
        });
    }
    close(code, reason) {
        this.socket.close(code ? code : 1000, reason);
    }
    connect(protocols) {
        if (this.isConnecting) {
            throw ('A connection request is already pending.');
        }
        this.isConnecting = true;
        return new Promise((resolve, reject) => {
            try {
                this.connectReplyCallback = reply => {
                    this.isConnecting = false;
                    this.connectReplyCallback = null;
                    reply.succeeded ? resolve() : reject(reply.errorDescription);
                };
                this.connectCore(protocols);
            }
            catch (err) {
                reject(err);
            }
        });
    }
    connectCore(protocols) {
        this.socket = new WebSocket(this.url, protocols);
        this.socket.onopen = (e) => {
            this.onSocketOpen();
        };
        this.socket.onmessage = (e) => {
            var stringData = e.data.toString();
            if (!ReplyDispatcher.Dispatch(stringData)) {
                this.listener.onMessage(this, stringData);
            }
        };
        this.socket.onerror = (e) => {
            this.listener.onError(this, e);
        };
        this.socket.onclose = (e) => {
            const close = new WssCloseEvent(e.code, e.reason, e.wasClean);
            this.listener.onClose(this, close);
        };
    }
    needsPrefix(type) {
        if (type === MessageType.WsSubscribe ||
            type === MessageType.WsUnsubscribe ||
            type === MessageType.WsNotify) {
            return !!this.messageKeyPrefix;
        }
        return false;
    }
    onSocketOpen() {
        const msg = new Message(MessageType.WsAuth, this.accessToken);
        this.sendMessage(msg)
            .then(() => this.listener.onOpen(this))
            .catch(err => this.listener.onError(this, err));
    }
    ;
}
//# sourceMappingURL=Connect.js.map