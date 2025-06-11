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
  embedToken$ = this.store.select(reportsQuery.getEmbedToken);
  refreshTokenSuccess$ = this.actions$.pipe(ofType(ReportsActions.refreshTokenSuccess));
  closeoutFinalPrice$ = this.store.select(reportsQuery.getCloseoutFinalPrice);

  getQuotationEmbedConfig() {
    this.store.dispatch(ReportsActions.getQuotationEmbedConfig());
  }

  setCloseoutFinalPrice(closeoutFinalPrice: number) {
    this.store.dispatch(ReportsActions.setCloseoutFinalPrice({ closeoutFinalPrice }));
  }

  resetReportConfiguration() {
    this.store.dispatch(ReportsActions.resetReportConfiguration());
  }
}
