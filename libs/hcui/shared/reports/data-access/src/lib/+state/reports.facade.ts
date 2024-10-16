import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ReportsPartialState } from './reports.reducer';
import { ReportsActions, createQuotationReport } from './reports.actions';
import { reportsQuery } from './reports.selector';

@Injectable({
  providedIn: 'root',
})
export class ReportsFacade {
  configResponse$ = this.store.select(reportsQuery.getConfigResponse);
  reportId$ = this.store.select(reportsQuery.getReportId);
  quotationId$ = this.store.select(reportsQuery.getQuotationId);

  constructor(private store: Store<ReportsPartialState>) {}

  createQuotationReport(estimateId: string, userEstimateId: string, estimateName: string) {
    this.store.dispatch(ReportsActions.createQuotationReport({ estimateId, userEstimateId, estimateName }));
  }
}
