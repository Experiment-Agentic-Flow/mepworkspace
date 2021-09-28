import { TestBed } from '@angular/core/testing';
import { Observable, throwError, of, ReplaySubject } from 'rxjs';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/angular';
import { hot, cold, getTestScheduler } from '@nrwl/angular/testing';
import { DrawingsEffects } from './drawings.effects';
import {
  LoadDrawings,
  DrawingsLoaded,
  ConvertDrawing,
  ConvertDrawingError,
  DrawingsLoadError,
  EditDrawingName,
  EditDrawingNameError,
  ConvertDrawingSuccess,
  DeleteDrawing,
  DeleteDrawingSuccess,
  DeleteDrawingsSuccess,
  EditDrawingOrder,
  EditDrawingOrderError,
  LoadDrawingScales,
  DrawingScalesLoadError,
  EditDrawingScale,
  EditDrawingScaleError,
  EditDrawingRotation,
  EditDrawingRotationError,
  SaveCalibratedDrawingScaleError,
  SaveCalibratedDrawingScale,
  RequestUploadDrawingBatch,
  UploadDrawing,
  UploadDrawingSuccess,
  QueryUploadedDrawings,
  QueryUploadedDrawingsSuccess,
  EditDrawingStatus,
  EditDrawingStatusError,
  RefreshDrawings,
  RefreshDrawingsSuccess,
  GetDrawingsWithAnnotations,
  GetDrawingsWithAnnotationsSuccess,
  GetDrawingsWithAnnotationsError,
  DeleteDrawings,
  DeleteDrawingsError,
  EditDrawingScaleSuccess,
  EditDrawingRotationSuccess,
  EditDrawingOrderSuccess,
  EditMultipleDrawingsScale,
  EditMultipleDrawingsScaleSuccess,
  EditMultipleDrawingsScaleError
} from './drawings.actions';
import { DrawingsService } from '../services/drawings.service';
import { ScalesService } from '../services/scales.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslocoService } from '@ngneat/transloco';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Scale, SCALE_TYPE } from '../models/scale-model';
import { ToastService } from '@hcworkspace/utils-common';
import { StateService } from '../application-services/state.service';
import { UploadRequest } from '../models/upload-request';
import { UploadRequestResponse } from '../models/upload-request-response';
import { Page } from '../models/conversion-result';
import { IsometricScalesService } from '../services/isometric-scales.service';

