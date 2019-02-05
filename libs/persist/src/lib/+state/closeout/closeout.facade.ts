import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { CloseoutPartialState } from './closeout.reducer';
import { closeoutQuery } from './closeout.selectors';
import { LoadAllLaborTotals } from './closeout.actions';

@Injectable()
export class CloseoutFacade {
  loadedLaborTotals$ = this.store.pipe(select(closeoutQuery.getLoadedLaborTotals));
  allLaborTotals$ = this.store.pipe(select(closeoutQuery.getAllLaborTotals));
  selectedLaborTotal$ = this.store.pipe(select(closeoutQuery.getSelectedCloseout));

  constructor(private store: Store<CloseoutPartialState>) {}

  loadAllLaborTotals(estimateId: string) {
    this.store.dispatch(new LoadAllLaborTotals(estimateId));
  }
}
