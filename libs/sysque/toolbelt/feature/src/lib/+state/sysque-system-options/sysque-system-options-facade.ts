/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { ISystemOptionsFacade } from "../../../../../data-access/src/lib/domain/facades-models/sysque-system-options-facade-interface";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class SystemOptionsFacade implements ISystemOptionsFacade{
    constructor(public messageHandler: DotNetRequestMessageService){}
    requestSystemOptions(nameOfRequest: string, systemName: string, selectedCategory: string, oldSystemName?: string): Observable<any> {
        return oldSystemName == undefined ? this.messageHandler.sendRequest(nameOfRequest, [systemName, selectedCategory])
            : this.messageHandler.sendRequest(nameOfRequest, [systemName, oldSystemName, selectedCategory]);
    }

    closeWindow(): Observable<boolean> {
        return  this.messageHandler.sendRequest('OnCloseWindow', []);
    }

    windowResize(height: number) {
        this.messageHandler.sendRequest('ChangeHeight', [height]);
    }
}