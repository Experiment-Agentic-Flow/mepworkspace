/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { IProjectDataFacade } from '../../../../../data-access/src/lib/domain/facades-models/project-data-facade-interface';
import { BackendService, ProjectDataService } from '../../../../../utils/src';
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
  constructor(public projectDataService: ProjectDataService, private localStorageService: LocalStorageService,private readonly receiveMessageHandler: ReceiveMessageHandler,) {
    this.receiveMessageHandler.registerController(new AssignProjectDataReceiveController(this.localStorageService));
  }
 
  exportExcelClick(paramSizes: ParamSize[], fileName: string): void {
    this.projectDataService.exportExcelClick(paramSizes,fileName);
  }

  importExcelClick(paramSizes : ParamSize[]): void {
   this.projectDataService.importExcelClick(paramSizes);
  }

  changeDialogDimensions(height: number): Observable<string> {
   return this.projectDataService.changeDialogDimensions(height);
  }

  

  updateLocalStorage(key: string, value: any) {
    this.localStorageService.updateDispatchLocalStorage(key, value);
  }

  readParametersFromDocument(selectedCategory: string): Observable<Param[]> {
    return this.projectDataService.readParametersFromDocument(selectedCategory);
  }

  getStorage(key: string): SysqueElectricalState | Param {
    return this.localStorageService.getStorage(key);
  }

  public getFamilyInformationResponse(): Item {
    return this.localStorageService.getStorage(GlobalConstants.FAMILY_INFORMATION_ITEM) as Item;
  }

  closeWindow(): void {
    this.projectDataService.onCloseWindow();
  }

  showWindow(): void {
    this.projectDataService.onShowWindow();
  }
  
  onModifyMenuItemClick(height: number, width: number): void {
    this.projectDataService.onModifyMenuItemClick(height, width);
  }
}
