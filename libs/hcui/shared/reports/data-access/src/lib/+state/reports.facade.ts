import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ReportsPartialState } from './reports.reducer';
import { ReportsActions } from './reports.actions';
import { reportsQuery } from './reports.selector';

@Injectable({
  providedIn: 'root',
})
export class ReportsFacade {
  reportConfiguration$ = this.store.select(reportsQuery.getReportConfiguration);
  reportId$ = this.store.select(reportsQuery.getReportId);
  quotationId$ = this.store.select(reportsQuery.getQuotationId);
  isValidAccessToken$ = this.store.select(reportsQuery.isValidAccessToken);

  constructor(private store: Store<ReportsPartialState>) {}

  createQuotationReport(estimateId: string, userEstimateId: string, estimateName: string) {
    this.store.dispatch(ReportsActions.createQuotationReport({ estimateId, userEstimateId, estimateName }));
  }

  resetEmbedToken() {
    this.store.dispatch(ReportsActions.resetEmbedToken());
  }
}
