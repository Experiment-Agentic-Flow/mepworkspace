/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { IAboutDialogFacade } from "../../../../../data-access/src/lib/domain/facades-models/about-dialog-facade-interface";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";

@Injectable({
    providedIn: 'root'
})
export class AboutDialogFacade implements IAboutDialogFacade{
    constructor(public messageHandler: DotNetRequestMessageService){}

    closeWindow() {
        this.messageHandler.sendRequest('OnCloseWindow');
    }
    
    getUserData(nameOfRequest: string) {
       return this.messageHandler.sendRequest(nameOfRequest);
    }
}