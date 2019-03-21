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
define("MessageType", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var MessageType;
    (function (MessageType) {
        MessageType[MessageType["WsAuth"] = 1] = "WsAuth";
        MessageType[MessageType["WsRequest"] = 2] = "WsRequest";
        MessageType[MessageType["WsSubscribe"] = 3] = "WsSubscribe";
        MessageType[MessageType["WsUnsubscribe"] = 4] = "WsUnsubscribe";
        MessageType[MessageType["WsNotify"] = 5] = "WsNotify";
    })(MessageType = exports.MessageType || (exports.MessageType = {}));
});
define("Message", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var Message = /** @class */ (function () {
        function Message(type, key) {
            this.type = type;
            this.key = key;
            this.type = type;
            this.key = key;
        }
        return Message;
    }());
    exports.Message = Message;
});
define("IConnection", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
});
define("IConnectionListener", ["require", "exports"], function (require, exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
});
define("Connect", ["require", "exports", "MessageType", "Message"], function (require, exports, MessageType_1, Message_1) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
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
});
define("exports", ["require", "exports", "Connect", "Message", "MessageType"], function (require, exports, Connect_1, Message_2, MessageType_2) {
    "use strict";
    function __export(m) {
        for (var p in m) if (!exports.hasOwnProperty(p)) exports[p] = m[p];
    }
    Object.defineProperty(exports, "__esModule", { value: true });
    __export(Connect_1);
    __export(Message_2);
    __export(MessageType_2);
});
define("index", ["require", "exports", "Connect", "Message", "MessageType"], function (require, exports, Connect_2, Message_3, MessageType_3) {
    "use strict";
    function __export(m) {
        for (var p in m) if (!exports.hasOwnProperty(p)) exports[p] = m[p];
    }
    Object.defineProperty(exports, "__esModule", { value: true });
    __export(Connect_2);
    __export(Message_3);
    __export(MessageType_3);
});
define("wss", ["require", "exports", "exports"], function (require, exports, Wss) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Wss = Wss;
});
//# sourceMappingURL=wsslib.js.map