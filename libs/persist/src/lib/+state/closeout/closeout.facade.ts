import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { CloseoutPartialState } from './closeout.reducer';
import { closeoutQuery } from './closeout.selectors';
import { LoadAllLaborTotals, LoadEquipment, LoadFinalPricing, LoadSubContractors, LoadGeneralExpenses } from './closeout.actions';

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

  loadedSubContractors$ = this.store.pipe(select(closeoutQuery.getLoadedSubContractors));
  subContractors$ = this.store.pipe(select(closeoutQuery.getSubContractors));

  loadedFinalPricing$ = this.store.pipe(select(closeoutQuery.getLoadedFinalPricing));
  finalPricing$ = this.store.pipe(select(closeoutQuery.getFinalPricing));

  constructor(private store: Store<CloseoutPartialState>) {}

  loadAllLaborTotals(estimateId: string) {
    this.store.dispatch(new LoadAllLaborTotals(estimateId));
  }

  loadEquipment(estimateId: string) {
    this.store.dispatch(new LoadEquipment(estimateId));
  }

  loadGeneralExpenses(estimateId: string) {
    this.store.dispatch(new LoadGeneralExpenses(estimateId));
  }

  loadSubContractors(estimateId: string) {
    this.store.dispatch(new LoadSubContractors(estimateId));
  }

  loadFinalPricing(estimateId: string) {
    this.store.dispatch(new LoadFinalPricing(estimateId));
  }
}
