import { Injectable } from '@angular/core';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { Layer } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { MeasurementReportRequest } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DownloadUtils } from '@hcworkspace/shared/utilities/download';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { format } from 'date-fns';
import { catchError, concatMap, map, of, withLatestFrom } from 'rxjs';
import { MeasurementReportService } from '../services/measurement-report.service';
import { MeasurementsActions } from './measurements.actions';

@Injectable()
export class MeasurementsEffects {
  constructor(
    private readonly actions$: Actions,
    private readonly annotationLayersApi: AnnotationLayersApi,
    private readonly drawingsApi: DrawingsApi,
    private readonly downloadUtils: DownloadUtils,
    private readonly estimatesApi: EstimatesApi,
    private readonly measurementReportService: MeasurementReportService,
    private readonly toastService: MepToastService,
    private readonly translocoService: TranslocoService
  ) {}

  downloadMeasurementSummary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MeasurementsActions.downloadSummary),
      withLatestFrom(
        this.annotationLayersApi.layers$,
        this.drawingsApi.allActiveDrawings$,
        this.estimatesApi.selectedEstimate$
      ),
      concatMap(([_action, layers, allActiveDrawings, selectedEstimate]) => {
        const measurementReportRequestObject: MeasurementReportRequest = this.buildMeasurementReportRequestObject(
          layers,
          allActiveDrawings,
          selectedEstimate.id
        );

        return this.measurementReportService.getMeasurementReportData(measurementReportRequestObject).pipe(
          map((data: Blob) => {
            const filename = this.buildExcelFileName(selectedEstimate.name);
            this.downloadUtils.downloadBlob(data, filename);

            this.toastService.success(
              this.translocoService.translate('sharedAnnotations.measurementSummary.toast.completeMsg'),
              'success'
            );
            return MeasurementsActions.downloadSummarySuccess();
          }),
          catchError(() => {
            this.toastService.error(
              this.translocoService.translate('sharedAnnotations.measurementSummary.toast.errorNotification')
            );
            return of(MeasurementsActions.downloadSummaryError());
          })
        );
      })
    )
  );

  private buildMeasurementReportRequestObject(
    layers: Layer[],
    allActiveDrawings: Drawing[],
    selectedEstimateId: string
  ) {
    const layersIdsNames = Object.assign({}, ...layers.map((x) => ({ [x.id]: x.name })));
    const drawingsInfo = Object.assign(
      {},
      ...allActiveDrawings.map((x) => ({
        [x.id]: {
          name: x.numberText ? `${x.numberText} - ${x.name}` : x.name,
          unitOfMeasure: x.scale?.drawingUoM?.name,
        },
      }))
    );

    const measurementReportRequestObject: MeasurementReportRequest = {
      estimateId: selectedEstimateId,
      drawings: drawingsInfo,
      layers: layersIdsNames,
    };
    return measurementReportRequestObject;
  }

  private buildExcelFileName(estimateName: string) {
    var currentDate = format(new Date(), 'yyyyMMdd');
    var fileName = estimateName + '_' + currentDate + '.xlsx';
    return fileName;
  }
}
