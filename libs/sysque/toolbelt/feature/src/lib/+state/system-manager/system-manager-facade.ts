/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Inject, Injectable } from '@angular/core';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { Store } from '@ngrx/store';
import { SystemManagerState } from './system-manager-reducer';
import { GetDisplayUnits, GetVisibleInvisibleSystems } from './system-manager-actions';
import { Observable } from 'rxjs';
import { DisplayUnit } from '../../models/annotation-settings';
import { selectDisplayUnits, selectVisibleInvisibleSystems } from './system-manager-selector';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { ISystemManagerFacade } from '../../../../../data-access/src/lib/domain/facades-models/system-manager-facade-interface';

@Injectable({ providedIn: 'root' })
export class SystemManagerFacade implements ISystemManagerFacade {
  constructor(private backendService: BackendService, private store: Store<SystemManagerState>) {}

  showWindow(): void {
    this.backendService.onShowWindow();
  }

  getDisplayUnits(): void {
    this.store.dispatch(GetDisplayUnits());
  }

  getDisplayUnitsFromStore(): Observable<DisplayUnit> {
    return this.store.select(selectDisplayUnits);
  }

  getVisibleInvisibleSystems(unitType: string): Observable<SystemInfo[]> {
    this.store.dispatch(GetVisibleInvisibleSystems({ unitType: unitType }));
    return this.store.select(selectVisibleInvisibleSystems);
  }
}