describe('DrawingsEffects', () => {
  let actions$: Observable<any>;

  let mockStateService: StateService, isometricScaleServiceStub: IsometricScalesService;

  let spyResult: any;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    const scalesServiceStub = <any>{
      getScalesForTenant() { },
      saveScale() { },
    };

    mockStateService = {
      selectedEstimateId$: of('estimate-id'),
      isometricScale$: of(false),
      enableNewScales$: of(false)
    };

    const drawingsServiceStub = <any>{
      getDrawingsForEstimate(id: string) { },
      convertDrawing() { },
      deleteDrawing(drawingId: string) { },
      deleteDrawings(drawingIds: string[]){},
      updateDrawingName() { },
      updateDrawingOrder() { },
      updateDrawingScale() { },
      updateDrawingFullScale() { },
      updateMultipleDrawingsFullScale(){},
      updateDrawingRotation() { },
      requestUploadDrawings(uploadRequest: UploadRequest) { },
      uploadDrawings(uploadRequestResponse: UploadRequestResponse[], files: File[]) { },
      queryUploadedDrawing(conversionId: string, estimateId: string) { },
      updateDrawingStatus() {},
      getDrawingsWithAnnotations() {},
    };

    const toastServiceStub = <any>{
      error(message: string) { },
    };

    const translocoServiceStub: TranslocoService = <any>{
      translate(key) {
        return key;
      },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    isometricScaleServiceStub = <any>{
      getIsoScale() { },
      getIsoMetricScale() { },
    };

    spyResult = {
      IsometricScaleService: {
        getIsoScale: <Scale>{ name: 'isoScaleName', drawingLength: 0, screenLength: 0, scaleType: SCALE_TYPE.NoScale },
        getIsoMetricScale: <Scale>{
          name: 'isometricScaleName',
          drawingLength: 0,
          screenLength: 0,
          scaleType: SCALE_TYPE.NoScale,
        },
      },
    };

    spyOn(isometricScaleServiceStub, 'getIsoScale').and.callFake(() => spyResult.IsometricScaleService.getIsoScale);
    spyOn(isometricScaleServiceStub, 'getIsoMetricScale').and.callFake(
      () => spyResult.IsometricScaleService.getIsoMetricScale
    );

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        DrawingsEffects,
        DataPersistence,
        { provide: DrawingsService, useFactory: () => drawingsServiceStub },
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => mockStateService },
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: IsometricScalesService, useFactory: () => isometricScaleServiceStub },
      ],
    });
  });

  describe('loadDrawings$', () => {
    it('should return a drawings loaded action with a payload of drawings for the specified id', () => {
      actions$ = of(new LoadDrawings('estimate-id'));

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      drawingsService.getDrawingsForEstimate = () => <any>of([{ id: 'A' }, { id: 'B' }]);

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      const emissions = [];
      subject.loadDrawings$.subscribe((v) => emissions.push(v));
      expect(emissions).toEqual([
        new DrawingsLoaded(
          <any>jasmine.arrayContaining([
            { id: 'A', isDigitalDrawing: true },
            { id: 'B', isDigitalDrawing: true },
          ])
        ),
      ]);
    });

    it('RefreshDrawings - should return a refresh drawings success action with a payload of drawings for the specified id', () => {
      actions$ = of(new RefreshDrawings('estimate-id'));

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      drawingsService.getDrawingsForEstimate = () => <any>of([{ id: 'A' }, { id: 'B' }]);

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      const emissions = [];
      subject.loadDrawings$.subscribe((v) => emissions.push(v));
      expect(emissions).toEqual([
        new RefreshDrawingsSuccess(
          <any>jasmine.arrayContaining([
            { id: 'A', isDigitalDrawing: true },
            { id: 'B', isDigitalDrawing: true },
          ])
        ),
      ]);
    });

    it('should append the no drawing placeholder', () => {
      actions$ = of(new LoadDrawings('estimate-id'));
      const translocoService: TranslocoService = TestBed.inject(TranslocoService);
      const spy = spyOn(translocoService, 'translate');

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      drawingsService.getDrawingsForEstimate = () => <any>of([{ id: 'A' }, { id: 'B' }]);

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      const emissions = [];
      subject.loadDrawings$.subscribe((v) => emissions.push(v));

      expect(spy).toHaveBeenCalled();
      expect(emissions).toEqual([
        new DrawingsLoaded(
          <any>jasmine.arrayContaining([
            {
              id: 'estimate-id',
              estimateId: 'estimate-id',
              name: translocoService.translate('ticksheet.noDrawing'),
              imagePath: 'data:image/svg+xml;utf8,%3Csvg xmlns="http://www.w3.org/2000/svg"%3E%3C/svg%3E',
              isDigitalDrawing: false,

              order: 1000000,
            },
          ])
        ),
      ]);
    });

    it('should handle errors by returning a drawings load error action and notify the user', () => {
      actions$ = hot('-a-|', { a: new LoadDrawings('estimate-id') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      drawingsServiceStub.getDrawingsForEstimate  = () => throwError('error loading drawings');

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => { });

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.loadDrawings$).toBeObservable(hot('-a-|', { a: new DrawingsLoadError('error loading drawings') }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('convertDrawing$', () => {
    it('should emit LoadDrawings and ConvertDrawingSuccess actions with the payload of the converted drawing Id ', () => {
      actions$ = hot('-a', { a: new ConvertDrawing('convert-id', 'filename', 'estimate-id', 'user-id') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'convertDrawing').and.returnValue(cold('-b|', { b: 'estimate-id' }));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.convertDrawing$).toBeObservable(
        hot('--(ab)', { a: new RefreshDrawings('estimate-id'), b: new ConvertDrawingSuccess('convert-id') })
      );
    });

    it('should only emit ConvertDrawingSuccess action with the payload if estimateId is not the same from action.estimateId ', () => {
      actions$ = hot('-a', { a: new ConvertDrawing('convert-id', 'filename', 'estimate-id-1', 'user-id') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'convertDrawing').and.returnValue(cold('-b|', { b: 'estimate-id-2' }));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.convertDrawing$).toBeObservable(
        hot('--(a)', { a: new ConvertDrawingSuccess('convert-id') })
      );
    });

    it('should provide a message to the user when an error occurs', () => {
      actions$ = hot('a', { a: new ConvertDrawing('convert-id', 'filename.pdf', 'estimate-id', 'user-id') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'convertDrawing').and.returnValue(cold('#', {}, 'error!'));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => { });

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.convertDrawing$).toBeObservable(hot('a', { a: new ConvertDrawingError('error!', 'convert-id') }));

      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a ConvertDrawingError when an error occurs', () => {
      actions$ = hot('a', { a: new ConvertDrawing('convert-id', 'filename.pdf', 'estimate-id', 'user-id') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'convertDrawing').and.returnValue(cold('#', {}, 'error!'));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.convertDrawing$).toBeObservable(hot('a', { a: new ConvertDrawingError('error!', 'convert-id') }));
    });
  });

  describe('deleteDrawing', () => {
    it('should call the service to delete the drawing', () => {
      actions$ = hot('a', { a: new DeleteDrawing('drawing-id') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const drawingServiceSpy = spyOn(drawingsServiceStub, 'deleteDrawing').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.deleteDrawing$.subscribe();
      getTestScheduler().flush();

      expect(drawingServiceSpy).toHaveBeenCalledWith('drawing-id');
    });

    it('should emit a DeleteDrawingSuccess action on success', () => {
      actions$ = hot('a', { a: new DeleteDrawing('drawing-id') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawing').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.deleteDrawing$).toBeObservable(hot('a', { a: new DeleteDrawingSuccess('drawing-id') }));
    });

    it('should call the toast service on failure', () => {
      const store = TestBed.inject(MockStore);
      store.setState({ drawings: { activeEstimateId: 'estimate-id' } });

      actions$ = of(new DeleteDrawing('drawing-id'));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawing').and.returnValue(throwError('error'));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastServiceStub, 'error').and.callThrough();

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.deleteDrawing$.subscribe(
        () => { },
        () => { }
      );
      getTestScheduler().flush();

      expect(toastServiceSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('should reload drawings for the active estimate on failure', () => {
      const store = TestBed.inject(MockStore);
      store.setState({ drawings: { activeEstimateId: 'estimate-id' } });

      actions$ = of(new DeleteDrawing('drawing-id'));
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawing').and.returnValue(throwError('error'));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const emits = [];
      subject.deleteDrawing$.subscribe(
        (result) => emits.push(result),
        () => { }
      );

      expect(emits[0]).toEqual(new LoadDrawings('estimate-id'));
    });
  });
  describe('deleteDrawings', () => {
    it('should call the service to delete the drawings', () => {
      actions$ = hot('a', { a: new DeleteDrawings(['drawing-id']) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const drawingServiceSpy = spyOn(drawingsServiceStub, 'deleteDrawings').and.returnValue(of(['drawing-id']));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.deleteDrawings$.subscribe();
      getTestScheduler().flush();

      expect(drawingServiceSpy).toHaveBeenCalledWith(['drawing-id']);
    });

    it('should emit a DeleteDrawingsSuccess action on success', () => {
      actions$ = hot('a', { a: new DeleteDrawings(['drawing-id']) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawings').and.returnValue(of(['drawing-id']));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.deleteDrawings$).toBeObservable(hot('a', { a: new DeleteDrawingsSuccess(['drawing-id']) }));
    });

    it('should call the toast service on failure', () => {
      const store = TestBed.inject(MockStore);
      store.setState({ drawings: { activeEstimateId: 'estimate-id' } });

      actions$ = of(new DeleteDrawings(['drawing-id']));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawings').and.returnValue(throwError('error'));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastServiceStub, 'error').and.callThrough();

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.deleteDrawings$.subscribe(
        () => { },
        () => { }
      );
      getTestScheduler().flush();

      expect(toastServiceSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editDrawingName$', () => {
    it('should call updateDrawing with correct params', () => {
      actions$ = hot('a', { a: new EditDrawingName('drawingId', 'new name', 'old name') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingName').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.editDrawingName$.subscribe();
      getTestScheduler().flush();

      expect(updateSpy).toHaveBeenCalledWith('drawingId', 'new name');
    });

    it('should return a RevertDrawingName action on error', () => {
      actions$ = hot('a', { a: new EditDrawingName('drawingId', 'new name', 'old name') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingName').and.returnValue(cold('#|', 'error'));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingName$).toBeObservable(
        hot('a', { a: new EditDrawingNameError('drawingId', 'old name') })
      );
    });

    it('should call the toast service on failure', () => {
      actions$ = hot('a', { a: new EditDrawingName('drawing-id', 'new name', 'old name') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingName').and.returnValue(cold('#|', 'error'));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastServiceStub, 'error').and.callThrough();

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.editDrawingName$.subscribe(
        () => { },
        () => { }
      );

      getTestScheduler().flush();

      expect(toastServiceSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editDrawingOrder$', () => {
    it('it should call the drawings service to update the order with the correct values', () => {
      actions$ = hot('a', { a: new EditDrawingOrder('drawing-a', 2, 1) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingOrder').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingOrder$).toBeObservable(hot('a', { a: new EditDrawingOrderSuccess() }));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', 2);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', () => {
      actions$ = hot('a', { a: new EditDrawingOrder('drawing-a', 2, 1) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingOrder').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editDrawingOrder$).toBeObservable(hot('a', { a: new EditDrawingOrderError('drawing-a', 1) }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editDrawingScale$', () => {
    it('it should call the drawings service to update the scale with the correct values', () => {
      actions$ = hot('a', { a: new EditDrawingScale('drawing-a', { id: '2' }, '1') });

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.enableNewScales$ = of(false);

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingScale').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingScale$).toBeObservable(hot('a', { a: new EditDrawingScaleSuccess() }));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', '2');
    });

    it('it should call the drawings service to update the full scale with the correct values with new scales feature', () => {
      const scaleInfo = {
        id: '2',
        screenLength: 50,
        drawingLength: 30,
        name: "mock-scale"
      }

      actions$ = hot('a', {
        a: new EditDrawingScale('drawing-a', scaleInfo, '1')
      });

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.enableNewScales$ = of(true);

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingFullScale').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingScale$).toBeObservable(hot('a', { a: new EditDrawingScaleSuccess() }));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', scaleInfo);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', () => {
      actions$ = hot('a', { a: new EditDrawingScale('drawing-a', { id: '2', name: 'new scale' }, '1') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingScale').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editDrawingScale$).toBeObservable(hot('a', { a: new EditDrawingScaleError('drawing-a', '1') }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('it should show a toast error when an error occurs. The error should include the scale name', () => {
      actions$ = hot('a', { a: new EditDrawingScale('drawing-a', { id: '2', name: 'new scale' }, '1') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingScale').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editDrawingScale$).toBeObservable(hot('a', { a: new EditDrawingScaleError('drawing-a', '1') }));
      expect(toastSpy).toHaveBeenCalledWith('drawings.editDrawingScalenew scale');
    });
  });

  describe('editMultipleDrawingsScale$', () => {
    it('should call the drawings service with drawing ids and scale and return success action', () =>{
      actions$ = hot('a', { a: new EditMultipleDrawingsScale(['d1', 'd2'], { id: '2' }) });
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const editScaleSpy = spyOn(drawingsServiceStub, 'updateMultipleDrawingsFullScale').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editMultipleDrawingsScale$).toBeObservable(hot('a', {a: new EditMultipleDrawingsScaleSuccess()}));
      expect(editScaleSpy).toHaveBeenCalledWith(['d1', 'd2'], { id: '2' });
    });

    it('should call the drawings service with drawing ids and scale and return error action when the service fails', () =>{
      actions$ = hot('a', { a: new EditMultipleDrawingsScale(['d1', 'd2'], { id: '2' }) });
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const editScaleSpy = spyOn(drawingsServiceStub, 'updateMultipleDrawingsFullScale').and.returnValue(throwError(''));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editMultipleDrawingsScale$).toBeObservable(hot('a', {a: new EditMultipleDrawingsScaleError()}));
      expect(editScaleSpy).toHaveBeenCalledWith(['d1', 'd2'], { id: '2' });
    });
  });

  describe('editDrawingRotation$', () => {
    it('it should call the drawings service to update the rotation with the correct values', () => {
      actions$ = hot('a', { a: new EditDrawingRotation('drawing-a', 2, 1) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingRotation').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingRotation$).toBeObservable(hot('a', { a: new EditDrawingRotationSuccess() }));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', 2);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', () => {
      actions$ = hot('a', { a: new EditDrawingRotation('drawing-a', 2, 1) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingRotation').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editDrawingRotation$).toBeObservable(
        hot('a', { a: new EditDrawingRotationError('drawing-a', 1) })
      );
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('loadScales$', () => {
    it('should call load metric drawing scales when the selected estimate is set to use metric measurements', () => {
      const store = TestBed.inject(MockStore);

      const initialState = {
        estimates: {
          estimateList: [<any>{ id: 'estimate-id', status: 'Pending', measurementSystem: 'Metric' }],
          selectedId: 'estimate-id',
        },
        drawings: {
          selectedId: 'drawing-id',
        },
      };

      store.setState(initialState);

      const scalesService: ScalesService = TestBed.inject(ScalesService);
      scalesService.getScalesForTenant = jasmine.createSpy('getScalesForTenant').and.returnValue(of([]));
      actions$ = of(new LoadDrawingScales());

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.loadDrawingScales$.subscribe(
        () => { },
        () => { }
      );
      getTestScheduler().flush();

      expect(scalesService.getScalesForTenant).toHaveBeenCalledWith(true, 'drawing-id');
    });

    it('should call load imperial drawing scales when the selected estimate is set to use imperial measurements', () => {
      const store = TestBed.inject(MockStore);

      const initialState = {
        estimates: {
          estimateList: [<any>{ id: 'estimate-id', status: 'Pending', measurementSystem: 'US' }],
          selectedId: 'estimate-id',
        },
        drawings: {
          selectedId: 'drawing-id',
        },
      };

      store.setState(initialState);

      const scalesService: ScalesService = TestBed.inject(ScalesService);
      scalesService.getScalesForTenant = jasmine.createSpy('getScalesForTenant').and.returnValue(of([]));
      actions$ = of(new LoadDrawingScales());

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.loadDrawingScales$.subscribe(
        () => { },
        () => { }
      );
      getTestScheduler().flush();

      expect(scalesService.getScalesForTenant).toHaveBeenCalledWith(false, 'drawing-id');
    });

    it('should not add the iso scale into scales list if the isometricScale$ flag is not set', (done) => {
      const store = TestBed.inject(MockStore);

      const initialState = {
        estimates: {
          estimateList: [<any>{ id: 'estimate-id', status: 'Pending', measurementSystem: 'US' }],
          selectedId: 'estimate-id',
        },
        drawings: {
          selectedId: 'drawing-id',
        },
      };

      store.setState(initialState);

      const scalesList = [{ id: 'scaleId' }];

      const scalesService: ScalesService = TestBed.inject(ScalesService);
      scalesService.getScalesForTenant = jasmine.createSpy('getScalesForTenant').and.returnValue(of([...scalesList]));
      actions$ = of(new LoadDrawingScales());

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.loadDrawingScales$.subscribe(
        (data: any) => {
          expect(data.payload).toEqual(scalesList);

          expect(isometricScaleServiceStub.getIsoScale).not.toHaveBeenCalled();
          expect(isometricScaleServiceStub.getIsoMetricScale).not.toHaveBeenCalled();

          done();
        },
        () => { }
      );
    });

    it('should add the iso scale into scales list if the isometricScale$ flag is set and selectedEstimate.measurementSystem = UsScale', (done) => {
      const store = TestBed.inject(MockStore);

      const initialState = {
        estimates: {
          estimateList: [<any>{ id: 'estimate-id', status: 'Pending', measurementSystem: 'US' }],
          selectedId: 'estimate-id',
        },
        drawings: {
          selectedId: 'drawing-id',
        },
      };

      store.setState(initialState);

      const scalesList = [{ id: 'scaleId' }];

      const scalesService: ScalesService = TestBed.inject(ScalesService);
      scalesService.getScalesForTenant = jasmine.createSpy('getScalesForTenant').and.returnValue(of([...scalesList]));
      actions$ = of(new LoadDrawingScales());

      mockStateService.isometricScale$ = of(true);

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.loadDrawingScales$.subscribe(
        (data: any) => {
          expect(data.payload.length).toEqual(2);
          expect(data.payload[0]).toEqual(scalesList[0]);
          expect(data.payload[1]).toEqual(spyResult.IsometricScaleService.getIsoScale);

          expect(isometricScaleServiceStub.getIsoScale).toHaveBeenCalled();
          expect(isometricScaleServiceStub.getIsoMetricScale).not.toHaveBeenCalled();

          done();
        },
        () => { }
      );
    });

    it('should add the isoMetric scale into scales list if the isometricScale$ flag is set and selectedEstimate.measurementSystem = Metric', (done) => {
      const store = TestBed.inject(MockStore);

      const initialState = {
        estimates: {
          estimateList: [<any>{ id: 'estimate-id', status: 'Pending', measurementSystem: 'Metric' }],
          selectedId: 'estimate-id',
        },
        drawings: {
          selectedId: 'drawing-id',
        },
      };

      store.setState(initialState);

      const scalesList = [{ id: 'scaleId' }];

      const scalesService: ScalesService = TestBed.inject(ScalesService);
      scalesService.getScalesForTenant = jasmine.createSpy('getScalesForTenant').and.returnValue(of([...scalesList]));
      actions$ = of(new LoadDrawingScales());

      mockStateService.isometricScale$ = of(true);

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.loadDrawingScales$.subscribe(
        (data: any) => {
          expect(data.payload.length).toEqual(2);
          expect(data.payload[0]).toEqual(scalesList[0]);
          expect(data.payload[1]).toEqual(spyResult.IsometricScaleService.getIsoMetricScale);

          expect(isometricScaleServiceStub.getIsoScale).not.toHaveBeenCalled();
          expect(isometricScaleServiceStub.getIsoMetricScale).toHaveBeenCalled();

          done();
        },
        () => { }
      );
    });

    it('should handle errors by returning a DrawingScalesLoadError action and notify the user', () => {
      const store = TestBed.inject(MockStore);

      const initialState = {
        estimates: {
          estimateList: [<any>{ id: 'id112', status: 'Pending', measurementSystem: 'US' }],
          selectedId: 'id112',
        },

        drawings: [{ selectedId: '123' }],
      };

      store.setState(initialState);

      const scalesService: ScalesService = TestBed.inject(ScalesService);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      scalesService.getScalesForTenant = () => throwError('error loading drawing scales');
      actions$ = hot('a', { a: new LoadDrawingScales() });
      expect(subject.loadDrawingScales$).toBeObservable(
        hot('a', { a: new DrawingScalesLoadError('error loading drawing scales') })
      );
    });
  });

  describe('saveCalibratedDrawingScales$', () => {
    it('should call saveScale() when feature flag is false', () => {
      const scalesService: ScalesService = TestBed.inject(ScalesService);
      const scaleStub: Scale = { id: 'abc123' };
      const saveSpy = spyOn(scalesService, 'saveScale').and.returnValue(cold('a|', {}));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.enableNewScales$ = of(false);
      actions$ = hot('a', { a: new SaveCalibratedDrawingScale(scaleStub) });
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.saveCalibratedDrawingScale$.subscribe();
      getTestScheduler().flush();

      expect(saveSpy).toHaveBeenCalledWith(scaleStub);
      expect(subject.saveCalibratedDrawingScale$).toBeObservable(hot('-'));
    });

    it('should call updateDrawingFullScale() when feature flag is true', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const scaleStub: Scale = { id: 'abc123', drawingId: 'drawing-id' };
      const saveSpy = spyOn(drawingService, 'updateDrawingFullScale').and.returnValue(cold('a|', {}));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.enableNewScales$ = of(true);
      actions$ = hot('a', { a: new SaveCalibratedDrawingScale(scaleStub) });
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.saveCalibratedDrawingScale$.subscribe();
      getTestScheduler().flush();

      expect(saveSpy).toHaveBeenCalledWith('drawing-id', scaleStub);
      expect(subject.saveCalibratedDrawingScale$).toBeObservable(hot('-'));
    });
    it('should handle errors by returning a SaveCalibratedDrawingScaleError action and notify the user', () => {
      const scalesService: ScalesService = TestBed.inject(ScalesService);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const scaleStub: Scale = { id: 'abc123' };
      const expected = 'error saving drawing scales';
      scalesService.saveScale = () => throwError(expected);

      actions$ = hot('a', { a: new SaveCalibratedDrawingScale(scaleStub) });

      expect(subject.saveCalibratedDrawingScale$).toBeObservable(
        hot('a', { a: new SaveCalibratedDrawingScaleError(expected) })
      );
    });
  });

  describe('requestUploadDrawingBatch$', () => {
    it('should emit the UploadDrawing action with the payload of the upload request response', () => {
      const uploadRequest = {
        convertTo: "png",
        files: [new File([], "dummy-filename")],
        estimateId: "dummy-estimateId"
      };

      actions$ = hot('-a', { a: new RequestUploadDrawingBatch(uploadRequest) });

      const response = {
        conversionId: "dummy-conversionId",
        metadata: null,
        sharedUploadUrl: "dummy-sharedUploadUrl",
        uploaded: true,
        converted: false
      };

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'requestUploadDrawings').and.returnValue(of([response]));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.requestUploadDrawingBatch$).toBeObservable(
        hot('-a', { a: new UploadDrawing([response], uploadRequest.files) })
      );
    });

    it('should provide a message to the user when an error occurs', () => {
      const uploadRequest = {
        convertTo: "png",
        files: [new File([], "dummy-filename")],
        estimateId: "dummy-estimateId"
      };

      actions$ = hot('-a', { a: new RequestUploadDrawingBatch(uploadRequest) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'requestUploadDrawings').and.returnValue(cold('#|', 'error'));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastServiceStub, 'error').and.callThrough();

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.requestUploadDrawingBatch$.subscribe(() => { }, () => { });

      getTestScheduler().flush();

      expect(toastServiceSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('uploadDrawing$', () => {
    it('should emit the UploadDrawingSuccess action with the payload of the upload drawings response', () => {
      const response = {
        conversionId: "dummy-conversionId",
        metadata: null,
        sharedUploadUrl: "dummy-sharedUploadUrl",
        uploaded: true,
        converted: false
      };
      const files = [new File([], "dummy-filename")];

      actions$ = hot('-a', { a: new UploadDrawing([response], files) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);

      spyOn(drawingsServiceStub, 'uploadDrawings').and.returnValue(of([]));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.uploadDrawing$).toBeObservable(
        hot('-a', { a: new UploadDrawingSuccess([]) })
      );
    });

    it('should provide a message to the user when an error occurs', () => {
      const response = {
        conversionId: "dummy-conversionId",
        metadata: null,
        sharedUploadUrl: "dummy-sharedUploadUrl",
        uploaded: true,
        converted: false
      };
      const files = [new File([], "dummy-filename")];

      actions$ = hot('-a', { a: new UploadDrawing([response], files) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'uploadDrawings').and.returnValue(cold('#|', 'error'));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastServiceStub, 'error').and.callThrough();

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.uploadDrawing$.subscribe(() => { }, () => { });

      getTestScheduler().flush();

      expect(toastServiceSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('queryUploadedDrawings$', () => {
    it('should emit the QueryUploadedDrawingsSuccess action with the payload of the query uploaded drawings response', () => {
      const conversionId = "dummy-conversionId";
      const estimateId = "dummy-estimateId";

      actions$ = hot('-a', { a: new QueryUploadedDrawings(conversionId, estimateId) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const page: Page = {
        conversionId: conversionId,
        converted: true,
        drawingId: "",
        estimateId: estimateId,
        expectedPages: 2,
        id: "",
        uploaded: new Date(),
        modified: new Date(),
        pageNumber: 1,
        storageName: "",
        userId: "",
        fileName: ""
      }

      spyOn(drawingsServiceStub, 'queryUploadedDrawing').and.returnValue(of([page]));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.queryUploadedDrawings$).toBeObservable(
        hot('-a', { a: new QueryUploadedDrawingsSuccess([page]) })
      );
    });

    it('should provide a message to the user when an error occurs', () => {
      const conversionId = "dummy-conversionId";
      const estimateId = "dummy-estimateId";

      actions$ = hot('-a', { a: new QueryUploadedDrawings(conversionId, estimateId) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'queryUploadedDrawing').and.returnValue(cold('#|', 'error'));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastServiceStub, 'error').and.callThrough();

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.queryUploadedDrawings$.subscribe(() => { }, () => { });

      getTestScheduler().flush();

      expect(toastServiceSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });
  describe('editDrawingStatus$', () => {
    it('should call updateDrawing with correct params', () => {
      actions$ = hot('a', { a: new EditDrawingStatus('drawingId', 1, 2) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingStatus').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.editDrawingStatus$.subscribe();
      getTestScheduler().flush();

      expect(updateSpy).toHaveBeenCalledWith('drawingId', 1);
    });

    it('should return a RevertDrawingStatus action on error', () => {
      actions$ = hot('a', { a: new EditDrawingStatus('drawingId', 1, 2) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingStatus').and.returnValue(cold('#|', 'error'));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingStatus$).toBeObservable(
        hot('a', { a: new EditDrawingStatusError('drawingId', 2) })
      );
    });

    it('should call the toast service on failure', () => {
      actions$ = hot('a', { a: new EditDrawingStatus('drawing-id', 1, 2) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingStatus').and.returnValue(cold('#|', 'error'));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastServiceStub, 'error').and.callThrough();

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.editDrawingStatus$.subscribe(
        () => { },
        () => { }
      );

      getTestScheduler().flush();

      expect(toastServiceSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });
  describe('getDrawingsWithAnnotations$', () => {
    it('should call getDrawingsWithAnnotations and dispatch getDrawingsWithAnnotationsSuccess() action when service result is valid', () => {
      const mockDrawingIdsHasAnnotations: string[] = ['1', '2'];

      actions$ = hot('a', { a: new GetDrawingsWithAnnotations('estimateId') });

     const drawingsService:DrawingsService = TestBed.inject(DrawingsService);

      const serviceSpy = spyOn(drawingsService, 'getDrawingsWithAnnotations').and.returnValue(of(mockDrawingIdsHasAnnotations));

     const effects:DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(effects.getDrawingsWithAnnotations$).toBeObservable(hot('a', { a: new GetDrawingsWithAnnotationsSuccess(mockDrawingIdsHasAnnotations)}));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call getDrawingsWithAnnotations() method and dispatch getDrawingsWithAnnotationsError when the service errors', () => {
      actions$ = hot('a', { a: new GetDrawingsWithAnnotations('estimateId') });
      const drawingsService:DrawingsService = TestBed.inject(DrawingsService);

      const serviceSpy = spyOn(drawingsService, 'getDrawingsWithAnnotations').and.returnValue(throwError("Load drawing Ids error"));
      const effects:DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(effects.getDrawingsWithAnnotations$).toBeObservable(hot('a', { a: new GetDrawingsWithAnnotationsError() }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });
});
