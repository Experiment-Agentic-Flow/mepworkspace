import { TestBed } from '@angular/core/testing';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { DrawingInfo, MeasurementReportRequest } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DownloadUtils } from '@hcworkspace/shared/utilities/download';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of, throwError } from 'rxjs';
import { MeasurementReportService } from '../services/measurement-report.service';
import { MeasurementsActions } from './measurements.actions';
import { MeasurementsEffects } from './measurements.effects';
describe('MeasurementsEffects', () => {
  let actions$: Observable<any>;
  let annotationLayersApi: AnnotationLayersApi;
  let drawingsApi: DrawingsApi;
  let downloadUtils: DownloadUtils;
  let estimatesApi: EstimatesApi;
  let measurementReportService: MeasurementReportService;
  let toastService: MepToastService;
  let translocoService: TranslocoService;

  beforeEach(() => {
    annotationLayersApi = MockService(AnnotationLayersApi, {
      layers$: EMPTY,
    });

    drawingsApi = MockService(DrawingsApi, {
      allActiveDrawings$: EMPTY,
    });

    downloadUtils = MockService(DownloadUtils);
    spyOnAllFunctions(downloadUtils);

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: EMPTY,
    });

    measurementReportService = MockService(MeasurementReportService);
    spyOnAllFunctions(measurementReportService);

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    translocoService = MockService(TranslocoService);
    spyOnAllFunctions(translocoService);

    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        MeasurementsEffects,
        provideMockActions(() => actions$),
        { provide: AnnotationLayersApi, useValue: annotationLayersApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: DownloadUtils, useValue: downloadUtils },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: MeasurementReportService, useValue: measurementReportService },
        { provide: MepToastService, useValue: toastService },
        { provide: TranslocoService, useValue: translocoService },
      ],
    });
  });

  describe('downloadMeasurementSummary$', () => {
    it('should call getMeasurementReportData() and dispatch getMeasurementReportDataSuccess action and display a successful toast message when service result is valid', async () => {
      jest.useFakeTimers().setSystemTime(new Date('2022-01-01 08:00:00'));
      const expectedFilename = 'selected-estimate-name' + '_' + '20220101' + '.xlsx';

      estimatesApi.selectedEstimate$ = of({ id: 'selected-estimate-id', name: 'selected-estimate-name' } as Estimate);
      drawingsApi.allActiveDrawings$ = of([
        {
          id: 'drawing-id-1',
          name: 'drawing-name-1',
          scale: { drawingUoM: { name: 'Feet' } } as Scale,
        } as Drawing,
        {
          id: 'drawing-id-2',
          name: 'drawing-name-2',
          scale: { drawingUoM: { name: 'Metric' } } as Scale,
        } as Drawing,
      ]);
      annotationLayersApi.layers$ = of([
        { id: 'layer-id-1', nodeName: 'layer-name-1' } as LayerNode,
        { id: 'layer-id-2', nodeName: 'layer-name-2' } as LayerNode,
      ]);
      const expectedMeasurementReportRequest = {
        estimateId: 'selected-estimate-id',
        drawings: {
          ['drawing-id-1']: {
            name: 'drawing-name-1',
            unitOfMeasure: 'Feet',
          } as DrawingInfo,
          ['drawing-id-2']: {
            name: 'drawing-name-2',
            unitOfMeasure: 'Metric',
          } as DrawingInfo,
        },
        layers: {
          ['layer-id-1']: 'layer-name-1',
          ['layer-id-2']: 'layer-name-2',
        },
      } as MeasurementReportRequest;

      const fakeBlob = new Blob(['TestData'], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const getMeasurementReportDataSpy = jest
        .spyOn(measurementReportService, 'getMeasurementReportData')
        .mockReturnValue(of(fakeBlob));

      actions$ = of(MeasurementsActions.downloadSummary());

      const measurementsEffects = TestBed.inject(MeasurementsEffects);
      const downloadSummary = await firstValueFrom(measurementsEffects.downloadMeasurementSummary$);

      expect(downloadSummary.type).toEqual('[Measurements Page] Download Summary Success');
      expect(getMeasurementReportDataSpy).toHaveBeenCalledWith(expectedMeasurementReportRequest);
      expect(downloadUtils.downloadBlob).toHaveBeenCalledWith(fakeBlob, expectedFilename);
      expect(toastService.success).toHaveBeenCalledWith(
        translocoService.translate('sharedAnnotations.measurementSummary.toast.completeMsg'),
        'success'
      );

      jest.useRealTimers();
    });

    it('should call getMeasurementReportData() and dispatch getMeasurementReportDataError and display an error toast message when the service errors', async () => {
      estimatesApi.selectedEstimate$ = of({ id: 'selected-estimate-id', name: 'selected-estimate-name' } as Estimate);
      drawingsApi.allActiveDrawings$ = of([
        {
          id: 'drawing-id-1',
          name: 'drawing-name-1',
          scale: { drawingUoM: { name: 'Feet' } } as Scale,
        } as Drawing,
        {
          id: 'drawing-id-2',
          name: 'drawing-name-2',
          scale: { drawingUoM: { name: 'Metric' } } as Scale,
        } as Drawing,
      ]);
      annotationLayersApi.layers$ = of([
        { id: 'layer-id-1', nodeName: 'layer-name-1' } as LayerNode,
        { id: 'layer-id-2', nodeName: 'layer-name-2' } as LayerNode,
      ]);
      const expectedMeasurementReportRequest = {
        estimateId: 'selected-estimate-id',
        drawings: {
          ['drawing-id-1']: {
            name: 'drawing-name-1',
            unitOfMeasure: 'Feet',
          } as DrawingInfo,
          ['drawing-id-2']: {
            name: 'drawing-name-2',
            unitOfMeasure: 'Metric',
          } as DrawingInfo,
        },
        layers: {
          ['layer-id-1']: 'layer-name-1',
          ['layer-id-2']: 'layer-name-2',
        },
      } as MeasurementReportRequest;

      const getMeasurementReportDataSpy = jest
        .spyOn(measurementReportService, 'getMeasurementReportData')
        .mockReturnValue(throwError(() => 'error'));

      actions$ = of(MeasurementsActions.downloadSummary());

      const measurementsEffects = TestBed.inject(MeasurementsEffects);
      const downloadSummary = await firstValueFrom(measurementsEffects.downloadMeasurementSummary$);

      expect(downloadSummary.type).toEqual('[Measurements Page] Download Summary Error');
      expect(getMeasurementReportDataSpy).toHaveBeenCalledWith(expectedMeasurementReportRequest);
      expect(toastService.error).toHaveBeenCalledWith(
        translocoService.translate('sharedAnnotations.measurementSummary.toast.errorNotification')
      );
    });
  });

  describe('buildMeasurementReportRequestObject', () => {
    let effects: MeasurementsEffects;
    beforeEach(() => {
      effects = TestBed.inject(MeasurementsEffects);
    });

    it('should include numberText in drawing name if present', () => {
      const layers: LayerNode[] = [
        { id: 'layer1', nodeName: 'Layer 1' } as LayerNode
      ];
      const allActiveDrawings: Drawing[] = [
        {
          id: 'drawing1',
          name: 'Test Drawing',
          numberText: 'X-999',
          scale: { drawingUoM: { name: 'Feet' } } as Scale
        } as Drawing
      ];
      const estimateId = 'estimate-1';
      const result = (effects as any).buildMeasurementReportRequestObject(layers, allActiveDrawings, estimateId);
      expect(result.drawings['drawing1'].name).toBe('X-999 - Test Drawing');
      expect(result.drawings['drawing1'].unitOfMeasure).toBe('Feet');
    });

    it('should use only drawing name if numberText is missing or empty', () => {
      const layers: LayerNode[] = [
        { id: 'layer1', nodeName: 'Layer 1' } as LayerNode
      ];
      const allActiveDrawings: Drawing[] = [
        {
          id: 'drawing2',
          name: 'No Number Drawing',
          numberText: '',
          scale: { drawingUoM: { name: 'Metric' } } as Scale
        } as Drawing,
        {
          id: 'drawing3',
          name: 'Null Number Drawing',
          numberText: null,
          scale: { drawingUoM: { name: 'Metric' } } as Scale
        } as Drawing,
        {
          id: 'drawing4',
          name: 'Undefined Number Drawing',
          scale: { drawingUoM: { name: 'Metric' } } as Scale
        } as Drawing
      ];
      const estimateId = 'estimate-2';
      const result = (effects as any).buildMeasurementReportRequestObject(layers, allActiveDrawings, estimateId);
      expect(result.drawings['drawing2'].name).toBe('No Number Drawing');
      expect(result.drawings['drawing3'].name).toBe('Null Number Drawing');
      expect(result.drawings['drawing4'].name).toBe('Undefined Number Drawing');
    });
  });
});
