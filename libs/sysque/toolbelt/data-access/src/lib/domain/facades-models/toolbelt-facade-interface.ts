/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { BooleanObject } from '@hcworkspace/sysque/toolbelt/feature';
import { Observable } from 'rxjs';
import { RotationElementReturnCodes } from '../../../../../../shared/ui/src/lib/enums/rotation-element-return-codes';
import { ShiftElementReturnCodes } from 'libs/sysque/shared/ui/src/lib/enums/shift-element-return-codes';
import { RotationDirection } from 'libs/sysque/toolbelt/feature/src/lib/models/rotation-direction';
import { ShiftElementDirections } from 'libs/sysque/shared/ui/src/lib/enums/shift-element-directions';

export interface IToolbeltFacade {
  sendPopupRoutingWpfDialogs(itemName: string, selectedSystemName: string): void
  sendPopupRoutingAction(itemName: any, width: number, height: number): void;
  sendRequest(arg0: string): any;
  showWindow(): any;
  selectProcessFitting(): Observable<BooleanObject>;
  getProcessStatus(): void;
  updateOnlyFitting(categoryName: string, isChecked: boolean): void;
  showNonStandard(isShowNonStandard: boolean): Observable<boolean>;
  rotateElement(rotateValue: number, rotateDirection: RotationDirection): RotationElementReturnCodes;
  shiftElement(shiftDirection: ShiftElementDirections): ShiftElementReturnCodes;
  processEnable(isEnable: boolean): void;
  updateLocalStorage(key: string, value: any): any;
  getLocalStorage(key: string): any;
}

export const TOOLBELT_FACADE_TOKEN = new InjectionToken<IToolbeltFacade>('TOOLBELT_FACADE_TOKEN');
