/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";
import { SysqueSizeRangeItemsVM } from "libs/sysque/shared/ui/src/lib/models/sysque-size-range-vm";

export interface IAddFamilyInformationFacade {

    showWindow(): void;
    convertCableTrayStringToSysqueSizeRangeVM(data: string): SysqueSizeRangeItemsVM[];
    convertCableTraySysqueSizeRangeVMToString(data: SysqueSizeRangeItemsVM[]): string;
}

export const ADD_FAMILY_INFORMATION_FACADE_TOKEN = new InjectionToken<IAddFamilyInformationFacade>('ADD_FAMILY_INFORMATION_FACADE_TOKEN');