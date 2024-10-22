import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { ReportsService } from '../services/reports.service';
import { ReportsActions } from './reports.actions';
import { ConfigResponse } from '@hcworkspace/hcui/shared/reports/model';

@Injectable()
export class ReportsEffects {
  private actions$ = inject(Actions);
  private reportService = inject(ReportsService);

  createQuotationReport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsActions.createQuotationReport),
      switchMap((action) =>
        this.reportService.createReport(action.estimateId,action.userEstimateId, action.estimateName).pipe(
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
        this.reportService.getQuotationEmbedConfig().pipe(
          map((configResponse ) => ReportsActions.getQuotationEmbedConfigSuccess({ configResponse })),
          catchError((error) => {
            return of(ReportsActions.getQuotationEmbedConfigFailure({ error }));
          })
        )
      )
    )
  );
}
