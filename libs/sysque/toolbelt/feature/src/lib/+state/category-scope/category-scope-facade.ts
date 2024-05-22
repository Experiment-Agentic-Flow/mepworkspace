/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { ICategoryScopeFacade } from '../../../../../data-access/src/lib/domain/facades-models/category-scope-facade-interface';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { BehaviorSubject } from 'rxjs';
import { RightClickMenuUpdater } from '../../../../../utils/src/lib/common-helper/right-click-menu-updater';
import { TooltipItemInfo } from '../../../../../utils/src/lib/common-helper//tooltip-item-info';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { TooltipItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item';
import { GlobalConstants } from '../../constants/global-constants';
import { MenuItemProperties } from '../../models/menu-item-properties';
import { FittingDefaultReturnCodes } from '../../models/fitting-default-return-codes';
import { FittingEnableDisableReturnCodes } from '../../models/fitting-enable-disable-return-codes';
import { DeleteItemReturnCodes } from '../../models/delete-item-return-codes';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { Store } from '@ngrx/store';
import { sendPopupRoutingAction } from '../../+state/toolbelt.actions';
import { GetAddFamilyInformationDialogType } from '../add-family-information/add-family-information-actions';
import { AddFamilyInformationTypeDialog, InputData } from '../../models/family-information-model';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { AddFittingsReceiveController } from '../../receive-controllers/add-fittings-receive-controller';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { DockableReceiveController } from '../../receive-controllers/dockable-receive-controller';
import { DockableDrawingObject } from '../../models/dockable-drawing-object';
import { IFamilyInformationItem } from '../../components/add-family-information/add-family-information-types';
import { SysQueStateService } from '../../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';

@Injectable({
  providedIn: 'root',
})
export class CategoryScopeFacade implements ICategoryScopeFacade {
  windowKey: BehaviorSubject<string> = new BehaviorSubject<string>('');
  constructor(
    private readonly receiveMessageHandler: ReceiveMessageHandler,
    private localStorageService: LocalStorageService,
    private backendService: BackendService,
    private store: Store,
    private sysqueStateService: SysQueStateService
  ) {
    this.receiveMessageHandler.registerController(
      new AddFittingsReceiveController(this.localStorageService, this.sysqueStateService)
    );
  }

  registerControllers(): void {
    if (this.windowKey.value === 'adf' || this.windowKey.value === 'src') {
      this.receiveMessageHandler.registerController(new AddFittingsReceiveController(this.localStorageService, this.sysqueStateService));
    } else if (this.windowKey.value === 'sp') {
      this.receiveMessageHandler.registerController(new DockableReceiveController(this.localStorageService));
    }
  }

  sendDrawingOptions(drawingAction: string, drawingObjectProperties: DockableDrawingObject): void {
    this.backendService.messageHandler.sendRequest(drawingAction, [drawingObjectProperties]);
  }

  getLocalStorageUpdate(): BehaviorSubject<string> {
    return this.localStorageService.localStorageUpdate$;
  }

  getLocalStorage(key: string): SysqueElectricalState | any {
    return this.localStorageService.getStorage(key);
  }

  updateLocalStorage(key: string, value: any): void {
    this.localStorageService.updateDispatchLocalStorage(key, value);
  }

  menuItemsUpdate(item: Item, defaultCategory: string, windowName: string, selectedCategory: string): any {
    return new RightClickMenuUpdater().menuItemsUpdate(item, defaultCategory, windowName, selectedCategory);
  }

  downloadFitting(itemId: string): boolean {
    return this.backendService.downloadFitting(itemId);
  }

  getFittings(systemName: string, categoryName: string): Item[] {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.GetFittingsBySystemNameAndCategory, [
      systemName,
      categoryName
    ]);
  }

  getTooltipItemInfo(item: Item, category: string): TooltipItem[] {
    return new TooltipItemInfo().getTooltipItemInfo(item, category);
  }

  setRemoveDefaultFitting(menuItemFitting: MenuItemProperties, isDefault: boolean): FittingDefaultReturnCodes {
    return this.backendService.setRemoveDefaultFitting(menuItemFitting, isDefault);
  }

  getLocalStorageUpdateForManageDest(): void {
    this.localStorageService.localStorageUpdate$.next(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE);
  }

  enableDisableFitting(menuItemFitting: MenuItemProperties): FittingEnableDisableReturnCodes {
    return this.backendService.enableDisableFitting(menuItemFitting);
  }

  getLocalStorageUpdateForCopiedItems(): string[] {
    return this.localStorageService.getStorage(GlobalConstants.CopiedItems);
  }

  deleteItem(menuItemProperties: MenuItemProperties): DeleteItemReturnCodes {
    return this.backendService.deleteItem(menuItemProperties);
  }

  getSystemState(): any {
    return this.localStorageService.getStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
  }

  public getAddFamilyInformationDialogType(item: IFamilyInformationItem): void {
    //set selected system
    const selectedSystem =
      this.localStorageService.getStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY).selectedSystem ?? '';
    item.systemName = selectedSystem;
    const selectedCategory =
      this.localStorageService.getStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY).selectedCategory ?? '';
      item.category = selectedCategory;
    this.localStorageService.updateDispatchLocalStorage(GlobalConstants.FAMILY_INFORMATION_ITEM, item);
    //dispatch action to get dialog type
    let inputData = new InputData(item);
    this.store.dispatch(GetAddFamilyInformationDialogType({ data: inputData }));
  }

  public createAddFamilyInformationBasedOnItemType(dialogType: AddFamilyInformationTypeDialog): void {
    let sysquePopupConfig = new SysquePopupConfig();
    switch (dialogType) {
      case AddFamilyInformationTypeDialog.CableTrayDialog:
        createDialog(sysquePopupConfig, GlobalConstants.CABLE_TRAY_FAMILY_INFORMATION_DIALOG);
        this.store.dispatch(
          sendPopupRoutingAction({
            route: GlobalConstants.CABLE_TRAY_FAMILY_INFORMATION_DIALOG,
            width: sysquePopupConfig.width,
            height: sysquePopupConfig.height
          })
        );
        break;
      case AddFamilyInformationTypeDialog.ConduitDialog:
        createDialog(sysquePopupConfig, GlobalConstants.CONDUIT_FAMILY_INFORMATION_DIALOG);
        this.store.dispatch(
          sendPopupRoutingAction({
            route: GlobalConstants.CONDUIT_FAMILY_INFORMATION_DIALOG,
            width: sysquePopupConfig.width,
            height: sysquePopupConfig.height
          })
        );
        break;
        case AddFamilyInformationTypeDialog.JunctionBoxFamilyInformationDialog:
          createDialog(sysquePopupConfig, GlobalConstants.JUNCTION_BOX_FAMILY_INFORMATION_DIALOG);
          this.store.dispatch(
            sendPopupRoutingAction({
              route: GlobalConstants.JUNCTION_BOX_FAMILY_INFORMATION_DIALOG,
              width: sysquePopupConfig.width,
              height: sysquePopupConfig.height
            })
          );
          break;
      default:
        break;
    }
  }
}
