/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { InjectionToken } from '@angular/core';
import { Item, Param } from '../item';
import { Observable } from 'rxjs';
import { SysqueElectricalState } from 'libs/sysque/toolbelt/feature/src/lib/models/sysque-electrical-state';

export interface IProjectDataFacade {
  closeWindow(): void;
  showWindow(): void;
  getStorage(key: string): SysqueElectricalState;
  getFamilyInformationResponse(): Item;
  readParametersFromDocument(selectedCategory: string): Observable<Param[]>;
}

export const PROJECT_DATA_FACADE_TOKEN = new InjectionToken<IProjectDataFacade>('PROJECT_DATA_FACADE_TOKEN');
