/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IAddFamilyInformationFacade } from "@hcworkspace/sysque/toolbelt/data-access";
import { Injectable } from "@angular/core";
import { BackendService } from "../../../../../utils/src/lib/sysque-backend/backend.service";
import { convertCableTrayStringToSysqueSizeRangeVM, convertCableTraySysqueSizeRangeVMToString } from "../../../../../utils/src/lib/family-information.utils";
import { SysqueSizeRangeVM } from "libs/sysque/shared/ui/src/lib/models/sysque-size-range-vm";

@Injectable({ providedIn: 'root' })
export class AddFamilyInformationFacade implements IAddFamilyInformationFacade {

    constructor(private backendService: BackendService) {

    }
    showWindow(): void {
        this.backendService.onShowWindow();
    }

    convertCableTrayStringToSysqueSizeRangeVM(data: string): SysqueSizeRangeVM[] {
        return convertCableTrayStringToSysqueSizeRangeVM(data);
    }

    convertCableTraySysqueSizeRangeVMToString(data: SysqueSizeRangeVM[]): string {
        return convertCableTraySysqueSizeRangeVMToString(data);
    }

}