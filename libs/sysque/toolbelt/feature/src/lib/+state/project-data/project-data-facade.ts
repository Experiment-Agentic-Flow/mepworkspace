/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { IProjectDataFacade } from '../../../../../data-access/src/lib/domain/facades-models/project-data-facade-interface';
import { ProjectDataService } from '../../../../../utils/src';
import { GlobalConstants } from '../../constants/global-constants';
import {
  IFamilyInformationItem,
  Param,
  ParamSize,
} from '../../components/add-family-information/add-family-information-types';
import { Observable } from 'rxjs';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { AssignProjectDataReceiveController } from '../../receive-controllers/assign-project-data-receive-controller';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { Store } from '@ngrx/store';
import { sendPopupRoutingAction } from '../toolbelt.actions';

@Injectable({
  providedIn: 'root',
})
export class ProjectDataFacade implements IProjectDataFacade {
  constructor(
    public projectDataService: ProjectDataService,
    private localStorageService: LocalStorageService,
    private readonly receiveMessageHandler: ReceiveMessageHandler, private store: Store
  ) {
    this.receiveMessageHandler.registerController(new AssignProjectDataReceiveController(this.localStorageService));
  }

  public getProjectParametersFromStorage(): Param[] {
    return this.localStorageService.getStorage(GlobalConstants.PROJECT_PARAMS);
  }

  public getEditFamilyItem(): Param[] {
    return this.localStorageService.getStorage(GlobalConstants.EDIT_FAMILY_INFORMATION_ITEM);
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

  public getStorage(key: string): SysqueElectricalState | Param[] {
    return this.localStorageService.getStorage(key);
  }

  public getFamilyInformationResponse(): IFamilyInformationItem {
    return this.localStorageService.getStorage(GlobalConstants.FAMILY_INFORMATION_ITEM) as IFamilyInformationItem;
  }

  /**
   * Handles the click event when the modify menu item is clicked.
   *
   * @param dialogRoute - The route of the dialog to open.
   * @param height - The height of the dialog.
   * @param width - The width of the dialog.
   */
  public onModifyMenuItemClick(dialogRoute: string, height: number, width: number): void {
    this.projectDataService.onModifyMenuItemClick(dialogRoute, height, width);
  }

  public closeWindow(): void {
    this.projectDataService.onCloseWindow();
  }

  public onClickedToOpenOtherWindow(dialogRoute:string): void {
    let sysquePopupConfig = new SysquePopupConfig();
    createDialog(sysquePopupConfig,dialogRoute );
    this.store.dispatch(
      sendPopupRoutingAction({
        route: dialogRoute,
        width: sysquePopupConfig.width,
        height: sysquePopupConfig.height,
      })
    );
  }
}
