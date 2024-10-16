import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, throwError, timer, withLatestFrom } from 'rxjs';
import { delay, filter } from 'rxjs/operators';
import { ReportsService } from '../services/reports.service';
import * as ReportsActions from './reports.actions';
import { ReportsFacade } from './reports.facade';

@Injectable()
export class ReportsEffects {
  private actions$ = inject(Actions);
  private reportsService = inject(ReportsService);
  private reportsFacade = inject(ReportsFacade);

  createQuotationReport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsActions.createQuotationReport),
      switchMap((action) =>
        this.reportsService.createReport(action.estimateId,action.userEstimateId, action.estimateName).pipe(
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
            return ReportsActions.getQuotationEmbedConfigSuccess({ configResponse });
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
          return action.configResponse.embedToken;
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
      withLatestFrom(this.reportsFacade.reportId$),
      switchMap(([expiringToken, reportId]) =>
        this.reportsService.refreshToken(reportId).pipe(
          map((embedToken) => {
            return ReportsActions.refreshTokenSuccess({ embedToken });
          }),
          catchError((error) => {
            console.error(error);
            return of(ReportsActions.refreshTokenFailure({ error }));
          })
        )
      ),
      switchMap((action) => {
        if (action.type === ReportsActions.refreshTokenFailure.type) {
          return this.retryWithDelay(action, 5, 60000); // 5 retries with 1 minute delay
        }
        return of(action);
      })
    )
  );

  private retryWithDelay(action: any, maxRetries: number, delayMs: number) {
    return timer(delayMs).pipe(
      switchMap(() => {
        const retries = (action.meta && action.meta.retries) || 0;
        if (retries < maxRetries) {
          const updatedAction = {
            ...action,
            meta: { retries: retries + 1 },
          };
          return of(updatedAction);
        }
        return throwError(() => action.error);
      })
    );
  }
}
