(function (global, factory) {
    typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports, require('@angular/core'), require('@angular/common')) :
    typeof define === 'function' && define.amd ? define('@mep/web-browser-bridge', ['exports', '@angular/core', '@angular/common'], factory) :
    (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory((global.mep = global.mep || {}, global.mep['web-browser-bridge'] = {}), global.ng.core, global.ng.common));
}(this, (function (exports, i0, common) { 'use strict';

    /*!
     * Copyright (c) Trimble Inc. All rights reserved
     */
    var WebBrowserBridgeModule = /** @class */ (function () {
        function WebBrowserBridgeModule() {
        }
        return WebBrowserBridgeModule;
    }());
    WebBrowserBridgeModule.decorators = [
        { type: i0.NgModule, args: [{
                    imports: [common.CommonModule]
                },] }
    ];

    /*! *****************************************************************************
    Copyright (c) Microsoft Corporation.

    Permission to use, copy, modify, and/or distribute this software for any
    purpose with or without fee is hereby granted.

    THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
    REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
    AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
    INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
    LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
    OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
    PERFORMANCE OF THIS SOFTWARE.
    ***************************************************************************** */
    /* global Reflect, Promise */
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b)
                if (Object.prototype.hasOwnProperty.call(b, p))
                    d[p] = b[p]; };
        return extendStatics(d, b);
    };
    function __extends(d, b) {
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    }
    var __assign = function () {
        __assign = Object.assign || function __assign(t) {
            for (var s, i = 1, n = arguments.length; i < n; i++) {
                s = arguments[i];
                for (var p in s)
                    if (Object.prototype.hasOwnProperty.call(s, p))
                        t[p] = s[p];
            }
            return t;
        };
        return __assign.apply(this, arguments);
    };
    function __rest(s, e) {
        var t = {};
        for (var p in s)
            if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
                t[p] = s[p];
        if (s != null && typeof Object.getOwnPropertySymbols === "function")
            for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
                if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                    t[p[i]] = s[p[i]];
            }
        return t;
    }
    function __decorate(decorators, target, key, desc) {
        var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
        if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
            r = Reflect.decorate(decorators, target, key, desc);
        else
            for (var i = decorators.length - 1; i >= 0; i--)
                if (d = decorators[i])
                    r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
        return c > 3 && r && Object.defineProperty(target, key, r), r;
    }
    function __param(paramIndex, decorator) {
        return function (target, key) { decorator(target, key, paramIndex); };
    }
    function __metadata(metadataKey, metadataValue) {
        if (typeof Reflect === "object" && typeof Reflect.metadata === "function")
            return Reflect.metadata(metadataKey, metadataValue);
    }
    function __awaiter(thisArg, _arguments, P, generator) {
        function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
        return new (P || (P = Promise))(function (resolve, reject) {
            function fulfilled(value) { try {
                step(generator.next(value));
            }
            catch (e) {
                reject(e);
            } }
            function rejected(value) { try {
                step(generator["throw"](value));
            }
            catch (e) {
                reject(e);
            } }
            function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
            step((generator = generator.apply(thisArg, _arguments || [])).next());
        });
    }
    function __generator(thisArg, body) {
        var _ = { label: 0, sent: function () { if (t[0] & 1)
                throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
        return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function () { return this; }), g;
        function verb(n) { return function (v) { return step([n, v]); }; }
        function step(op) {
            if (f)
                throw new TypeError("Generator is already executing.");
            while (_)
                try {
                    if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done)
                        return t;
                    if (y = 0, t)
                        op = [op[0] & 2, t.value];
                    switch (op[0]) {
                        case 0:
                        case 1:
                            t = op;
                            break;
                        case 4:
                            _.label++;
                            return { value: op[1], done: false };
                        case 5:
                            _.label++;
                            y = op[1];
                            op = [0];
                            continue;
                        case 7:
                            op = _.ops.pop();
                            _.trys.pop();
                            continue;
                        default:
                            if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) {
                                _ = 0;
                                continue;
                            }
                            if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) {
                                _.label = op[1];
                                break;
                            }
                            if (op[0] === 6 && _.label < t[1]) {
                                _.label = t[1];
                                t = op;
                                break;
                            }
                            if (t && _.label < t[2]) {
                                _.label = t[2];
                                _.ops.push(op);
                                break;
                            }
                            if (t[2])
                                _.ops.pop();
                            _.trys.pop();
                            continue;
                    }
                    op = body.call(thisArg, _);
                }
                catch (e) {
                    op = [6, e];
                    y = 0;
                }
                finally {
                    f = t = 0;
                }
            if (op[0] & 5)
                throw op[1];
            return { value: op[0] ? op[1] : void 0, done: true };
        }
    }
    var __createBinding = Object.create ? (function (o, m, k, k2) {
        if (k2 === undefined)
            k2 = k;
        Object.defineProperty(o, k2, { enumerable: true, get: function () { return m[k]; } });
    }) : (function (o, m, k, k2) {
        if (k2 === undefined)
            k2 = k;
        o[k2] = m[k];
    });
    function __exportStar(m, o) {
        for (var p in m)
            if (p !== "default" && !Object.prototype.hasOwnProperty.call(o, p))
                __createBinding(o, m, p);
    }
    function __values(o) {
        var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
        if (m)
            return m.call(o);
        if (o && typeof o.length === "number")
            return {
                next: function () {
                    if (o && i >= o.length)
                        o = void 0;
                    return { value: o && o[i++], done: !o };
                }
            };
        throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
    }
    function __read(o, n) {
        var m = typeof Symbol === "function" && o[Symbol.iterator];
        if (!m)
            return o;
        var i = m.call(o), r, ar = [], e;
        try {
            while ((n === void 0 || n-- > 0) && !(r = i.next()).done)
                ar.push(r.value);
        }
        catch (error) {
            e = { error: error };
        }
        finally {
            try {
                if (r && !r.done && (m = i["return"]))
                    m.call(i);
            }
            finally {
                if (e)
                    throw e.error;
            }
        }
        return ar;
    }
    function __spread() {
        for (var ar = [], i = 0; i < arguments.length; i++)
            ar = ar.concat(__read(arguments[i]));
        return ar;
    }
    function __spreadArrays() {
        for (var s = 0, i = 0, il = arguments.length; i < il; i++)
            s += arguments[i].length;
        for (var r = Array(s), k = 0, i = 0; i < il; i++)
            for (var a = arguments[i], j = 0, jl = a.length; j < jl; j++, k++)
                r[k] = a[j];
        return r;
    }
    ;
    function __await(v) {
        return this instanceof __await ? (this.v = v, this) : new __await(v);
    }
    function __asyncGenerator(thisArg, _arguments, generator) {
        if (!Symbol.asyncIterator)
            throw new TypeError("Symbol.asyncIterator is not defined.");
        var g = generator.apply(thisArg, _arguments || []), i, q = [];
        return i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function () { return this; }, i;
        function verb(n) { if (g[n])
            i[n] = function (v) { return new Promise(function (a, b) { q.push([n, v, a, b]) > 1 || resume(n, v); }); }; }
        function resume(n, v) { try {
            step(g[n](v));
        }
        catch (e) {
            settle(q[0][3], e);
        } }
        function step(r) { r.value instanceof __await ? Promise.resolve(r.value.v).then(fulfill, reject) : settle(q[0][2], r); }
        function fulfill(value) { resume("next", value); }
        function reject(value) { resume("throw", value); }
        function settle(f, v) { if (f(v), q.shift(), q.length)
            resume(q[0][0], q[0][1]); }
    }
    function __asyncDelegator(o) {
        var i, p;
        return i = {}, verb("next"), verb("throw", function (e) { throw e; }), verb("return"), i[Symbol.iterator] = function () { return this; }, i;
        function verb(n, f) { i[n] = o[n] ? function (v) { return (p = !p) ? { value: __await(o[n](v)), done: n === "return" } : f ? f(v) : v; } : f; }
    }
    function __asyncValues(o) {
        if (!Symbol.asyncIterator)
            throw new TypeError("Symbol.asyncIterator is not defined.");
        var m = o[Symbol.asyncIterator], i;
        return m ? m.call(o) : (o = typeof __values === "function" ? __values(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function () { return this; }, i);
        function verb(n) { i[n] = o[n] && function (v) { return new Promise(function (resolve, reject) { v = o[n](v), settle(resolve, reject, v.done, v.value); }); }; }
        function settle(resolve, reject, d, v) { Promise.resolve(v).then(function (v) { resolve({ value: v, done: d }); }, reject); }
    }
    function __makeTemplateObject(cooked, raw) {
        if (Object.defineProperty) {
            Object.defineProperty(cooked, "raw", { value: raw });
        }
        else {
            cooked.raw = raw;
        }
        return cooked;
    }
    ;
    var __setModuleDefault = Object.create ? (function (o, v) {
        Object.defineProperty(o, "default", { enumerable: true, value: v });
    }) : function (o, v) {
        o["default"] = v;
    };
    function __importStar(mod) {
        if (mod && mod.__esModule)
            return mod;
        var result = {};
        if (mod != null)
            for (var k in mod)
                if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k))
                    __createBinding(result, mod, k);
        __setModuleDefault(result, mod);
        return result;
    }
    function __importDefault(mod) {
        return (mod && mod.__esModule) ? mod : { default: mod };
    }
    function __classPrivateFieldGet(receiver, privateMap) {
        if (!privateMap.has(receiver)) {
            throw new TypeError("attempted to get private field on non-instance");
        }
        return privateMap.get(receiver);
    }
    function __classPrivateFieldSet(receiver, privateMap, value) {
        if (!privateMap.has(receiver)) {
            throw new TypeError("attempted to set private field on non-instance");
        }
        privateMap.set(receiver, value);
        return value;
    }

    /*!
     * Copyright (c) Trimble Inc. All rights reserved
     */
    var WindowManagerService = /** @class */ (function () {
        function WindowManagerService() {
        }
        /**
         * @internal
         * Registers the MessageHandler to the window.
         */
        WindowManagerService.prototype.registerMessageHandler = function (messageHandler) {
            window.messageHandler = messageHandler;
        };
        /**
         * @internal
         * Gets the dotnetmessagehandler (communication from JS->DotNet) from window.external
         */
        WindowManagerService.prototype.getDotNetMessageHandler = function () {
            var externalWindow = window.external;
            if (!externalWindow || (!externalWindow.SendDotNetRequest && !externalWindow.sendDotNetRequest)) {
                console.log('External DotNetRequest message handler can\'t be found on window.');
                return null;
            }
            if (externalWindow.SendDotNetRequest) {
                // Essential Objects
                return { sendRequest: externalWindow.SendDotNetRequest };
            }
            // CEFSharp
            return { sendRequest: externalWindow.sendDotNetRequest };
        };
        /**
         * @internal
         * Gets the getJSMessageHandler (communication from JS->DotNet) from window.external
         */
        WindowManagerService.prototype.getJsMessageHandler = function () {
            var externalWindow = window.external;
            if (!externalWindow || (!externalWindow.SendJsRequest && !externalWindow.sendJsRequest)) {
                console.log('External DotNetRequest message handler can\'t be found on window.');
                return null;
            }
            if (externalWindow.SendJsRequest) {
                // Essential Objects
                return { sendRequest: externalWindow.SendJsRequest };
            }
            // CEFSharp
            return { sendRequest: externalWindow.sendJsRequest };
        };
        return WindowManagerService;
    }());
    WindowManagerService.ɵprov = i0.ɵɵdefineInjectable({ factory: function WindowManagerService_Factory() { return new WindowManagerService(); }, token: WindowManagerService, providedIn: "root" });
    WindowManagerService.decorators = [
        { type: i0.Injectable, args: [{
                    providedIn: 'root'
                },] }
    ];
    WindowManagerService.ctorParameters = function () { return []; };

    /*!
     * Copyright (c) Trimble Inc. All rights reserved
     */
    var RequestMessageService = /** @class */ (function () {
        function RequestMessageService() {
        }
        /**
         * Sends a request from JS to .NET or Vice Versa
         * @param method The name of the method to send the request to
         * @param params the parameters to pass with the request
         */
        RequestMessageService.prototype.sendRequest = function (method, params) {
            if (params === void 0) { params = {}; }
            if (!this.messageHandler) {
                return null;
            }
            var request = this.createRequest(method, params);
            var response = this.messageHandler.sendRequest(request);
            var result = this.parseResponse(response);
            return result;
        };
        RequestMessageService.prototype.parseResponse = function (response) {
            var responseObject = JSON.parse(response);
            if (responseObject.error) {
                console.error(responseObject.error.message, responseObject);
                return null;
            }
            return responseObject.result;
        };
        RequestMessageService.prototype.createRequest = function (method, params) {
            var request = { jsonrpc: '2.0', method: method, params: params };
            var jsonRequestString = JSON.stringify(request);
            return jsonRequestString;
        };
        return RequestMessageService;
    }());
    RequestMessageService.ɵprov = i0.ɵɵdefineInjectable({ factory: function RequestMessageService_Factory() { return new RequestMessageService(); }, token: RequestMessageService, providedIn: "root" });
    RequestMessageService.decorators = [
        { type: i0.Injectable, args: [{
                    providedIn: 'root'
                },] }
    ];

    var DotNetRequestMessageService = /** @class */ (function (_super) {
        __extends(DotNetRequestMessageService, _super);
        function DotNetRequestMessageService(windowManager) {
            var _this = _super.call(this) || this;
            _this.messageHandler = windowManager.getDotNetMessageHandler();
            return _this;
        }
        DotNetRequestMessageService.prototype.messageHandlerAvailable = function () {
            return this.messageHandler != null;
        };
        return DotNetRequestMessageService;
    }(RequestMessageService));
    DotNetRequestMessageService.ɵprov = i0.ɵɵdefineInjectable({ factory: function DotNetRequestMessageService_Factory() { return new DotNetRequestMessageService(i0.ɵɵinject(WindowManagerService)); }, token: DotNetRequestMessageService, providedIn: "root" });
    DotNetRequestMessageService.decorators = [
        { type: i0.Injectable, args: [{
                    providedIn: 'root'
                },] }
    ];
    DotNetRequestMessageService.ctorParameters = function () { return [
        { type: WindowManagerService }
    ]; };

    var JSRequestMessageService = /** @class */ (function (_super) {
        __extends(JSRequestMessageService, _super);
        function JSRequestMessageService(windowManager) {
            var _this = _super.call(this) || this;
            _this.messageHandler = windowManager.getJsMessageHandler();
            return _this;
        }
        return JSRequestMessageService;
    }(RequestMessageService));
    JSRequestMessageService.ɵprov = i0.ɵɵdefineInjectable({ factory: function JSRequestMessageService_Factory() { return new JSRequestMessageService(i0.ɵɵinject(WindowManagerService)); }, token: JSRequestMessageService, providedIn: "root" });
    JSRequestMessageService.decorators = [
        { type: i0.Injectable, args: [{
                    providedIn: 'root'
                },] }
    ];
    JSRequestMessageService.ctorParameters = function () { return [
        { type: WindowManagerService }
    ]; };

    var JsMessageService = /** @class */ (function () {
        function JsMessageService() {
        }
        /**
         * @internal
         * Registers provided controller to the Browser object, so it can be acced by .NET
         * @param controller the controller to register.
         */
        JsMessageService.prototype.registerController = function (controller) {
            var _this = this;
            this.controller = controller;
            var methodNames = Object.getOwnPropertyNames(Object.getPrototypeOf(controller));
            this.methods = new Map();
            methodNames.forEach(function (method) { return _this.methods.set(method.toUpperCase(), method); });
        };
        /**
         * @internal
         */
        JsMessageService.prototype.handleRequest = function (request) {
            var _a;
            var upperCaseMethod = request.method.toUpperCase();
            var methodName = this.methods.get(upperCaseMethod);
            // Check the method name
            if (methodName == null) {
                // exception => JsonException
                var exception = { data: undefined, code: -32601, message: 'Method: \'' + request.method + '\' doesn\'t exist in Angular!' };
                console.error(exception);
                throw new EvalError(JSON.stringify(exception));
            }
            // Check the number of parameters
            var controllerParamCount = this.controller[methodName].length;
            var requestParamCount = request.params.length;
            if (controllerParamCount !== requestParamCount) {
                // exception => JsonException
                var exception = {
                    data: undefined,
                    code: -32602,
                    message: 'Number of parameters don\'t match! ' + controllerParamCount + ' params found in Angular and ' + requestParamCount + ' params found in the request.'
                };
                console.error(exception);
                throw new EvalError(JSON.stringify(exception));
            }
            var result = (_a = this.controller)[methodName].apply(_a, __spread(request.params));
            return result;
        };
        return JsMessageService;
    }());
    JsMessageService.ɵprov = i0.ɵɵdefineInjectable({ factory: function JsMessageService_Factory() { return new JsMessageService(); }, token: JsMessageService, providedIn: "root" });
    JsMessageService.decorators = [
        { type: i0.Injectable, args: [{
                    providedIn: 'root'
                },] }
    ];
    JsMessageService.ctorParameters = function () { return []; };

    /*!
     * Copyright (c) Trimble Inc. All rights reserved
     */
    var ReceiveMessageHandler = /** @class */ (function () {
        function ReceiveMessageHandler(jsRequestMessageService, jsMessageService, windowManager) {
            this.jsRequestMessageService = jsRequestMessageService;
            this.jsMessageService = jsMessageService;
            this.windowManager = windowManager;
        }
        /**
         * Registers provided controller to the Browser object, so it can be acced by .NET
         * @param controller the controller to register
         */
        ReceiveMessageHandler.prototype.registerController = function (controller) {
            // Register message handler
            this.windowManager.registerMessageHandler(this);
            // Register the controller
            this.jsMessageService.registerController(controller);
        };
        /**
         * @internal
         * sendRequest method to be invoked from external. Handles the request and send the result back to .NET
         * @param message the message to handle
         */
        ReceiveMessageHandler.prototype.sendRequest = function (message) {
            // Take the request
            var request = JSON.parse(message);
            try {
                // handle request
                var result = this.jsMessageService.handleRequest(request);
                // Send result back to dot net
                this.jsRequestMessageService.sendRequest('OnResultReceived', [request.id, result]);
            }
            catch (error) {
                // When an error occurs we need to send the error message back
                this.jsRequestMessageService.sendRequest('OnErrorReceived', [request.id, error.message]);
            }
            return null;
        };
        return ReceiveMessageHandler;
    }());
    ReceiveMessageHandler.ɵprov = i0.ɵɵdefineInjectable({ factory: function ReceiveMessageHandler_Factory() { return new ReceiveMessageHandler(i0.ɵɵinject(JSRequestMessageService), i0.ɵɵinject(JsMessageService), i0.ɵɵinject(WindowManagerService)); }, token: ReceiveMessageHandler, providedIn: "root" });
    ReceiveMessageHandler.decorators = [
        { type: i0.Injectable, args: [{
                    providedIn: 'root'
                },] }
    ];
    ReceiveMessageHandler.ctorParameters = function () { return [
        { type: JSRequestMessageService },
        { type: JsMessageService },
        { type: WindowManagerService }
    ]; };

    /*!
     * Copyright (c) Trimble Inc. All rights reserved
     */

    /**
     * Generated bundle index. Do not edit.
     */

    exports.DotNetRequestMessageService = DotNetRequestMessageService;
    exports.ReceiveMessageHandler = ReceiveMessageHandler;
    exports.WebBrowserBridgeModule = WebBrowserBridgeModule;
    exports.ɵa = RequestMessageService;
    exports.ɵb = WindowManagerService;
    exports.ɵc = JSRequestMessageService;
    exports.ɵd = JsMessageService;

    Object.defineProperty(exports, '__esModule', { value: true });

})));
//# sourceMappingURL=mep-web-browser-bridge.umd.js.map
