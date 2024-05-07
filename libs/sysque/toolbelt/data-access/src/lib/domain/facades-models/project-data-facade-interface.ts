/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { Item, Param, ParamSize } from '../item';
import { Observable } from 'rxjs';
import { SysqueElectricalState } from 'libs/sysque/toolbelt/feature/src/lib/models/sysque-electrical-state';

export interface IProjectDataFacade {
  closeWindow(): void;
  showWindow(): void;
  getStorage(key: string): SysqueElectricalState | Param;
  getFamilyInformationResponse(): Item;
  readParametersFromDocument(selectedCategory: string): Observable<Param[]>;
  onModifyMenuItemClick(height: number, width: number): void;
  updateLocalStorage(key: string, value: any): any;
  importExcelClick(paramSizes : ParamSize[]): void;
  exportExcelClick(paramSizes : ParamSize[], fileName : string): void;
  changeDialogDimensions(height: number): Observable<string>;
}

export const PROJECT_DATA_FACADE_TOKEN = new InjectionToken<IProjectDataFacade>('PROJECT_DATA_FACADE_TOKEN');
