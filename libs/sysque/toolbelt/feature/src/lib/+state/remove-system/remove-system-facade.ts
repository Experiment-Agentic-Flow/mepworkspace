/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { IRemoveSystemFacade } from "../../../../../data-access/src/lib/domain/facades-models/remove-system-facade-interface";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class RemoveSystemFacade implements IRemoveSystemFacade {
    constructor(public messageHandler: DotNetRequestMessageService) { }
    removeSystem(nameOfRequest: string, systemName: string): Observable<any> {
        return this.messageHandler.sendRequest(nameOfRequest, [systemName]);
    }
    
    closeWindow(): Observable<boolean> {
        return this.messageHandler.sendRequest('OnCloseWindow', []);
    }

    windowResize(height: number) {
        this.messageHandler.sendRequest('ChangeHeight', [height]);
    }
}