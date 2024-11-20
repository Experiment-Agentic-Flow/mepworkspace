import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ReportsPartialState } from './reports.reducer';
import { ReportsActions } from './reports.actions';
import { reportsQuery } from './reports.selector';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class ReportsFacade {
  private actions$: Actions = inject(Actions);
  private store: Store<ReportsPartialState> = inject(Store);

  reportConfiguration$ = this.store.select(reportsQuery.getReportConfiguration);
  reportId$ = this.store.select(reportsQuery.getReportId);
  quotationId$ = this.store.select(reportsQuery.getQuotationId);
  embedToken$ = this.store.select(reportsQuery.getEmbedToken);
  refreshTokenSuccess$ = this.actions$.pipe(ofType(ReportsActions.refreshTokenSuccess));
  createQuotationReportFailure$ = this.actions$.pipe(ofType(ReportsActions.createQuotationReportFailure));
  closeoutFinalPrice$ = this.store.select(reportsQuery.getCloseoutFinalPrice);

  createQuotationReport(estimateId: string, userEstimateId: string, estimateName: string, projectTotal: number, currency: string) {
    this.store.dispatch(ReportsActions.createQuotationReport({ estimateId, userEstimateId, estimateName, projectTotal, currency }));
  }

  setCloseoutFinalPrice(closeoutFinalPrice: number) {
    this.store.dispatch(ReportsActions.setCloseoutFinalPrice({ closeoutFinalPrice }));
  }

  resetReportConfiguration() {
    this.store.dispatch(ReportsActions.resetReportConfiguration());
  }
}
