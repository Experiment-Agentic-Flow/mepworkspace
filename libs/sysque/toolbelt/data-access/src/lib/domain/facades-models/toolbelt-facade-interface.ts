/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { BooleanObject } from '@hcworkspace/sysque/toolbelt/feature';
import { Observable } from 'rxjs';

export interface IToolbeltFacade {
  sendPopupRoutingWpfDialogs(itemName: string, selectedSystemName: string): void
  sendPopupRoutingAction(itemName: any, width: number, height: number): void;
  sendRequest(arg0: string): any;
  showWindow(): any;
  selectProcessFitting(): Observable<BooleanObject>;
  getProcessStatus(): void;
  updateOnlyFitting(categoryName: string, isChecked: boolean): void;
  selectOnlyUpdatedFitting(): Observable<BooleanObject>;
  updateLocalStorage(key: string, value: any): any;
  getLocalStorage(key: string): any;
}

export const TOOLBELT_FACADE_TOKEN = new InjectionToken<IToolbeltFacade>('TOOLBELT_FACADE_TOKEN');
