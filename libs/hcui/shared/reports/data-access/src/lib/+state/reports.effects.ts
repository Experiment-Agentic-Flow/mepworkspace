import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, Observable, of, switchMap, timer, withLatestFrom } from 'rxjs';
import { delay, filter } from 'rxjs/operators';
import { ReportsService } from '../services/reports.service';
import { ReportsFacade } from './reports.facade';
import { RefreshTokenFailureAction, RefreshTokenSuccessAction } from './reports.actions';
import { EmbedToken } from '@hcworkspace/hcui/shared/reports/model';
import { ReportsActions } from './reports.actions';

@Injectable()
export class ReportsEffects {
  private actions$ = inject(Actions);
  private reportsService = inject(ReportsService);
  private reportsFacade = inject(ReportsFacade);

  createQuotationReport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsActions.createQuotationReport),
      switchMap((action) =>
        this.reportsService.createReport(action.estimateId, action.userEstimateId, action.estimateName).pipe(
          map((quotationId) => ReportsActions.createQuotationReportSuccess({ quotationId })),
          catchError((error) => {
            return of(ReportsActions.createQuotationReportFailure({ error }));
          })
        )
      )
    )
  );

  getQuotationEmbedConfig$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsActions.createQuotationReportSuccess),
      switchMap(() =>
        this.reportsService.getQuotationEmbedConfig().pipe(
          map((configResponse) => {
            return ReportsActions.getQuotationEmbedConfigSuccess({ reportConfiguration: configResponse });
          }),
          catchError((error) => {
            return of(ReportsActions.getQuotationEmbedConfigFailure({ error }));
          })
        )
      )
    )
  );

  refreshToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsActions.getQuotationEmbedConfigSuccess, ReportsActions.refreshTokenSuccess),
      map((action) => {
        if (action.type === ReportsActions.getQuotationEmbedConfigSuccess.type) {
          return action.reportConfiguration.embedToken;
        } else if (action.type === ReportsActions.refreshTokenSuccess.type) {
          return action.embedToken;
        }
        return null;
      }),
      filter((embedToken) => embedToken && !!embedToken.tokenId),
      switchMap((embedToken) => {
        // Schedule a token refresh to occur 5 minutes before the token would expire
        // or immediately if there are fewer than 5 minutes remaining at this point
        const expiryThresholdMins = 5;
        const expiryThresholdMs = expiryThresholdMins * 60 * 1000;
        const tokenExpiryTimeMs = new Date(embedToken.expiration).getTime() - new Date().getTime();
        const refreshTokenDelayMs = Math.max(0, tokenExpiryTimeMs - expiryThresholdMs);
        return of(embedToken).pipe(delay(refreshTokenDelayMs));
      }),
      withLatestFrom(this.reportsFacade.reportId$, this.reportsFacade.isValidAccessToken$),
      filter(([expiringToken, reportId, isValid]) => isValid === true), // Only refresh token if the current token is valid (i.e. still on reports page)
      switchMap(([expiringToken, reportId]) => {
        return this.attemptRefreshToken(reportId, expiringToken);
      })
    )
  );

  private attemptRefreshToken(
    reportId: string,
    expiringToken: EmbedToken,
    attempt: number = 0
  ): Observable<RefreshTokenSuccessAction | RefreshTokenFailureAction> {
    return this.reportsService.refreshToken(reportId).pipe(
      map((embedToken) => ReportsActions.refreshTokenSuccess({ embedToken })),
      catchError((error) => {
        console.error('RefreshTokenFailure: ' + error + ' Attempt: ' + attempt);
        if (attempt < 5) {          
          return timer(5000).pipe(switchMap(() => this.attemptRefreshToken(reportId, expiringToken, attempt + 1)));
        } else {
          return of(ReportsActions.refreshTokenFailure({ error }));
        }
      })
    );
  }
}
