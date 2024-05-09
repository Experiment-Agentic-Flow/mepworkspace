/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { IProjectDataFacade } from '../../../../../data-access/src/lib/domain/facades-models/project-data-facade-interface';
import { ProjectDataService } from '../../../../../utils/src';
import { GlobalConstants } from '../../constants/global-constants';
import { Item, Param, ParamSize } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { Observable } from 'rxjs';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { AssignProjectDataReceiveController } from '../../receive-controllers/assign-project-data-receive-controller';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';

@Injectable({
  providedIn: 'root',
})
export class ProjectDataFacade implements IProjectDataFacade {
  constructor(
    public projectDataService: ProjectDataService,
    private localStorageService: LocalStorageService,
    private readonly receiveMessageHandler: ReceiveMessageHandler
  ) {
    this.receiveMessageHandler.registerController(new AssignProjectDataReceiveController(this.localStorageService));
  }

  public exportExcelClick(parameterSizes: ParamSize[], fileName: string): void {
    this.projectDataService.exportExcelClick(parameterSizes, fileName);
  }

  public importExcelClick(parameterSizes: ParamSize[]): void {
    this.projectDataService.importExcelClick(parameterSizes);
  }

  public changeDialogDimensions(height: number): Observable<string> {
    return this.projectDataService.changeDialogDimensions(height);
  }

  public updateLocalStorage(key: string, value: any): void {
    this.localStorageService.updateDispatchLocalStorage(key, value);
  }

  public readParametersFromDocument(selectedCategory: string): Observable<Param[]> {
    return this.projectDataService.readParametersFromDocument(selectedCategory);
  }

  public getStorage(key: string): SysqueElectricalState | Param {
    return this.localStorageService.getStorage(key);
  }

  public getFamilyInformationResponse(): Item {
    return this.localStorageService.getStorage(GlobalConstants.FAMILY_INFORMATION_ITEM) as Item;
  }

  public onModifyMenuItemClick(height: number, width: number): void {
    this.projectDataService.onModifyMenuItemClick(height, width);
  }

  public closeWindow(): void {
    this.projectDataService.onCloseWindow();
  }
}
