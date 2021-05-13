import { procurementListsQuery } from './procurement-lists.selectors';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ProcurementListsAction from './procurement-lists.actions';
import { ProcurementListsState } from './procurement-lists.reducer';

@Injectable()
export class ProcurementListsFacade {
  isPanelOpen$ = this.store.select(procurementListsQuery.getStatusPanel);

  constructor(private store: Store<ProcurementListsState>) {}

  openSliderPanel() {
    this.store.dispatch(ProcurementListsAction.openPanel());
  }

  closeSliderPanel() {
    this.store.dispatch(ProcurementListsAction.closePanel());
  }

  loadPurchaseOrders() {
    this.store.dispatch(ProcurementListsAction.loadPurchaseOrders());
  }
}
