/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { Store } from '@ngrx/store';
import { SystemManagerState } from './system-manager-reducer';
import { GetVisibleInvisibleSystems } from './system-manager-actions';
import { Observable } from 'rxjs';
import { selectVisibleInvisibleSystems } from './system-manager-selector';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { ISystemManagerFacade } from '../../../../../data-access/src/lib/domain/facades-models/system-manager-facade-interface';

@Injectable({ providedIn: 'root' })
export class SystemManagerFacade implements ISystemManagerFacade {
  constructor(private backendService: BackendService, private store: Store<SystemManagerState>) {}

  showWindow(): void {
    this.backendService.onShowWindow();
  }

  getVisibleInvisibleSystems(): Observable<SystemInfo[]> {
    this.store.dispatch(GetVisibleInvisibleSystems());
    return this.store.select(selectVisibleInvisibleSystems);
  }
}
