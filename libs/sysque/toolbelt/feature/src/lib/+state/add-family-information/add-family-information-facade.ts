/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IAddFamilyInformationFacade } from "libs/sysque/toolbelt/data-access/src/lib/domain/facades-models/add-family-information-facade-interface";
import { Injectable } from "@angular/core";
import { convertCableTrayStringToSysqueSizeRangeVM, convertCableTraySysqueSizeRangeVMToString, getCableTrayConnectors } from "../../../../../utils/src/lib/family-information.utils";
import { SysqueSizeRangeItemsVM } from "libs/sysque/shared/ui/src/lib/models/sysque-size-range-vm";
import { FamilyInformationService } from "../../../../../utils/src/lib/sysque-backend/family-information.service";
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";
import { GlobalConstants } from "../../constants/global-constants";
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";
import { FamilyInformationItem, connectorDescription } from "../../models/family-information-model";

@Injectable({ providedIn: 'root' })
export class AddFamilyInformationFacade implements IAddFamilyInformationFacade {

    constructor(
        private localStorageService: LocalStorageService,
        private familyInformationService: FamilyInformationService
    ) {}

    public showWindow(): void {
        this.familyInformationService.onShowWindow();
    }

    public convertCableTrayStringToSysqueSizeRangeVM(data: string): SysqueSizeRangeItemsVM[] {
        return convertCableTrayStringToSysqueSizeRangeVM(data);
    }

    public convertCableTraySysqueSizeRangeVMToString(data: SysqueSizeRangeItemsVM[]): string {
        return convertCableTraySysqueSizeRangeVMToString(data);
    }

    public getFamilyInformationItem(): Item {
        return this.localStorageService.getStorage(GlobalConstants.FAMILY_INFIORMATION_ITEM) as Item;
    }

    public getFamilyInformationResponse(): FamilyInformationItem {
        return this.localStorageService.getStorage(GlobalConstants.FAMILY_INFORMATION_RESPONSE) as FamilyInformationItem;
    }

    public getCableTrayConnectors(): connectorDescription[] {
        return  getCableTrayConnectors();
    }

}