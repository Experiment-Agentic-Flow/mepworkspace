import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ReportsPartialState } from './reports.reducer';
import { ReportsActions } from './reports.actions';
import { reportsQuery } from './reports.selector';

@Injectable({
  providedIn: 'root',
})
export class ReportsFacade {
  configResponse$ = this.store.select(reportsQuery.getConfigResponse);

  constructor(
    private store: Store<ReportsPartialState>,
    private actions$: Actions
  ) {}

  createQuotationReport(estimateId) {
    this.store.dispatch(ReportsActions.createQuotationReport({ estimateId }));
  }
}
