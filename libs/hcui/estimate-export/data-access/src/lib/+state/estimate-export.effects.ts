import { Injectable } from '@angular/core';
import { StateService } from '../aplication-services/state.service';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, switchMap, map, withLatestFrom, take } from 'rxjs/operators';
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
            return EstimateActions.GetSummaryInfo({
              resource: resource,
              selectedEstimate: action.selectedEstimate,
            });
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
      withLatestFrom(this.stateService.allDrawings$, this.stateService.closeoutState$, this.stateService.selectedProject$),
      switchMap(([action, allDrawings, closeutState, selectedProject]) => {
        return this.estimateExportService
          .exportEstimate(action.resource, closeutState, action.selectedEstimate, allDrawings, action.bomItems)
          .pipe(
            take(1),
            map((data) => {
              this.estimateExportService.downloadEstimateReport(data, action.resource.type, selectedProject.name, action.selectedEstimate.name);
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

  getSummaryInfo$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.GetSummaryInfo),
      switchMap((action) => {
        return this.stateService.getSummary(action.selectedEstimate.id).pipe(
          map((estimateLineItemList) => {
            return EstimateActions.ExportEstimate({
              resource: action.resource,
              selectedEstimate: action.selectedEstimate,
              bomItems: this.estimateExportService.getBomListSummary(estimateLineItemList.data),
            });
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
