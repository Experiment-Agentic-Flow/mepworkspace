System.register("MessageType", [], function (exports_1, context_1) {
    "use strict";
    var MessageType;
    var __moduleName = context_1 && context_1.id;
    return {
        setters: [],
        execute: function () {
            (function (MessageType) {
                MessageType[MessageType["WsAuth"] = 1] = "WsAuth";
                MessageType[MessageType["WsRequest"] = 2] = "WsRequest";
                MessageType[MessageType["WsSubscribe"] = 3] = "WsSubscribe";
                MessageType[MessageType["WsUnsubscribe"] = 4] = "WsUnsubscribe";
                MessageType[MessageType["WsNotify"] = 5] = "WsNotify";
            })(MessageType || (MessageType = {}));
            exports_1("MessageType", MessageType);
        }
    };
});
System.register("Message", [], function (exports_2, context_2) {
    "use strict";
    var Message;
    var __moduleName = context_2 && context_2.id;
    return {
        setters: [],
        execute: function () {
            Message = class Message {
                constructor(type, key) {
                    this.type = type;
                    this.key = key;
                    this.type = type;
                    this.key = key;
                }
            };
            exports_2("Message", Message);
        }
    };
});
System.register("IConnection", [], function (exports_3, context_3) {
    "use strict";
    var __moduleName = context_3 && context_3.id;
    return {
        setters: [],
        execute: function () {
        }
    };
});
System.register("IConnectionListener", [], function (exports_4, context_4) {
    "use strict";
    var __moduleName = context_4 && context_4.id;
    return {
        setters: [],
        execute: function () {
        }
    };
});
System.register("Connect", ["MessageType", "Message"], function (exports_5, context_5) {
    "use strict";
    var MessageType_1, Message_1, Connect, WssConnection;
    var __moduleName = context_5 && context_5.id;
    return {
        setters: [
            function (MessageType_1_1) {
                MessageType_1 = MessageType_1_1;
            },
            function (Message_1_1) {
                Message_1 = Message_1_1;
            }
        ],
        execute: function () {
            Connect = class Connect {
                static toServer(url, accessToken, listener, messageKeyPrefix, protocols) {
                    const connection = new WssConnection();
                    connection.connect(url, accessToken, listener, messageKeyPrefix, protocols);
                    return connection;
                }
            };
            exports_5("Connect", Connect);
            WssConnection = class WssConnection {
                get rawSocket() {
                    return this.socket;
                }
                connect(url, accessToken, listener, messageKeyPrefix, protocols) {
                    this.listener = listener;
                    this.messageKeyPrefix = messageKeyPrefix;
                    const s = this.socket = new WebSocket(url, protocols);
                    s.onopen = this.onSocketOpen;
                    s.onclose = this.onSocketClose;
                    s.onerror = this.onSocketError;
                    s.onmessage = this.onSocketMessage;
                    this.sendMessage(new Message_1.Message(MessageType_1.MessageType.WsAuth, accessToken));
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
                    if (type === MessageType_1.MessageType.WsSubscribe ||
                        type === MessageType_1.MessageType.WsUnsubscribe ||
                        type === MessageType_1.MessageType.WsNotify) {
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
            };
        }
    };
});
System.register("exports", ["Connect", "Message", "MessageType"], function (exports_6, context_6) {
    "use strict";
    var __moduleName = context_6 && context_6.id;
    function exportStar_1(m) {
        var exports = {};
        for (var n in m) {
            if (n !== "default") exports[n] = m[n];
        }
        exports_6(exports);
    }
    return {
        setters: [
            function (Connect_1_1) {
                exportStar_1(Connect_1_1);
            },
            function (Message_2_1) {
                exportStar_1(Message_2_1);
            },
            function (MessageType_2_1) {
                exportStar_1(MessageType_2_1);
            }
        ],
        execute: function () {
        }
    };
});
System.register("wss", ["exports"], function (exports_7, context_7) {
    "use strict";
    var Wss;
    var __moduleName = context_7 && context_7.id;
    return {
        setters: [
            function (Wss_1) {
                Wss = Wss_1;
            }
        ],
        execute: function () {
            exports_7("Wss", Wss);
        }
    };
});
//# sourceMappingURL=wsslib.js.map