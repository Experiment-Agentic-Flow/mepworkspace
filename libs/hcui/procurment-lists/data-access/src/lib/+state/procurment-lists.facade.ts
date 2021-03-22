import { procurmentListsQuery } from './procurment-lists.selectors';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ProcurmentListsAction from './procurment-lists.actions';
import { ProcurmentListsState } from './procurment-lists.reducer';

@Injectable()
export class ProcurmentListsFacade {

  isPanelOpen$ = this.store.select(procurmentListsQuery.getStatusPanel);

  constructor(private store: Store<ProcurmentListsState>) {}

  openSliderPanel() {
    this.store.dispatch(ProcurmentListsAction.openPanel());
  }

  closeSliderPanel() {
    this.store.dispatch(ProcurmentListsAction.closePanel());
  }
}
