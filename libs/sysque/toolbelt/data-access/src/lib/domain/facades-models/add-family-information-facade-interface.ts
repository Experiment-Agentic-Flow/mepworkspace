/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";
import { SysqueSizeRangeItemsVM } from "libs/sysque/shared/ui/src/lib/models/sysque-size-range-vm";
import { Item } from "../item";
import { FamilyInformationItem, connectorDescription } from "libs/sysque/toolbelt/feature/src/lib/models/family-information-model";

export interface IAddFamilyInformationFacade {

    showWindow(): void;
    convertCableTrayStringToSysqueSizeRangeVM(data: string): SysqueSizeRangeItemsVM[];
    convertCableTraySysqueSizeRangeVMToString(data: SysqueSizeRangeItemsVM[]): string;
    getFamilyInformationItem(): Item;
    getFamilyInformationResponse(): FamilyInformationItem;
    getCableTrayConnectors(): connectorDescription[];
}

export const ADD_FAMILY_INFORMATION_FACADE_TOKEN = new InjectionToken<IAddFamilyInformationFacade>('ADD_FAMILY_INFORMATION_FACADE_TOKEN');