"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
Object.defineProperty(exports, "__esModule", { value: true });
var MessageType_1 = require("./MessageType");
var Message_1 = require("./Message");
var Connect = /** @class */ (function () {
    function Connect() {
    }
    Connect.toServer = function (url, accessToken, listener, messageKeyPrefix, protocols) {
        var connection = new WssConnection();
        connection.connect(url, accessToken, listener, messageKeyPrefix, protocols);
        return connection;
    };
    return Connect;
}());
exports.Connect = Connect;
var WssConnection = /** @class */ (function () {
    function WssConnection() {
    }
    Object.defineProperty(WssConnection.prototype, "rawSocket", {
        get: function () {
            return this.socket;
        },
        enumerable: true,
        configurable: true
    });
    WssConnection.prototype.connect = function (url, accessToken, listener, messageKeyPrefix, protocols) {
        this.listener = listener;
        this.messageKeyPrefix = messageKeyPrefix;
        var s = this.socket = new WebSocket(url, protocols);
        s.onopen = this.onSocketOpen;
        s.onclose = this.onSocketClose;
        s.onerror = this.onSocketError;
        s.onmessage = this.onSocketMessage;
        this.sendMessage(new Message_1.Message(MessageType_1.MessageType.WsAuth, accessToken));
    };
    WssConnection.prototype.sendMessage = function (message) {
        if (this.needsPrefix(message.type)) {
            message = __assign({}, message);
            message.key = this.messageKeyPrefix + '/' + message.key;
        }
        this.socket.send(JSON.stringify(message));
    };
    WssConnection.prototype.close = function (code, reason) {
        this.socket.close(code, reason);
    };
    WssConnection.prototype.needsPrefix = function (type) {
        if (type === MessageType_1.MessageType.WsSubscribe ||
            type === MessageType_1.MessageType.WsUnsubscribe ||
            type === MessageType_1.MessageType.WsNotify) {
            return !!this.messageKeyPrefix;
        }
        return false;
    };
    WssConnection.prototype.onSocketMessage = function (message) {
        this.listener.onMessage(this, message.data);
    };
    WssConnection.prototype.onSocketOpen = function (event) {
        if (this.listener.onOpen) {
            this.listener.onOpen(this, event);
        }
    };
    WssConnection.prototype.onSocketClose = function (event) {
        if (this.listener.onClose) {
            this.listener.onClose(this, event);
        }
    };
    WssConnection.prototype.onSocketError = function (event) {
        if (this.listener.onError) {
            this.listener.onError(this, event);
        }
    };
    return WssConnection;
}());
//# sourceMappingURL=Connect.js.map