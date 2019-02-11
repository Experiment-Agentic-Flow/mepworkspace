import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { CloseoutPartialState } from './closeout.reducer';
import { closeoutQuery } from './closeout.selectors';
import { LoadAllLaborTotals, LoadEquipment } from './closeout.actions';

@Injectable({
  providedIn: 'root'
})
export class CloseoutFacade {
  loadedLaborTotals$ = this.store.pipe(select(closeoutQuery.getLoadedLaborTotals));
  allLaborTotals$ = this.store.pipe(select(closeoutQuery.getAllLaborTotals));
  selectedLaborTotal$ = this.store.pipe(select(closeoutQuery.getSelectedLaborTotal));

  loadedEquipment$ = this.store.pipe(select(closeoutQuery.getLoadedEquipment));
  equipment$ = this.store.pipe(select(closeoutQuery.getEquipment));

  loadedGeneralExpenses$ = this.store.pipe(select(closeoutQuery.getLoadedGeneralExpenses));
  generalExpenses$ = this.store.pipe(select(closeoutQuery.getGeneralExpenses));

  constructor(private store: Store<CloseoutPartialState>) {}

  loadAllLaborTotals(estimateId: string) {
    this.store.dispatch(new LoadAllLaborTotals(estimateId));
  }

  loadEquipment(estimateId: string) {
    this.store.dispatch(new LoadEquipment(estimateId));
  }

  loadGeneralExpenses(estimateId: string) {
    this.store.dispatch(new LoadEquipment(estimateId));
  }

}
