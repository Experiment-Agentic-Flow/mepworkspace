import { Injectable } from '@angular/core';
import { StateService } from '../aplication-services/state.service';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, switchMap, map, withLatestFrom } from 'rxjs/operators';
import { EstimateExportService } from '../services/estimate-export.service';
import * as EstimateActions from './estimate-export.actions';

@Injectable()
export class ExportEstimateEffects {
  constructor(
    private stateService: StateService,
    private estimateExportService: EstimateExportService,
    private actions$: Actions,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {}

  readExportEstimateTemplate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.ReadExportEstimateTemplate),
      switchMap((action) => {
        return this.estimateExportService.getExcelTemplate().pipe(
          map((resource) => {
            return EstimateActions.ExportEstimate({ resource: resource, selectedEstimate: action.selectedEstimate });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('estimateExport.readExcelTemplateError'));
            return of(EstimateActions.ReadExportEstimateTemplateError({ error: error }));
          })
        );
      })
    )
  );

  exportEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.ExportEstimate),
      withLatestFrom(this.stateService.closeoutState$, this.stateService.allDrawings$, this.stateService.pricedItems$),
      switchMap(([action, closeutState, allDrawings, pricedItems]) => {
        return this.estimateExportService
          .exportEstimate(action.resource, closeutState, action.selectedEstimate, allDrawings, pricedItems)
          .pipe(
            map((data) => {
              this.estimateExportService.downloadEstimateReport(data, action.resource.type);
              return EstimateActions.ExportEstimateSuccess();
            }),
            catchError((error) => {
              this.toastService.error(this.translocoService.translate('estimateExport.estimateExportError' + error));
              return of(EstimateActions.ExportEstimateError({ error: error }));
            })
          );
      })
    )
  );
}
