/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { IImportSystemsFacade } from '../../../../../data-access/src/lib/domain/facades-models/import-systems-facade-interface';
import { BackendService, LocalStorageService } from '../../../../../utils/src';
import { GlobalConstants } from '../../constants/global-constants';
import { SystemDef } from '../../../../../data-access/src/lib/domain/system-def';
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';

@Injectable({
  providedIn: 'root',
})
export class ImportSystemsFacade implements IImportSystemsFacade {
  constructor(
    public backendService: BackendService,
    private localStorageService: LocalStorageService
  ) {}

  public closeWindow(): void {
    this.backendService.onCloseWindow();
  }

  public windowResize(height: number, width: number): void {
    if (height > 0 && width > 0) {
      this.backendService.changeHeightAndWidth(height, width);
    }
  }

  public showWindow(): void {
    this.backendService.onShowWindow();
  }

  public getAllImportSystems(filePath: string): SystemDef[] {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.GetAllImportSystems, [filePath]);
  }

  public getSystemsFromConfiguration(): SystemDef[]{
    return this.backendService.messageHandler.sendRequest(GlobalConstants.GetSystemsFromConfiguration);
  }

  public getLocalStorageForImportSystemsFile(): string {
    return this.localStorageService.getStorage(GlobalConstants.IMPORT_SYSTEMS_FILE);
  }

  public importSystemsLogic(importSystems: SystemDef[], filePath: string): SystemManagerExportReturnCodes{
    return this.backendService.messageHandler.sendRequest(GlobalConstants.ImportSystemsLogic, [importSystems, filePath]);
  }
}
