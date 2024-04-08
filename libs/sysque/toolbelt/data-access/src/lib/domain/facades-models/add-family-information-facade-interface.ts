/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from "@angular/core";
import { SysqueSizeRangeVM } from "libs/sysque/shared/ui/src/lib/models/sysque-size-range-vm";

export interface IAddFamilyInformationFacade {

    showWindow(): void;
    convertCableTrayStringToSysqueSizeRangeVM(data: string): SysqueSizeRangeVM[];
    convertCableTraySysqueSizeRangeVMToString(data: SysqueSizeRangeVM[]): string;
}

export const ADD_FAMILY_INFORMATION_FACADE_TOKEN = new InjectionToken<IAddFamilyInformationFacade>('ADD_FAMILY_INFORMATION_FACADE_TOKEN');