/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { ConvertSystemInfo } from '../../../../../feature/src/lib/models/convert-system-info';
import { ConvertOptionReturnCodes } from '../../../../../feature/src/lib/models/place-coupling-return-codes';
import { ConvertOptionState } from '../../../../../feature/src/lib/models/convert-option-state';

export interface IConvertOptionsFacade {
    changeDialogSizes(height: number): void;
    saveData(convertSystemInfo: ConvertSystemInfo): void;
    updateRetianvalue(value: boolean): void;
    updateIsIgnoreValue(value: boolean): void;
    getInitialData(): ConvertSystemInfo;
    closeWindow(): void;
    validateSelection(convertOptionState: ConvertOptionState): ConvertOptionReturnCodes;
    registerControllers(): void;
    updateLocalStorage(key: string, value: any): void;
    getLocalStorage(key: string): any;
}

export const CONVERT_OPTIONS_FACADE_TOKEN = new InjectionToken<IConvertOptionsFacade>('CONVERT_OPTIONS_FACADE_TOKEN');