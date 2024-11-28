import { inject, Injectable } from '@angular/core';
import { EmbedToken } from '@hcworkspace/hcui/shared/reports/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, Observable, of, switchMap, timer, withLatestFrom } from 'rxjs';
import { delay, filter } from 'rxjs/operators';
import { ReportsService } from '../services/reports.service';
import { RefreshTokenFailureAction, RefreshTokenSuccessAction, ReportsActions } from './reports.actions';
import { ReportsFacade } from './reports.facade';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class ReportsEffects {
  private actions$ = inject(Actions);
  private reportsService = inject(ReportsService);
  private reportsFacade = inject(ReportsFacade);
  private toastService = inject(MepToastService);
  private translocoService = inject(TranslocoService);

  createQuotationReport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsActions.createQuotationReport),
      switchMap((action) =>
        this.reportsService
          .createReport(
            action.estimateId,
            action.userEstimateId,
            action.estimateName,
            action.projectTotal,
            action.currency
          )
          .pipe(
            map((quotationId) => ReportsActions.createQuotationReportSuccess({ quotationId })),
            catchError((error) => {
              this.toastService.error(this.translocoService.translate('quotation.createReportFailure'));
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
          map((reportConfiguration) => {
            return ReportsActions.getQuotationEmbedConfigSuccess({ reportConfiguration });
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
      withLatestFrom(this.reportsFacade.embedToken$),
      filter(([action, embedToken]) => this.isValidAccessToken(embedToken)),
      switchMap(([action, embedToken]) => {
        // Schedule a token refresh to occur 5 minutes before the token would expire
        // or immediately if there are fewer than 5 minutes remaining at this point
        const expiryThresholdMins = 5;
        const expiryThresholdMs = expiryThresholdMins * 60 * 1000;
        const tokenExpiryTimeMs = new Date(embedToken.expiration).getTime() - new Date().getTime();
        const refreshTokenDelayMs = Math.max(0, tokenExpiryTimeMs - expiryThresholdMs);
        return of(embedToken).pipe(delay(refreshTokenDelayMs));
      }),
      withLatestFrom(this.reportsFacade.reportId$, this.reportsFacade.embedToken$),
      filter(([expiringToken, reportId, embedToken]) => this.isValidAccessToken(embedToken)), // Only refresh token if the current token is valid (i.e. still on reports page)
      switchMap(([_, reportId]) => {
        return this.attemptRefreshToken(reportId);
      })
    )
  );

  private isValidAccessToken(embedToken: EmbedToken): boolean {
    return embedToken && !!embedToken.tokenId;
  }

  private attemptRefreshToken(
    reportId: string,
    attempt: number = 0
  ): Observable<RefreshTokenSuccessAction | RefreshTokenFailureAction> {
    return this.reportsService.refreshToken(reportId).pipe(
      map((embedToken) => ReportsActions.refreshTokenSuccess({ embedToken })),
      catchError((error) => {
        console.error('RefreshTokenFailure: ' + error + ' Attempt: ' + attempt);
        if (attempt < 5) {
          return timer(5000).pipe(switchMap(() => this.attemptRefreshToken(reportId, attempt + 1)));
        } else {
          return of(ReportsActions.refreshTokenFailure({ error }));
        }
      })
    );
  }
}
