/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { WindowManagerService } from '../common/window-manager.service';
import { MessageHandler } from '../common/message-handler';
import { RequestMessageService } from '../common/request-message.service';
import * as ɵngcc0 from '@angular/core';
export declare class DotNetRequestMessageService extends RequestMessageService {
    protected messageHandler: MessageHandler;
    constructor(windowManager: WindowManagerService);
    messageHandlerAvailable(): boolean;
    static ɵfac: ɵngcc0.ɵɵFactoryDeclaration<DotNetRequestMessageService, never>;
}

//# sourceMappingURL=dot-net-request-message.service.d.ts.map