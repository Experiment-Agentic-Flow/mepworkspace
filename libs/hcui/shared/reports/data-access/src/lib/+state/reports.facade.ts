import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ReportsPartialState } from './reports.reducer';
import { ReportsActions } from './reports.actions';
import { reportsQuery } from './reports.selector';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
export class ReportsFacade {
  private actions$: Actions = inject(Actions);
  private store: Store<ReportsPartialState> = inject(Store);

  reportConfiguration$ = this.store.select(reportsQuery.getReportConfiguration);
  reportId$ = this.store.select(reportsQuery.getReportId);
  quotationId$ = this.store.select(reportsQuery.getQuotationId);
  isValidAccessToken$ = this.store.select(reportsQuery.isValidAccessToken);
  refreshTokenSuccess$ = this.actions$.pipe(ofType(ReportsActions.refreshTokenSuccess));

  createQuotationReport(estimateId: string, userEstimateId: string, estimateName: string) {
    this.store.dispatch(ReportsActions.createQuotationReport({ estimateId, userEstimateId, estimateName }));
  }

  resetReportConfiguration() {
    this.store.dispatch(ReportsActions.resetReportConfiguration());
  }
}
