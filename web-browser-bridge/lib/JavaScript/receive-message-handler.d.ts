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
    static ɵfac: ɵngcc0.ɵɵFactoryDeclaration<ReceiveMessageHandler, never>;
}

//# sourceMappingURL=receive-message-handler.d.ts.map