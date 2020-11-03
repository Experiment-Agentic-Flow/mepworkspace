/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { MessageHandler } from './message-handler';
import * as ɵngcc0 from '@angular/core';
export declare class WindowManagerService {
    constructor();
    /**
     * @internal
     * Registers the MessageHandler to the window.
     */
    registerMessageHandler(messageHandler: MessageHandler): void;
    /**
     * @internal
     * Gets the dotnetmessagehandler (communication from JS->DotNet) from window.external
     */
    getDotNetMessageHandler(): MessageHandler;
    /**
     * @internal
     * Gets the getJSMessageHandler (communication from JS->DotNet) from window.external
     */
    getJsMessageHandler(): MessageHandler;
    static ɵfac: ɵngcc0.ɵɵFactoryDef<WindowManagerService, never>;
}

//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoid2luZG93LW1hbmFnZXIuc2VydmljZS5kLnRzIiwic291cmNlcyI6WyJ3aW5kb3ctbWFuYWdlci5zZXJ2aWNlLmQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUE7Ozs7O0FBSUE7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQWlCQSIsInNvdXJjZXNDb250ZW50IjpbIi8qIVxuICogQ29weXJpZ2h0IChjKSBUcmltYmxlIEluYy4gQWxsIHJpZ2h0cyByZXNlcnZlZFxuICovXG5pbXBvcnQgeyBNZXNzYWdlSGFuZGxlciB9IGZyb20gJy4vbWVzc2FnZS1oYW5kbGVyJztcbmV4cG9ydCBkZWNsYXJlIGNsYXNzIFdpbmRvd01hbmFnZXJTZXJ2aWNlIHtcbiAgICBjb25zdHJ1Y3RvcigpO1xuICAgIC8qKlxuICAgICAqIEBpbnRlcm5hbFxuICAgICAqIFJlZ2lzdGVycyB0aGUgTWVzc2FnZUhhbmRsZXIgdG8gdGhlIHdpbmRvdy5cbiAgICAgKi9cbiAgICByZWdpc3Rlck1lc3NhZ2VIYW5kbGVyKG1lc3NhZ2VIYW5kbGVyOiBNZXNzYWdlSGFuZGxlcik6IHZvaWQ7XG4gICAgLyoqXG4gICAgICogQGludGVybmFsXG4gICAgICogR2V0cyB0aGUgZG90bmV0bWVzc2FnZWhhbmRsZXIgKGNvbW11bmljYXRpb24gZnJvbSBKUy0+RG90TmV0KSBmcm9tIHdpbmRvdy5leHRlcm5hbFxuICAgICAqL1xuICAgIGdldERvdE5ldE1lc3NhZ2VIYW5kbGVyKCk6IE1lc3NhZ2VIYW5kbGVyO1xuICAgIC8qKlxuICAgICAqIEBpbnRlcm5hbFxuICAgICAqIEdldHMgdGhlIGdldEpTTWVzc2FnZUhhbmRsZXIgKGNvbW11bmljYXRpb24gZnJvbSBKUy0+RG90TmV0KSBmcm9tIHdpbmRvdy5leHRlcm5hbFxuICAgICAqL1xuICAgIGdldEpzTWVzc2FnZUhhbmRsZXIoKTogTWVzc2FnZUhhbmRsZXI7XG59XG4iXX0=