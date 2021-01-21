import { Injectable } from "@angular/core";
import { StateService } from "../aplication-services/state.service";
import { ToastService } from "@hcworkspace/utils-common";
import { TranslocoService } from "@ngneat/transloco";
import { Actions, Effect, ofType } from "@ngrx/effects";
import { of } from "rxjs";
import { catchError, switchMap, map, withLatestFrom } from "rxjs/operators";
import { EstimateExportService } from "../services/estimate-export.service";
import {
  EstimateActionTypes,
  ExportEstimate,
  ExportEstimateError,
  ExportEstimateSuccess,
  ReadExportEstimateTemplate,
  ReadExportEstimateTemplateError
} from './estimate-export.actions';

@Injectable()
export class ExportEstimateEffects {
@Effect()
  readExportEstimateTemplate$ = this.actions$.pipe(
    ofType(EstimateActionTypes.ReadExportEstimateTemplate),
    switchMap((action: ReadExportEstimateTemplate) => {
      return this.estimateExportService.getExcelTemplate().pipe(
        map(resource => {
          return new ExportEstimate(resource, action.selectedEstimate);
        }),
        catchError(error => {
          this.toastService.error(this.translocoService.translate('estimateExport.readExcelTemplateError'));
          return of(new ReadExportEstimateTemplateError(error))
        })
      );
    })
  );

  @Effect()
  exportEstimate$ = this.actions$.pipe(
    ofType(EstimateActionTypes.ExportEstimate),
    map((action: ExportEstimate) => action),
    withLatestFrom(this.stateService.closeoutState$, this.stateService.allDrawings$),
    switchMap(([action, closeutState, allDrawings]) => {
      return this.estimateExportService.exportEstimate(action.resource, closeutState, action.selectedEstimate, allDrawings).pipe(
        map(data => {
          this.estimateExportService.downloadEstimateReport(data, action.resource.type);
          return new ExportEstimateSuccess();
        }),
        catchError(error => {
          this.toastService.error(this.translocoService.translate('estimateExport.estimateExportError'));
          return of(new ExportEstimateError(error))
        })
      );
    })
  );

  constructor(private stateService: StateService,
    private estimateExportService: EstimateExportService,
    private actions$: Actions,
    private toastService: ToastService,
    private translocoService: TranslocoService) { }
}
