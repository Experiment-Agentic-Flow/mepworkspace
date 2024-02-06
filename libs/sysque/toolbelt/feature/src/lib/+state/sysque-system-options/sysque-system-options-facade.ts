/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { ISystemOptionsFacade } from "../../../../../data-access/src/lib/domain/facades-models/sysque-system-options-facade-interface";
import { Observable, of } from "rxjs";
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";
import { Store } from "@ngrx/store";
import { UpdateSystemInfoSuccess } from "../toolbelt.actions";
import { selectSystemInfo } from "../tool-belt.selector";
import { BackendService } from '../../../../../../../sysque/toolbelt/utils/src';
import { SystemOptionsReturnCodes } from "../../sysque-system-options/sysque-system-options.component";
import { SystemInfo } from "../../../../../../../sysque/toolbelt/data-access/src/lib/domain/system-info";
import { SystemState } from "../../models/system-state";
import { GlobalConstants } from "../../constants/global-constants";
import { SysqueElectricalState } from "../../models/sysque-electrical-state";

@Injectable({
    providedIn: 'root'
})
export class SystemOptionsFacade implements ISystemOptionsFacade {
    constructor(private localStorageService: LocalStorageService,
        public store: Store, public backendService: BackendService) { }

    requestSystemOptions(nameOfRequest: string, systemName: string, selectedCategory: string, oldSystemName?: string): Observable<SystemOptionsReturnCodes> {
        const result = (nameOfRequest === 'OnCreateSystemDialogClick') ? this.backendService.messageHandler.sendRequest(nameOfRequest, [systemName, selectedCategory])
            : this.backendService.messageHandler.sendRequest(nameOfRequest, [systemName, oldSystemName, selectedCategory]);
        return of(result) as Observable<SystemOptionsReturnCodes>;
    }

    closeWindow() {
        this.backendService.messageHandler.sendRequest('OnCloseWindow');
    }

    windowResize(height: number) {
        this.backendService.messageHandler.sendRequest('ChangeHeight', [height]);
    }

    updateSystemInfo(sytemName: string) {
        
        let systemInfo = [];
        this.store.select(selectSystemInfo).subscribe((data: SystemInfo[]) => {
            systemInfo = data;
        });

        systemInfo.push(sytemName);
        this.store.dispatch(UpdateSystemInfoSuccess({ systemInfo: systemInfo }));
    }

    getSystemState(): SysqueElectricalState {
        // const scope = JSON.parse(localStorage.getItem('scope'));
        // const state = JSON.parse(localStorage.getItem(scope)) as SysqueElectricalState;

        const scope = this.localStorageService.getStorage('scope');
        const state = this.localStorageService.getStorage(scope) as SysqueElectricalState;
        return state;
    }

    showWindow() {
        this.backendService.onShowWindow();
    }
}
