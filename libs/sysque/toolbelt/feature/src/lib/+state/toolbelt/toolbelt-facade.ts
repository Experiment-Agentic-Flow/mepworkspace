/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { IToolbeltFacade } from '@hcworkspace/sysque/toolbelt/data-access';
import { Store } from '@ngrx/store';
import { getProcessFittingStatus, sendPopupRoutingAction, updateOnlyFitting } from '../toolbelt.actions';
import { BackendService, LocalStorageService } from '../../../../../../../sysque/toolbelt/utils/src';
import { Observable, of } from 'rxjs';
import { selectProcessFittStatus } from '../tool-belt.selector';
import { BooleanObject } from '../../models/boolean-object';
import { RotationElementReturnCodes } from '../../../../../../shared/ui/src/lib/enums/rotation-element-return-codes';
import { ShiftElementReturnCodes } from '../../../../../../shared/ui/src/lib/enums/shift-element-return-codes';
import { GlobalConstants } from '../../constants/global-constants';
import { ShiftElementDirections } from 'libs/sysque/shared/ui/src/lib/enums/shift-element-directions';
import { RotationDirection } from '../../models/rotation-direction';

@Injectable({ providedIn: 'root' })
export class ToolbeltFacade implements IToolbeltFacade {
  constructor(
    public store: Store,
    public backendService: BackendService,
    private localStorageService: LocalStorageService
  ) {}

  updateLocalStorage(key: string, value: any) {
    this.localStorageService.updateStorage(key, value);
  }

  getLocalStorage(key: string) {
    return this.localStorageService.getStorage(key);
  }

  sendPopupRoutingWpfDialogs(itemName: string, selectedSystemName: string): void {
    this.backendService.messageHandler.sendRequest(GlobalConstants.HandleWpfDialogs, [itemName, selectedSystemName]);
  }

  sendPopupRoutingAction(itemName: any, width: number, height: number): void {
    this.store.dispatch(sendPopupRoutingAction({ route: itemName, width: width, height: height }));
  }

  sendRequest(message: string) {
    return this.backendService.messageHandler.sendRequest(message);
  }

  showWindow() {
    this.backendService.onShowWindow();
  }

  getProcessStatus() {
    this.store.dispatch(getProcessFittingStatus());
  }

  selectProcessFitting(): Observable<BooleanObject> {
    return this.store.select(selectProcessFittStatus) as Observable<BooleanObject>;
  }

  public rotateElement(rotateValue: number, rotateDirection: RotationDirection): RotationElementReturnCodes {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.RotateElement, [rotateValue, rotateDirection]);
  }

  public shiftElement(shiftDirection: ShiftElementDirections): ShiftElementReturnCodes {
    return this.backendService.messageHandler.sendRequest(GlobalConstants.ShiftElement, [shiftDirection]);
  }

  public processEnable(isEnabled: boolean): void {
    this.backendService.messageHandler.sendRequest(GlobalConstants.ProcessEnable, [isEnabled]);
  }

  public updateOnlyFitting(categoryName: string, isChecked: boolean): void {
    if (categoryName === undefined || isChecked === undefined) {
      return;
    }
    this.store.dispatch(updateOnlyFitting({ categoryName, isChecked }));
  }

  public showNonStandard(isShowNonStandard: boolean): Observable<boolean> {
    const result = this.backendService.messageHandler.sendRequest(GlobalConstants.ShowNonStandardCall, [isShowNonStandard]);
    return of(result);
  }
}
