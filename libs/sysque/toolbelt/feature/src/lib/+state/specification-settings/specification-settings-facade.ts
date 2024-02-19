/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { ISpecificationSettingsFacade } from "../../../../../data-access/src/lib/domain/facades-models/specification-settings-facade-interface";
import { BackendService } from '../../../../../../../sysque/toolbelt/utils/src';

@Injectable({
    providedIn: 'root'
})
export class SpecificationSettingsFacade implements ISpecificationSettingsFacade {
    constructor(public backendService: BackendService) { }

    closeWindow() {
        this.backendService.messageHandler.sendRequest('OnCloseWindow');
    }

    windowResize(height: number) {
        if (height > 0) {
            this.backendService.messageHandler.sendRequest('ChangeHeight', [height]);
        }
    }

    showWindow() {
        this.backendService.onShowWindow();
    }
}
