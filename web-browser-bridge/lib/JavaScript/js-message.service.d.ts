/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { JsonRequest } from './json-request';
import * as ɵngcc0 from '@angular/core';
export declare class JsMessageService {
    constructor();
    private controller;
    private methods;
    /**
     * @internal
     * Registers provided controller to the Browser object, so it can be acced by .NET
     * @param controller the controller to register.
     */
    registerController(controller: any): void;
    /**
     * @internal
     */
    handleRequest(request: JsonRequest): any;
    static ɵfac: ɵngcc0.ɵɵFactoryDeclaration<JsMessageService, never>;
}

//# sourceMappingURL=js-message.service.d.ts.map