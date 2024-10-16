import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ReportsPartialState } from './reports.reducer';
import { ReportsActions } from './reports.actions';
import { reportsQuery } from './reports.selector';

@Injectable({
  providedIn: 'root',
})
export class ReportsFacade {
  configResponse$ = this.store.select(reportsQuery.getConfigResponse);
  reportId$ = this.store.select(reportsQuery.getReportId);

  constructor(private store: Store<ReportsPartialState>) {}

  getQuotationEmbedConfig() {
    this.store.dispatch(ReportsActions.getQuotationEmbedConfig());
  }
}
