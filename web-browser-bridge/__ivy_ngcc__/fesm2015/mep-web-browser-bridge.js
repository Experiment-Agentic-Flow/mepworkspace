import { NgModule, ɵɵdefineInjectable, Injectable, ɵɵinject } from '@angular/core';
import { CommonModule } from '@angular/common';

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import * as ɵngcc0 from '@angular/core';
class WebBrowserBridgeModule {
}
WebBrowserBridgeModule.ɵfac = function WebBrowserBridgeModule_Factory(t) { return new (t || WebBrowserBridgeModule)(); };
WebBrowserBridgeModule.ɵmod = /*@__PURE__*/ ɵngcc0.ɵɵdefineNgModule({ type: WebBrowserBridgeModule });
WebBrowserBridgeModule.ɵinj = /*@__PURE__*/ ɵngcc0.ɵɵdefineInjector({ imports: [[CommonModule]] });
(function () { (typeof ngDevMode === "undefined" || ngDevMode) && ɵngcc0.ɵsetClassMetadata(WebBrowserBridgeModule, [{
        type: NgModule,
        args: [{
                imports: [CommonModule]
            }]
    }], null, null); })();
(function () { (typeof ngJitMode === "undefined" || ngJitMode) && ɵngcc0.ɵɵsetNgModuleScope(WebBrowserBridgeModule, { imports: function () { return [CommonModule]; } }); })();

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
class WindowManagerService {
    constructor() { }
    /**
     * @internal
     * Registers the MessageHandler to the window.
     */
    registerMessageHandler(messageHandler) {
        window.messageHandler = messageHandler;
    }
    /**
     * @internal
     * Gets the dotnetmessagehandler (communication from JS->DotNet) from window.external
     */
    getDotNetMessageHandler() {
        const externalWindow = window.external;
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
    }
    /**
     * @internal
     * Gets the getJSMessageHandler (communication from JS->DotNet) from window.external
     */
    getJsMessageHandler() {
        const externalWindow = window.external;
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
    }
}
WindowManagerService.ɵfac = function WindowManagerService_Factory(t) { return new (t || WindowManagerService)(); };
WindowManagerService.ɵprov = ɵɵdefineInjectable({ factory: function WindowManagerService_Factory() { return new WindowManagerService(); }, token: WindowManagerService, providedIn: "root" });
WindowManagerService.ctorParameters = () => [];
(function () { (typeof ngDevMode === "undefined" || ngDevMode) && ɵngcc0.ɵsetClassMetadata(WindowManagerService, [{
        type: Injectable,
        args: [{
                providedIn: 'root'
            }]
    }], function () { return []; }, null); })();

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
class RequestMessageService {
    /**
     * Sends a request from JS to .NET or Vice Versa
     * @param method The name of the method to send the request to
     * @param params the parameters to pass with the request
     */
    sendRequest(method, params = {}) {
        if (!this.messageHandler) {
            return null;
        }
        const request = this.createRequest(method, params);
        const response = this.messageHandler.sendRequest(request);
        const result = this.parseResponse(response);
        return result;
    }
    parseResponse(response) {
        const responseObject = JSON.parse(response);
        if (responseObject.error) {
            console.error(responseObject.error.message, responseObject);
            return null;
        }
        return responseObject.result;
    }
    createRequest(method, params) {
        const request = { jsonrpc: '2.0', method, params };
        const jsonRequestString = JSON.stringify(request);
        return jsonRequestString;
    }
}
RequestMessageService.ɵfac = function RequestMessageService_Factory(t) { return new (t || RequestMessageService)(); };
RequestMessageService.ɵprov = ɵɵdefineInjectable({ factory: function RequestMessageService_Factory() { return new RequestMessageService(); }, token: RequestMessageService, providedIn: "root" });
(function () { (typeof ngDevMode === "undefined" || ngDevMode) && ɵngcc0.ɵsetClassMetadata(RequestMessageService, [{
        type: Injectable,
        args: [{
                providedIn: 'root'
            }]
    }], null, null); })();

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
class DotNetRequestMessageService extends RequestMessageService {
    constructor(windowManager) {
        super();
        this.messageHandler = windowManager.getDotNetMessageHandler();
    }
    messageHandlerAvailable() {
        return this.messageHandler != null;
    }
}
DotNetRequestMessageService.ɵfac = function DotNetRequestMessageService_Factory(t) { return new (t || DotNetRequestMessageService)(ɵngcc0.ɵɵinject(WindowManagerService)); };
DotNetRequestMessageService.ɵprov = ɵɵdefineInjectable({ factory: function DotNetRequestMessageService_Factory() { return new DotNetRequestMessageService(ɵɵinject(WindowManagerService)); }, token: DotNetRequestMessageService, providedIn: "root" });
DotNetRequestMessageService.ctorParameters = () => [
    { type: WindowManagerService }
];
(function () { (typeof ngDevMode === "undefined" || ngDevMode) && ɵngcc0.ɵsetClassMetadata(DotNetRequestMessageService, [{
        type: Injectable,
        args: [{
                providedIn: 'root'
            }]
    }], function () { return [{ type: WindowManagerService }]; }, null); })();

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
class JSRequestMessageService extends RequestMessageService {
    constructor(windowManager) {
        super();
        this.messageHandler = windowManager.getJsMessageHandler();
    }
}
JSRequestMessageService.ɵfac = function JSRequestMessageService_Factory(t) { return new (t || JSRequestMessageService)(ɵngcc0.ɵɵinject(WindowManagerService)); };
JSRequestMessageService.ɵprov = ɵɵdefineInjectable({ factory: function JSRequestMessageService_Factory() { return new JSRequestMessageService(ɵɵinject(WindowManagerService)); }, token: JSRequestMessageService, providedIn: "root" });
JSRequestMessageService.ctorParameters = () => [
    { type: WindowManagerService }
];
(function () { (typeof ngDevMode === "undefined" || ngDevMode) && ɵngcc0.ɵsetClassMetadata(JSRequestMessageService, [{
        type: Injectable,
        args: [{
                providedIn: 'root'
            }]
    }], function () { return [{ type: WindowManagerService }]; }, null); })();

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
class JsMessageService {
    constructor() { }
    /**
     * @internal
     * Registers provided controller to the Browser object, so it can be acced by .NET
     * @param controller the controller to register.
     */
    registerController(controller) {
        this.controller = controller;
        const methodNames = Object.getOwnPropertyNames(Object.getPrototypeOf(controller));
        this.methods = new Map();
        methodNames.forEach(method => this.methods.set(method.toUpperCase(), method));
    }
    /**
     * @internal
     */
    handleRequest(request) {
        const upperCaseMethod = request.method.toUpperCase();
        const methodName = this.methods.get(upperCaseMethod);
        // Check the method name
        if (methodName == null) {
            // exception => JsonException
            const exception = { data: undefined, code: -32601, message: 'Method: \'' + request.method + '\' doesn\'t exist in Angular!' };
            console.error(exception);
            throw new EvalError(JSON.stringify(exception));
        }
        // Check the number of parameters
        const controllerParamCount = this.controller[methodName].length;
        const requestParamCount = request.params.length;
        if (controllerParamCount !== requestParamCount) {
            // exception => JsonException
            const exception = {
                data: undefined,
                code: -32602,
                message: 'Number of parameters don\'t match! ' + controllerParamCount + ' params found in Angular and ' + requestParamCount + ' params found in the request.'
            };
            console.error(exception);
            throw new EvalError(JSON.stringify(exception));
        }
        const result = this.controller[methodName](...request.params);
        return result;
    }
}
JsMessageService.ɵfac = function JsMessageService_Factory(t) { return new (t || JsMessageService)(); };
JsMessageService.ɵprov = ɵɵdefineInjectable({ factory: function JsMessageService_Factory() { return new JsMessageService(); }, token: JsMessageService, providedIn: "root" });
JsMessageService.ctorParameters = () => [];
(function () { (typeof ngDevMode === "undefined" || ngDevMode) && ɵngcc0.ɵsetClassMetadata(JsMessageService, [{
        type: Injectable,
        args: [{
                providedIn: 'root'
            }]
    }], function () { return []; }, null); })();

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
class ReceiveMessageHandler {
    constructor(jsRequestMessageService, jsMessageService, windowManager) {
        this.jsRequestMessageService = jsRequestMessageService;
        this.jsMessageService = jsMessageService;
        this.windowManager = windowManager;
    }
    /**
     * Registers provided controller to the Browser object, so it can be acced by .NET
     * @param controller the controller to register
     */
    registerController(controller) {
        // Register message handler
        this.windowManager.registerMessageHandler(this);
        // Register the controller
        this.jsMessageService.registerController(controller);
    }
    /**
     * @internal
     * sendRequest method to be invoked from external. Handles the request and send the result back to .NET
     * @param message the message to handle
     */
    sendRequest(message) {
        // Take the request
        const request = JSON.parse(message);
        try {
            // handle request
            const result = this.jsMessageService.handleRequest(request);
            // Send result back to dot net
            this.jsRequestMessageService.sendRequest('OnResultReceived', [request.id, result]);
        }
        catch (error) {
            // When an error occurs we need to send the error message back
            this.jsRequestMessageService.sendRequest('OnErrorReceived', [request.id, error.message]);
        }
        return null;
    }
}
ReceiveMessageHandler.ɵfac = function ReceiveMessageHandler_Factory(t) { return new (t || ReceiveMessageHandler)(ɵngcc0.ɵɵinject(JSRequestMessageService), ɵngcc0.ɵɵinject(JsMessageService), ɵngcc0.ɵɵinject(WindowManagerService)); };
ReceiveMessageHandler.ɵprov = ɵɵdefineInjectable({ factory: function ReceiveMessageHandler_Factory() { return new ReceiveMessageHandler(ɵɵinject(JSRequestMessageService), ɵɵinject(JsMessageService), ɵɵinject(WindowManagerService)); }, token: ReceiveMessageHandler, providedIn: "root" });
ReceiveMessageHandler.ctorParameters = () => [
    { type: JSRequestMessageService },
    { type: JsMessageService },
    { type: WindowManagerService }
];
(function () { (typeof ngDevMode === "undefined" || ngDevMode) && ɵngcc0.ɵsetClassMetadata(ReceiveMessageHandler, [{
        type: Injectable,
        args: [{
                providedIn: 'root'
            }]
    }], function () { return [{ type: JSRequestMessageService }, { type: JsMessageService }, { type: WindowManagerService }]; }, null); })();

/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * Generated bundle index. Do not edit.
 */

export { DotNetRequestMessageService, ReceiveMessageHandler, WebBrowserBridgeModule, RequestMessageService as ɵa, WindowManagerService as ɵb, JSRequestMessageService as ɵc, JsMessageService as ɵd };


//# sourceMappingURL=mep-web-browser-bridge.js.map