import { Injectable } from '@angular/core';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, switchMap, map, withLatestFrom, take } from 'rxjs/operators';
import { EstimateExportService } from '../services/estimate-export.service';
import * as EstimateActions from './estimate-export.actions';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SummaryApi } from '@hcworkspace/hcui/takeoff/summary/api';
import { CloseoutQuotesService } from '@hcworkspace/hcui/closeout/data-access';

@Injectable()
export class ExportEstimateEffects {
  constructor(
    private drawingsApi: DrawingsApi,
    private projectsApi: ProjectsApi,
    private summaryApi: SummaryApi,
    private estimateExportService: EstimateExportService,
    private closeoutQuotesService: CloseoutQuotesService,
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
      withLatestFrom(this.drawingsApi.allActiveDrawings$, this.projectsApi.selectedProject$),
      switchMap(([action, allActiveDrawings, selectedProject]) => {
        return this.estimateExportService
          .exportEstimate(action.resource, action.selectedEstimate, allActiveDrawings, action.bomItems, action.quotes)
          .pipe(
            take(1),
            map((data) => {
              this.estimateExportService.downloadEstimateReport(
                data,
                action.resource.type,
                selectedProject.name,
                action.selectedEstimate.name
              );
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
      switchMap((action) =>
        this.summaryApi.getSummary(action.selectedEstimate.id).pipe(
          switchMap((estimateLineItemList) =>
            this.closeoutQuotesService.getQuotes(action.selectedEstimate.id).pipe(
              map((quotes) =>
                EstimateActions.ExportEstimate({
                  resource: action.resource,
                  selectedEstimate: action.selectedEstimate,
                  bomItems: this.estimateExportService.getBomListSummary(estimateLineItemList.data),
                  quotes: quotes,
                })
              )
            )
          ),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('estimateExport.estimateExportError' + error));
            return of(EstimateActions.ExportEstimateError({ error: error }));
          })
        )
      )
    )
  );
}
