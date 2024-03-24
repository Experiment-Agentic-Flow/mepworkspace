/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { ICableTraySystemFacade } from '../../../../../data-access/src/lib/domain/facades-models/cable-tray-system-facade-interface';
import { GlobalConstants } from '../../constants/global-constants';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CableTraySystemFacade implements ICableTraySystemFacade {

    constructor(private localStorageService: LocalStorageService, private backendService: BackendService) { }

    applyWireFillSpec(projectName: string, wireFillSpecName: string, systemName: string): void {
        return this.backendService.messageHandler.sendRequest(GlobalConstants.ApplyWireFillSpec, [projectName, wireFillSpecName, systemName]);
    }

    getLocalStorage(key: string): any {
        return this.localStorageService.getStorage(key);
    }
}