/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { ISystemOptionsFacade } from "../../../../../data-access/src/lib/domain/facades-models/sysque-system-options-facade-interface";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { Observable } from "rxjs";
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";
import { Store } from "@ngrx/store";
import { UpdateSystemInfoSuccess } from "../toolbelt.actions";
import { selectSystemInfo } from "../tool-belt.selector";
import { BackendService } from '../../../../../../../sysque/toolbelt/utils/src';

@Injectable({
    providedIn: 'root'
})
export class SystemOptionsFacade implements ISystemOptionsFacade {
    constructor(public messageHandler: DotNetRequestMessageService, private localStorageService: LocalStorageService,
         public store: Store, public backendService:BackendService) { }

    requestSystemOptions(nameOfRequest: string, systemName: string, selectedCategory: string, oldSystemName?: string): Observable<any> {
        return oldSystemName == undefined ? this.messageHandler.sendRequest(nameOfRequest, [systemName, selectedCategory])
            : this.messageHandler.sendRequest(nameOfRequest, [systemName, oldSystemName, selectedCategory]);
    }

    closeWindow() {
        this.messageHandler.sendRequest('OnCloseWindow');
    }

    windowResize(height: number) {
        this.messageHandler.sendRequest('ChangeHeight', [height]);
    }

    updateSystemInfo(sytemName: string) {
        let systemInfo = [];
        this.store.select(selectSystemInfo).subscribe((data: any) => {
            systemInfo = data;
        });

        systemInfo.push(sytemName);
        this.store.dispatch(UpdateSystemInfoSuccess({ systemInfo: systemInfo }));
    }

    getLocalStorageItem(key: string): string {
        return this.localStorageService.getStorage(key);
    }

    showWindow() {
        this.backendService.onShowWindow();
    }
}