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
    static ɵfac: ɵngcc0.ɵɵFactoryDeclaration<WindowManagerService, never>;
}

//# sourceMappingURL=window-manager.service.d.ts.map