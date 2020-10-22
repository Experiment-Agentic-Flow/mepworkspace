/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { MessageHandler } from '../common/message-handler';
import { JSRequestMessageService } from './js-request-message.service';
import { JsMessageService } from './js-message.service';
import { WindowManagerService } from '../common/window-manager.service';
import * as ɵngcc0 from '@angular/core';
export declare class ReceiveMessageHandler implements MessageHandler {
    private jsRequestMessageService;
    private jsMessageService;
    private windowManager;
    constructor(jsRequestMessageService: JSRequestMessageService, jsMessageService: JsMessageService, windowManager: WindowManagerService);
    /**
     * Registers provided controller to the Browser object, so it can be acced by .NET
     * @param controller the controller to register
     */
    registerController(controller: any): void;
    /**
     * @internal
     * sendRequest method to be invoked from external. Handles the request and send the result back to .NET
     * @param message the message to handle
     */
    sendRequest(message: string): string;
    static ɵfac: ɵngcc0.ɵɵFactoryDef<ReceiveMessageHandler, never>;
}

//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicmVjZWl2ZS1tZXNzYWdlLWhhbmRsZXIuZC50cyIsInNvdXJjZXMiOlsicmVjZWl2ZS1tZXNzYWdlLWhhbmRsZXIuZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQTs7Ozs7Ozs7QUFPQTs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFnQkEiLCJzb3VyY2VzQ29udGVudCI6WyIvKiFcbiAqIENvcHlyaWdodCAoYykgVHJpbWJsZSBJbmMuIEFsbCByaWdodHMgcmVzZXJ2ZWRcbiAqL1xuaW1wb3J0IHsgTWVzc2FnZUhhbmRsZXIgfSBmcm9tICcuLi9jb21tb24vbWVzc2FnZS1oYW5kbGVyJztcbmltcG9ydCB7IEpTUmVxdWVzdE1lc3NhZ2VTZXJ2aWNlIH0gZnJvbSAnLi9qcy1yZXF1ZXN0LW1lc3NhZ2Uuc2VydmljZSc7XG5pbXBvcnQgeyBKc01lc3NhZ2VTZXJ2aWNlIH0gZnJvbSAnLi9qcy1tZXNzYWdlLnNlcnZpY2UnO1xuaW1wb3J0IHsgV2luZG93TWFuYWdlclNlcnZpY2UgfSBmcm9tICcuLi9jb21tb24vd2luZG93LW1hbmFnZXIuc2VydmljZSc7XG5leHBvcnQgZGVjbGFyZSBjbGFzcyBSZWNlaXZlTWVzc2FnZUhhbmRsZXIgaW1wbGVtZW50cyBNZXNzYWdlSGFuZGxlciB7XG4gICAgcHJpdmF0ZSBqc1JlcXVlc3RNZXNzYWdlU2VydmljZTtcbiAgICBwcml2YXRlIGpzTWVzc2FnZVNlcnZpY2U7XG4gICAgcHJpdmF0ZSB3aW5kb3dNYW5hZ2VyO1xuICAgIGNvbnN0cnVjdG9yKGpzUmVxdWVzdE1lc3NhZ2VTZXJ2aWNlOiBKU1JlcXVlc3RNZXNzYWdlU2VydmljZSwganNNZXNzYWdlU2VydmljZTogSnNNZXNzYWdlU2VydmljZSwgd2luZG93TWFuYWdlcjogV2luZG93TWFuYWdlclNlcnZpY2UpO1xuICAgIC8qKlxuICAgICAqIFJlZ2lzdGVycyBwcm92aWRlZCBjb250cm9sbGVyIHRvIHRoZSBCcm93c2VyIG9iamVjdCwgc28gaXQgY2FuIGJlIGFjY2VkIGJ5IC5ORVRcbiAgICAgKiBAcGFyYW0gY29udHJvbGxlciB0aGUgY29udHJvbGxlciB0byByZWdpc3RlclxuICAgICAqL1xuICAgIHJlZ2lzdGVyQ29udHJvbGxlcihjb250cm9sbGVyOiBhbnkpOiB2b2lkO1xuICAgIC8qKlxuICAgICAqIEBpbnRlcm5hbFxuICAgICAqIHNlbmRSZXF1ZXN0IG1ldGhvZCB0byBiZSBpbnZva2VkIGZyb20gZXh0ZXJuYWwuIEhhbmRsZXMgdGhlIHJlcXVlc3QgYW5kIHNlbmQgdGhlIHJlc3VsdCBiYWNrIHRvIC5ORVRcbiAgICAgKiBAcGFyYW0gbWVzc2FnZSB0aGUgbWVzc2FnZSB0byBoYW5kbGVcbiAgICAgKi9cbiAgICBzZW5kUmVxdWVzdChtZXNzYWdlOiBzdHJpbmcpOiBzdHJpbmc7XG59XG4iXX0=