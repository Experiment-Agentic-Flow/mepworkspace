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
            if (action.selectedEstimate.version === 2) {
              return EstimateActions.GetSummaryInfoV2({
                resource: resource,
                selectedEstimate: action.selectedEstimate,
              });
            } else {
              return EstimateActions.GetSummaryInfoV1({
                resource: resource,
                selectedEstimate: action.selectedEstimate,
              });
            }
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

  getSummaryInfoV1$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.GetSummaryInfoV1),
      withLatestFrom(this.stateService.allDrawings$),
      switchMap(([action, allDrawings]) => {
        return this.stateService.getSummaryWithDrawings(allDrawings, action.selectedEstimate).pipe(
          map((takeoffSummary) => {
            return EstimateActions.ExportEstimate({
              resource: action.resource,
              selectedEstimate: action.selectedEstimate,
              bomItems: this.estimateExportService.getBomListSummaryV1(takeoffSummary.pricedItems),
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

  getSummaryInfoV2$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.GetSummaryInfoV2),
      switchMap((action) => {
        return this.stateService.getSummary(action.selectedEstimate.id).pipe(
          map((estimateLineItemList) => {
            return EstimateActions.ExportEstimate({
              resource: action.resource,
              selectedEstimate: action.selectedEstimate,
              bomItems: this.estimateExportService.getBomListSummaryV2(estimateLineItemList.data),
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
