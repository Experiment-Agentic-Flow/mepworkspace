/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import {
  IFamilyInformationItem,
  Param,
  ParamSize,
} from 'libs/sysque/toolbelt/feature/src/lib/components/add-family-information/add-family-information-types';
import { Observable } from 'rxjs';
import { SysqueElectricalState } from 'libs/sysque/toolbelt/feature/src/lib/models/sysque-electrical-state';

export interface IProjectDataFacade {
  closeWindow(): void;
  getStorage(key: string): SysqueElectricalState | Param[];
  getFamilyInformationResponse(): IFamilyInformationItem;
  readParametersFromDocument(selectedCategory: string): Observable<Param[]>;
  onModifyMenuItemClick(dialogRoute: string, height: number, width: number): void;
  updateLocalStorage(key: string, value: any): void;
  importExcelClick(paramSizes: ParamSize[]): void;
  exportExcelClick(paramSizes: ParamSize[], fileName: string): void;
  changeDialogDimensions(height: number): Observable<string>;
  getProjectParametersFromStorage():  Param[];
  getEditFamilyItem(): Param[];
  
}

export const PROJECT_DATA_FACADE_TOKEN = new InjectionToken<IProjectDataFacade>('PROJECT_DATA_FACADE_TOKEN');
