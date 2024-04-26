/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { SystemDef } from '../system-def';
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';

export interface IImportSystemsFacade {
    closeWindow(): void;
    windowResize(height: number, width: number): void;
    showWindow(): void;
    getAllImportSystems(filePath: string): SystemDef[];
    getSystemsFromConfiguration(): SystemDef[];
    getLocalStorageForImportSystemsFile(): string;
    importSystemsLogic(importSystems: SystemDef[], filePath: string): SystemManagerExportReturnCodes;
}

export const IMPORT_SYSTEMS_FACADE_TOKEN = new InjectionToken<IImportSystemsFacade>('IMPORT_SYSTEMS_FACADE_TOKEN');