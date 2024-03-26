/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";
import { Store } from "@ngrx/store";
import { UpdateSystemInfoSuccess } from "../toolbelt.actions";
import { selectSystemInfo } from "../tool-belt.selector";
import { BackendService } from '../../../../../../../sysque/toolbelt/utils/src';
import { SystemOptionsReturnCodes } from "../../sysque-system-options/sysque-system-category-options.component";
import { SystemInfo } from "../../../../../../../sysque/toolbelt/data-access/src/lib/domain/system-info";
import { SystemState } from "../../models/system-state";
import { GlobalConstants } from "../../constants/global-constants";
import { IRemoveSystemFacade } from "libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/remove-system-facade-interface";
import { SysqueElectricalState } from "../../models/sysque-electrical-state";

@Injectable({
    providedIn: 'root'
})
export class RemoveSystemFacade implements IRemoveSystemFacade {
    constructor(private localStorageService: LocalStorageService,
         public store: Store, public backendService:BackendService) { }
         
    removeSystem(nameOfRequest: string, systemName: string): Observable<SystemOptionsReturnCodes> {
        return this.backendService.messageHandler.sendRequest(nameOfRequest, [systemName]);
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
        const scope = this.localStorageService.getStorage('scope');
        return this.localStorageService.getStorage(scope);
    }

    showWindow() {
        this.backendService.onShowWindow();
    }
}