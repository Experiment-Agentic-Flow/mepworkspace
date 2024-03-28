/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Store } from '@ngrx/store';
import { ImportScheduleState } from './import-schedule-reducer';
import { BrowseClick, ChangeDialogHeight, ImportScheduleClick } from './import-schedule-actions';
import { selectFileName } from './import-schedule-selector';
import { IImportScheduleFacade } from '../../../../../data-access/src/lib/domain/facades-models/import-schedule-facade';
import { Injectable } from '@angular/core';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';

@Injectable({
  providedIn: 'root',
})
export class ImportScheduleFacade implements IImportScheduleFacade {
  constructor(private store: Store<ImportScheduleState>,  public backendService: BackendService,) {}

  importSchedule(scheduleName: string) {
    localStorage.setItem('applyScheduleResult', '');
    this.store.dispatch(ImportScheduleClick({ scheduleName: scheduleName }));
  }

  showWindow() {
    this.backendService.onShowWindow();
  }

  windowResize(height: number) {
    this.store.dispatch(ChangeDialogHeight({ height: height }));
  }

  browseImportSchedule() {
    this.store.dispatch(BrowseClick());
    return this.store.select(selectFileName);
  }
}
