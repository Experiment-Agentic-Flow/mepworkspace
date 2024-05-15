/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';
import { IProjectDataFacade } from '../../../../../data-access/src/lib/domain/facades-models/project-data-facade-interface';
import { BackendService } from '../../../../../utils/src';
import { GlobalConstants } from '../../constants/global-constants';
import { IFamilyInformationItem, Param } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { Observable } from 'rxjs';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';

@Injectable({
  providedIn: 'root',
})
export class ProjectDataFacade implements IProjectDataFacade {
  constructor(public backendService: BackendService, private localStorageService: LocalStorageService) {}

  public readParametersFromDocument(selectedCategory: string): Observable<Param[]> {
    return this.backendService.readParametersFromDocument(selectedCategory);
  }

  public getStorage(key: string): SysqueElectricalState {
    return this.localStorageService.getStorage(key);
  }

  public getFamilyInformationResponse(): IFamilyInformationItem {
    return this.localStorageService.getStorage(GlobalConstants.FAMILY_INFORMATION_ITEM) as IFamilyInformationItem;
  }

  public closeWindow(): void {
    this.backendService.onCloseWindow();
  }  
}
