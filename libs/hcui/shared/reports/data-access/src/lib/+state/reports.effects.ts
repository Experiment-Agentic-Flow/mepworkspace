import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError,  map, of, switchMap } from 'rxjs';
import { ReportsService } from '../services/reports.service';
import { ReportsActions } from './reports.actions';

@Injectable()
export class ReportsEffects {
  private actions$ = inject(Actions);
  private reportService = inject(ReportsService);

  getQuotationEmbedConfig$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsActions.getQuotationEmbedConfig),
      switchMap(() =>
        this.reportService.getQuotationEmbedConfig().pipe(
          map((configResponse) => ReportsActions.getQuotationEmbedConfigSuccess({ configResponse })),
          catchError((error) => {
            console.error(error);
            return of(ReportsActions.getQuotationEmbedConfigFailure({ error }));
          })
        )
      )
    )
  );
}
