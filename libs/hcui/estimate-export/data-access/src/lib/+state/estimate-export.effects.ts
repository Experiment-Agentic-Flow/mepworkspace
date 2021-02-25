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
            return EstimateActions.CheckSummaryInfo({ resource: resource, selectedEstimate: action.selectedEstimate });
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
      withLatestFrom(this.stateService.allDrawings$, this.stateService.closeoutState$),
      switchMap(([action, allDrawings, closeutState]) => {
        return this.estimateExportService
          .exportEstimate(action.resource, closeutState, action.selectedEstimate, allDrawings, action.pricedItems)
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

  checkSummaryInfo$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.CheckSummaryInfo),
      withLatestFrom(this.stateService.summary$),
      map(([action, summary]) => {
        if (summary != null && summary.id === action.selectedEstimate.id) {
          return EstimateActions.ExportEstimate({
            resource: action.resource,
            selectedEstimate: action.selectedEstimate,
            pricedItems: summary.pricedItems
          });
        } else {
          return EstimateActions.GetSummaryInfo({
            resource: action.resource,
            selectedEstimate: action.selectedEstimate
          });
        }
      })
    )
  );

  getSummaryInfo$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.GetSummaryInfo),
      withLatestFrom(this.stateService.allDrawings$),
      switchMap(([action, allDrawings]) => {
          return this.stateService.getSummaryWithDrawings(allDrawings, action.selectedEstimate).pipe(
            map((takeoffSummary) => {
              return EstimateActions.ExportEstimate({
                resource: action.resource,
                selectedEstimate: action.selectedEstimate,
                pricedItems: takeoffSummary.pricedItems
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
}
