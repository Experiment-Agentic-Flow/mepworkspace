/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { MessageHandler } from './message-handler';
import * as ɵngcc0 from '@angular/core';
export declare abstract class RequestMessageService {
    protected abstract messageHandler: MessageHandler;
    /**
     * Sends a request from JS to .NET or Vice Versa
     * @param method The name of the method to send the request to
     * @param params the parameters to pass with the request
     */
    sendRequest(method: string, params?: any): any;
    private parseResponse;
    private createRequest;
    static ɵfac: ɵngcc0.ɵɵFactoryDeclaration<RequestMessageService, never>;
}

//# sourceMappingURL=request-message.service.d.ts.map