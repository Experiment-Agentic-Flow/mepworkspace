import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as FittingIssuesActions from './fitting-issues.actions';
import * as fromFittingIssues from './fitting-issues.reducer';
import { fittingIssuesQuery } from './fitting-issues.selectors';

@Injectable()
export class Vendorweb3dFittingIssuesFacade {
  reportIssues$ = this.store.select(fittingIssuesQuery.getReportIssues);
  reportFittingIssueProductInfo$ = this.store.select(fittingIssuesQuery.getReportFittingIssueProductInfo);

  constructor(
    protected store: Store<fromFittingIssues.FittingIssuesPartialState>,
    protected actions$: Actions
  ) {}

  loadReportIssues(): void {
    this.store.dispatch(FittingIssuesActions.loadReportIssues());
  }

  reportFittingIssueProductInfo(
    productId: number,
    fileType: string,
    fileName: string,
    applicationVersion: number
  ): void {
    this.store.dispatch(
      FittingIssuesActions.reportFittingIssueProductInfo({ productId, fileType, fileName, applicationVersion })
    );
  }

  reportFittingIssue(formData: FormData): void {
    this.store.dispatch(FittingIssuesActions.reportFittingIssue({ formData }));
  }
}
