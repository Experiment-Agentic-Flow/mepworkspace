import { HttpClientTestingModule } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  Drawing,
  DrawingOverlay,
  DrawingsSelectionOptions,
  FILE_TYPE,
  FOLDER_TYPE,
  Legend,
  Page,
} from '@hcworkspace/shared/estimating/drawings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store, StoreModule } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, NEVER, Observable, of, ReplaySubject, Subject, throwError } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { DrawingsService, UploadDocument } from '../services/drawings.service';
import { IsometricScalesService } from '../services/isometric-scales.service';
import { ScalesService } from '../services/scales.service';
import { TrimbleConversionService } from '../services/trimble-conversion.service';
import { TrimbleNotificationsService } from '../services/trimble-notifications.service';
import {
  BeginConversion,
  BeginConversionError,
  BeginConversionSuccess,
  ConvertDrawingError,
  ConvertDrawingSuccess,
  DeleteDrawing,
  DeleteDrawingOverlay,
  DeleteDrawingOverlayError,
  DeleteDrawingOverlaySuccess,
  DeleteDrawings,
  DeleteDrawingsSuccess,
  DeleteDrawingSuccess,
  DrawingCreated,
  DrawingScalesLoadError,
  DrawingsLoaded,
  DrawingsLoadError,
  EditDrawingName,
  EditDrawingNameError,
  EditDrawingOrder,
  EditDrawingOrderError,
  EditDrawingOrderSuccess,
  EditDrawingRotation,
  EditDrawingRotationError,
  EditDrawingRotationSuccess,
  EditDrawingScale,
  EditDrawingScaleError,
  EditDrawingScaleSuccess,
  EditDrawingStatus,
  EditDrawingStatusError,
  EditMultipleDrawingsScale,
  EditMultipleDrawingsScaleError,
  EditMultipleDrawingsScaleSuccess,
  GetDrawingOverlays,
  GetDrawingOverlaysError,
  GetDrawingsWithAnnotations,
  GetDrawingsWithAnnotationsError,
  GetDrawingsWithAnnotationsSuccess,
  LoadDrawings,
  LoadDrawingScales,
  LowPriorityRefreshDrawings,
  NextDrawing,
  NextDrawingSuccess,
  PreviousDrawing,
  PreviousDrawingSuccess,
  QueryUploadedDrawings,
  QueryUploadedDrawingsSuccess,
  RefreshDrawings,
  RefreshDrawingsSuccess,
  ReplaceDrawingOverlay,
  ReplaceDrawingOverlayError,
  RequestUploadDrawingBatch,
  RestoreDrawing,
  RestoreDrawingError,
  RestoreDrawingSuccess,
  SaveAndSwapDrawingOverlay,
  SaveAndSwapDrawingOverlayError,
  SaveAndSwapDrawingOverlaySuccess,
  SaveCalibratedDrawingScale,
  SaveCalibratedDrawingScaleError,
  SaveDocumentToConvert,
  SaveDocumentToConvertError,
  SaveDrawingOverlay,
  SaveDrawingOverlayError,
  SaveLegend,
  SaveLegendError,
  SaveLegendSuccess,
  SelectDrawing,
  SetCurrentDrawingsSelection,
  SwapDrawings,
  SwapDrawingsError,
  SwapDrawingsSuccess,
  UpdateCustomerForDrawingsOfEstimate,
  UpdateCustomerForDrawingsOfEstimateError,
  UpdateCustomerForDrawingsOfEstimateSuccess,
  UpdateDrawingOverlay,
  UpdateDrawingOverlayError,
  UploadDrawing,
  UploadDrawingSuccess,
} from './drawings.actions';
import { DrawingsEffects } from './drawings.effects';
import { DrawingsFacade } from './drawings.facade';

describe('DrawingsEffects', () => {
  let actions$: Observable<any>;

  let drawingsService: DrawingsService;
  let trimbleConversionService: TrimbleConversionService;
  let trimbleNotificationsService: TrimbleNotificationsService;
  let stateService: StateService;
  let isometricScaleServiceStub: IsometricScalesService;
  let spyResult: any;
  let drawingsFacadeStub: DrawingsFacade;

  beforeEach(() => {
    drawingsFacadeStub = MockService(DrawingsFacade, {
      currentDrawings$: of([
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 2 },
        { id: 'drawing-3', order: 3 },
      ] as Drawing[]),
      allDrawings$: of([
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 2 },
        { id: 'drawing-3', order: 3 },
      ] as Drawing[]),
      selectedId$: EMPTY,
      drawingOverlays$: of([]),
    });

    const scalesServiceStub = <any>{
      getScalesForTenant() {},
      saveScale() {},
    };

    stateService = MockService(StateService);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.isNoDrawingRequired$ = of(true);

    drawingsService = MockService(DrawingsService);
    const toastServiceStub = MockService(ToastService);

    trimbleConversionService = MockService(TrimbleConversionService);

    trimbleNotificationsService = MockService(TrimbleNotificationsService);
    trimbleNotificationsService.drawingCreated$ = NEVER;
    trimbleNotificationsService.conversionError$ = NEVER;
    spyOnAllFunctions(trimbleNotificationsService);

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
      getIsoScale() {},
      getIsoMetricScale() {},
    };

    spyResult = {
      IsometricScaleService: {
        getIsoScale: <Scale>{ name: 'isoScaleName', drawingLength: 0, screenLength: 0, scaleType: ScaleType.NoScale },
        getIsoMetricScale: <Scale>{
          name: 'isometricScaleName',
          drawingLength: 0,
          screenLength: 0,
          scaleType: ScaleType.NoScale,
        },
      },
    };

    spyOn(isometricScaleServiceStub, 'getIsoScale').and.callFake(() => spyResult.IsometricScaleService.getIsoScale);
    spyOn(isometricScaleServiceStub, 'getIsoMetricScale').and.callFake(
      () => spyResult.IsometricScaleService.getIsoMetricScale
    );

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, StoreModule.forRoot({}), EffectsModule.forRoot([]), TranslocoTestingModule],
      providers: [
        DrawingsEffects,
        { provide: DrawingsService, useFactory: () => drawingsService },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TrimbleConversionService, useFactory: () => trimbleConversionService },
        { provide: TrimbleNotificationsService, useFactory: () => trimbleNotificationsService },
        { provide: StateService, useFactory: () => stateService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: IsometricScalesService, useFactory: () => isometricScaleServiceStub },
      ],
    });
  });

  describe('ngrxOnInitEffects', () => {
    it('should start notifications connection', () => {
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      drawingsEffects.ngrxOnInitEffects();
      expect(trimbleNotificationsService.startConnection).toHaveBeenCalled();
    });

    it('should dispatch DrawingCreated on drawingCreated$ notifications', () => {
      const drawingCreatedSubject = new Subject<{
        drawingId: string;
        estimateId: string;
        isFileConverted: boolean;
      }>();
      trimbleNotificationsService.drawingCreated$ = drawingCreatedSubject.asObservable();
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');

      const drawingsEffects = TestBed.inject(DrawingsEffects);
      drawingsEffects.ngrxOnInitEffects();

      expect(mockStore.dispatch).not.toHaveBeenCalled();

      drawingCreatedSubject.next({ drawingId: 'did1', estimateId: 'eid1', isFileConverted: false });
      expect(mockStore.dispatch).toHaveBeenCalledWith(new DrawingCreated('did1', 'eid1', false));

      drawingCreatedSubject.next({ drawingId: 'did2', estimateId: 'eid2', isFileConverted: true });
      expect(mockStore.dispatch).toHaveBeenCalledWith(new DrawingCreated('did2', 'eid2', true));
    });

    it('should dispatch ConvertDrawingError on conversionError$ notifications', () => {
      const conversionErrorSubject = new Subject<{ drawingId: string; estimateId: string }>();
      trimbleNotificationsService.conversionError$ = conversionErrorSubject.asObservable();
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');

      const drawingsEffects = TestBed.inject(DrawingsEffects);
      drawingsEffects.ngrxOnInitEffects();
      expect(mockStore.dispatch).not.toHaveBeenCalled();

      conversionErrorSubject.next({ drawingId: 'did1', estimateId: 'eid1' });
      expect(mockStore.dispatch).toHaveBeenCalledWith(new ConvertDrawingError('', 'did1', ''));

      conversionErrorSubject.next({ drawingId: 'did2', estimateId: 'eid2' });
      expect(mockStore.dispatch).toHaveBeenCalledWith(new ConvertDrawingError('', 'did2', ''));
    });
  });

  describe('loadDrawings$', () => {
    it('should return a drawings loaded action with a payload of drawings for the specified id', () => {
      actions$ = of(new LoadDrawings('estimate-id'));

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      drawingsService.getDrawingsForEstimate = () => <any>of([{ id: 'A' }, { id: 'B' }]);

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      stateService.isNoDrawingRequired$ = of(false);

      const emissions = [];
      subject.loadDrawings$.subscribe((v) => emissions.push(v));
      expect(emissions).toEqual([
        new DrawingsLoaded(
          <any>jasmine.arrayContaining([
            { id: 'A', isDigitalDrawing: false },
            { id: 'B', isDigitalDrawing: false },
          ])
        ),
      ]);
    });

    it('RefreshDrawings - should return a refresh drawings success action with a payload of drawings for the specified id', () => {
      actions$ = of(new RefreshDrawings('estimate-id'));

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      drawingsService.getDrawingsForEstimate = () => <any>of([{ id: 'A' }, { id: 'B' }]);

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      stateService.isNoDrawingRequired$ = of(true);

      const emissions = [];
      subject.loadDrawings$.subscribe((v) => emissions.push(v));
      expect(emissions).toEqual([
        new RefreshDrawingsSuccess(
          <any>jasmine.arrayContaining([
            { id: 'A', isDigitalDrawing: false },
            { id: 'B', isDigitalDrawing: false },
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
      stateService.isNoDrawingRequired$ = of(true);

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
      drawingsServiceStub.getDrawingsForEstimate = () => throwError('error loading drawings');

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => {});

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.loadDrawings$).toBeObservable(hot('-a-|', { a: new DrawingsLoadError('error loading drawings') }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('lowPriorityLoadDrawings', () => {
    it('should emit a "Refresh Drawings" action after a specified time period', fakeAsync(() => {
      const estimateId = 'estimate-id';

      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const drawingsEffects = TestBed.inject(DrawingsEffects);
      let emittedAction;

      drawingsEffects.lowPriorityLoadDrawings$.pipe(take(1)).subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(new LowPriorityRefreshDrawings(estimateId));

      tick(4000);

      expect(emittedAction).toEqual(new RefreshDrawings(estimateId));
    }));
  });

  describe('updateCustomerForDrawingsOfEstimate$', () => {
    it('should emit success if successfully updates customer for drawings of given estimate', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateCustomerForDrawingsOfEstimate').and.returnValue(
        cold('-a|', { a: { drawingsUpdatedCount: 1 } })
      );

      actions$ = hot('-a', { a: new UpdateCustomerForDrawingsOfEstimate('estimate-id') });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.updateCustomerForDrawingsOfEstimate$).toBeObservable(
        hot('--a', { a: new UpdateCustomerForDrawingsOfEstimateSuccess('estimate-id', 1) })
      );
    });

    it('should emit error if it fails to update customer for drawings of given estimate', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateCustomerForDrawingsOfEstimate').and.returnValue(cold('-#', {}, '😢'));

      actions$ = hot('-a', { a: new UpdateCustomerForDrawingsOfEstimate('estimate-id') });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.updateCustomerForDrawingsOfEstimate$).toBeObservable(
        hot('--a', { a: new UpdateCustomerForDrawingsOfEstimateError('😢', 'estimate-id') })
      );
    });
  });

  describe('saveAndSwapDrawingOverlay$', () => {
    it('should emit success if successfully saved the overlay and swapped the drawing ids', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').and.returnValue(cold('a|', {}));
      spyOn(drawingsServiceStub, 'saveDrawingOverlay').and.returnValue(cold('a|', {}));
      spyOn(drawingsServiceStub, 'swapDrawingOverlay').and.returnValue(cold('-a|', { a: [{ id: 'abc123' }] }));

      actions$ = hot('-a', { a: new SaveAndSwapDrawingOverlay(mockOverlay) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      subject.saveAndSwapDrawingOverlay$.subscribe(() => {
        expect(drawingsServiceStub.deleteAllAssociatedOverlaysForDrawing).not.toHaveBeenCalled();
        expect(drawingsServiceStub.saveDrawingOverlay).toHaveBeenCalledWith(mockOverlay);
        expect(drawingsServiceStub.swapDrawingOverlay).toHaveBeenCalledWith(mockOverlay);
      });

      expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
        hot('--a', { a: new SaveAndSwapDrawingOverlaySuccess(<any>[{ id: 'abc123' }]) })
      );
    });

    [
      { id: 'abc567', estimateId: 'estimate-id', initialDrawingId: 'DRAW_1', revisedDrawingId: 'DRAW_2' },
      { id: 'abc567', estimateId: 'estimate-id', initialDrawingId: 'DRAW_2', revisedDrawingId: 'DRAW_1' },
    ].forEach((overlay) => {
      it('should emit success if successfully deleted associated overlays, saved the overlay and swapped the drawing ids', () => {
        const drawingsServiceStub = TestBed.inject(DrawingsService);
        const drawingsFacade = TestBed.inject(DrawingsFacade);
        drawingsFacade.drawingOverlays$ = of(<any>[{ ...overlay }]);

        const mockOverlay: DrawingOverlay = <DrawingOverlay>{
          id: 'abc123',
          estimateId: 'estimate-id',
          revisedDrawingId: 'DRAW_2',
        };
        spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').and.returnValue(cold('a|', {}));
        spyOn(drawingsServiceStub, 'saveDrawingOverlay').and.returnValue(cold('a|', {}));
        spyOn(drawingsServiceStub, 'swapDrawingOverlay').and.returnValue(cold('-a|', { a: [{ id: 'abc123' }] }));

        actions$ = hot('-a', { a: new SaveAndSwapDrawingOverlay(mockOverlay) });

        const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

        subject.saveAndSwapDrawingOverlay$.subscribe(() => {
          expect(drawingsServiceStub.deleteAllAssociatedOverlaysForDrawing).toHaveBeenCalledWith('DRAW_2');
          expect(drawingsServiceStub.saveDrawingOverlay).toHaveBeenCalledWith(mockOverlay);
          expect(drawingsServiceStub.swapDrawingOverlay).toHaveBeenCalledWith(mockOverlay);
        });

        expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
          hot('--a', { a: new SaveAndSwapDrawingOverlaySuccess(<any>[{ id: 'abc123' }]) })
        );
      });
    });

    [
      { id: 'abc567', estimateId: 'estimate-id', initialDrawingId: 'DRAW_1', revisedDrawingId: 'DRAW_2' },
      { id: 'abc567', estimateId: 'estimate-id', initialDrawingId: 'DRAW_2', revisedDrawingId: 'DRAW_1' },
    ].forEach((overlay) => {
      it('should emit error if it fails to delete associated overlays for the drawing', () => {
        const drawingsServiceStub = TestBed.inject(DrawingsService);
        const drawingsFacade = TestBed.inject(DrawingsFacade);
        drawingsFacade.drawingOverlays$ = of(<any>[{ ...overlay }]);

        const mockOverlay: DrawingOverlay = <DrawingOverlay>{
          id: 'abc123',
          estimateId: 'estimate-id',
          initialDrawingId: 'DRAW_1',
          revisedDrawingId: 'DRAW_2',
        };
        spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').and.returnValue(cold('-#', {}, '😢'));
        spyOn(drawingsServiceStub, 'saveDrawingOverlay').and.returnValue(cold('a|', {}));
        spyOn(drawingsServiceStub, 'swapDrawingOverlay').and.returnValue(cold('-a|', { a: [{ id: 'abc123' }] }));

        actions$ = hot('-a', { a: new SaveAndSwapDrawingOverlay(mockOverlay) });

        const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

        subject.saveAndSwapDrawingOverlay$.subscribe(() => {
          expect(drawingsServiceStub.deleteAllAssociatedOverlaysForDrawing).toHaveBeenCalledWith('DRAW_2');
          expect(drawingsServiceStub.saveDrawingOverlay).not.toHaveBeenCalled();
          expect(drawingsServiceStub.swapDrawingOverlay).not.toHaveBeenCalled();
        });

        expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
          hot('--a', { a: new SaveAndSwapDrawingOverlayError('😢') })
        );
      });
    });

    it('should emit error if it fails to save the drawing overlay', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').and.returnValue(cold('a|', {}));
      spyOn(drawingsServiceStub, 'saveDrawingOverlay').and.returnValue(cold('-#', {}, '😢'));
      spyOn(drawingsServiceStub, 'swapDrawingOverlay').and.returnValue(cold('-a|', { a: [{ id: 'abc123' }] }));

      actions$ = hot('-a', { a: new SaveAndSwapDrawingOverlay(mockOverlay) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
        hot('--a', { a: new SaveAndSwapDrawingOverlayError('😢') })
      );
    });

    it('should emit error if it fails to swap the drawing ids', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').and.returnValue(cold('a|', {}));
      spyOn(drawingsServiceStub, 'saveDrawingOverlay').and.returnValue(cold('a|', {}));
      spyOn(drawingsServiceStub, 'swapDrawingOverlay').and.returnValue(cold('-#', {}, '😢'));

      actions$ = hot('-a', { a: new SaveAndSwapDrawingOverlay(mockOverlay) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
        hot('--a', { a: new SaveAndSwapDrawingOverlayError('😢') })
      );
    });
  });

  describe('saveDocumentToConvert$', () => {
    it('should dispatch BeginConversion on success', () => {
      spyOn(drawingsService, 'saveDocumentToConvert').and.callFake(() => {
        return of({} as UploadDocument);
      });
      actions$ = hot('-a-|', {
        a: new SaveDocumentToConvert('file-name', 'estimate-id', 'drawing-id', 'connect-file-id'),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.saveDocumentToConvert$).toBeObservable(
        hot('-a-|', {
          a: new BeginConversion('file-name', 'estimate-id', 'drawing-id'),
        })
      );
    });

    it('should dispatch SaveDocumentToConvertError on error', () => {
      spyOn(drawingsService, 'saveDocumentToConvert').and.returnValue(cold('#', {}, 'sad thing'));
      actions$ = hot('-a-|', {
        a: new SaveDocumentToConvert('file-name', 'estimate-id', 'drawing-id', 'connect-file-id'),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.saveDocumentToConvert$).toBeObservable(
        hot('-a-|', {
          a: new SaveDocumentToConvertError('sad thing', 'file-name', 'estimate-id', 'drawing-id'),
        })
      );
    });
  });

  describe('beginConversion$', () => {
    it('should dispatch BeginConversionSuccess on success', () => {
      spyOn(trimbleConversionService, 'begin').and.callFake(() => {
        return of({});
      });
      actions$ = hot('-a-|', { a: new BeginConversion('file-name', 'estimate-id', 'drawing-id') });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.beginConversion$).toBeObservable(
        hot('-a-|', {
          a: new BeginConversionSuccess('drawing-id'),
        })
      );
    });

    it('should dispatch BeginConversionError on error', () => {
      spyOn(trimbleConversionService, 'begin').and.returnValue(cold('#', {}, 'sad thing'));
      actions$ = hot('-a-|', { a: new BeginConversion('file-name', 'estimate-id', 'drawing-id') });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.beginConversion$).toBeObservable(
        hot('-a-|', {
          a: new BeginConversionError('sad thing', 'drawing-id'),
        })
      );
    });
  });

  describe('drawingCreated$', () => {
    it('should dispatch nothing if estimate is different and file is not converted', () => {
      spyOn(trimbleConversionService, 'begin').and.callFake(() => {
        return of({});
      });
      actions$ = hot('-a-|', { a: new DrawingCreated('drawing-id', 'not-estimate-id', false) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(hot('---|'));
    });

    it('should only dispatch LowPriorityRefreshDrawings if estimate is the same and file is not converted', () => {
      spyOn(trimbleConversionService, 'begin').and.callFake(() => {
        return of({});
      });
      actions$ = hot('-a-|', { a: new DrawingCreated('drawing-id', 'estimate-id', false) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(
        hot('-a-|', {
          a: new LowPriorityRefreshDrawings('estimate-id'),
        })
      );
    });

    it('should only dispatch ConvertDrawingSuccess if estimate is different and file is converted', () => {
      spyOn(trimbleConversionService, 'begin').and.callFake(() => {
        return of({});
      });
      actions$ = hot('-a-|', { a: new DrawingCreated('drawing-id', 'not-estimate-id', true) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(
        hot('-a-|', {
          a: new ConvertDrawingSuccess(null),
        })
      );
    });

    it('should dispatch both LowPriorityRefreshDrawings and ConvertDrawingSuccess if estimate is the same and file is converted', () => {
      spyOn(trimbleConversionService, 'begin').and.callFake(() => {
        return of({});
      });
      actions$ = hot('-a---|', { a: new DrawingCreated('drawing-id', 'estimate-id', true) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(
        hot('-(ab)|', {
          a: new LowPriorityRefreshDrawings('estimate-id'),
          b: new ConvertDrawingSuccess(null),
        })
      );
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
        () => {},
        () => {}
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
        () => {}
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
        () => {},
        () => {}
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
        () => {},
        () => {}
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
      actions$ = hot('a', { a: new EditDrawingScale('drawing-a', <Scale>{ id: '2' }, '1') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingFullScale').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingScale$).toBeObservable(hot('a', { a: new EditDrawingScaleSuccess() }));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', <Scale>{ id: '2' });
    });

    it('it should call the drawings service to update the full scale with the correct values with new scales feature', () => {
      const scaleInfo = {
        id: '2',
        screenLength: 50,
        drawingLength: 30,
        name: 'mock-scale',
      };

      actions$ = hot('a', {
        a: new EditDrawingScale('drawing-a', scaleInfo, '1'),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingFullScale').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingScale$).toBeObservable(hot('a', { a: new EditDrawingScaleSuccess() }));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', scaleInfo);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', () => {
      actions$ = hot('a', { a: new EditDrawingScale('drawing-a', <Scale>{ id: '2', name: 'new scale' }, '1') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingFullScale').and.returnValue(cold('#', {}));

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
      actions$ = hot('a', { a: new EditDrawingScale('drawing-a', <Scale>{ id: '2', name: 'new scale' }, '1') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingFullScale').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editDrawingScale$).toBeObservable(hot('a', { a: new EditDrawingScaleError('drawing-a', '1') }));
      expect(toastSpy).toHaveBeenCalledWith('en.drawings.editDrawingScalenew scale');
    });
  });

  describe('editMultipleDrawingsScale$', () => {
    it('should call the drawings service with drawing ids and scale and return success action', () => {
      actions$ = hot('a', { a: new EditMultipleDrawingsScale(['d1', 'd2'], <Scale>{ id: '2' }) });
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const editScaleSpy = spyOn(drawingsServiceStub, 'updateMultipleDrawingsFullScale').and.returnValue(
        cold('a|', {})
      );
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editMultipleDrawingsScale$).toBeObservable(
        hot('a', { a: new EditMultipleDrawingsScaleSuccess() })
      );
      expect(editScaleSpy).toHaveBeenCalledWith(['d1', 'd2'] as string[], { id: '2' } as Scale);
    });

    it('should call the drawings service with drawing ids and scale and return error action when the service fails', () => {
      actions$ = hot('a', { a: new EditMultipleDrawingsScale(['d1', 'd2'], <Scale>{ id: '2' }) });
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const editScaleSpy = spyOn(drawingsServiceStub, 'updateMultipleDrawingsFullScale').and.returnValue(
        throwError('')
      );
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editMultipleDrawingsScale$).toBeObservable(hot('a', { a: new EditMultipleDrawingsScaleError() }));
      expect(editScaleSpy).toHaveBeenCalledWith(['d1', 'd2'] as string[], { id: '2' } as Scale);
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
        () => {},
        () => {}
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
        () => {},
        () => {}
      );
      getTestScheduler().flush();

      expect(scalesService.getScalesForTenant).toHaveBeenCalledWith(false, 'drawing-id');
    });

    it('should add the iso scale into scales list if selectedEstimate.measurementSystem = UsScale', (done) => {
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
          expect(data.payload.length).toEqual(2);
          expect(data.payload[0]).toEqual(scalesList[0]);
          expect(data.payload[1]).toEqual(spyResult.IsometricScaleService.getIsoScale);

          expect(isometricScaleServiceStub.getIsoScale).toHaveBeenCalled();
          expect(isometricScaleServiceStub.getIsoMetricScale).not.toHaveBeenCalled();

          done();
        },
        () => {}
      );
    });

    it('should add the isoMetric scale into scales list if selectedEstimate.measurementSystem = Metric', (done) => {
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
        () => {}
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
    it('should call updateDrawingFullScale()', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const scaleStub: Scale = <Scale>{ id: 'abc123', drawingId: 'drawing-id' };
      const saveSpy = spyOn(drawingService, 'updateDrawingFullScale').and.returnValue(cold('a|', {}));
      actions$ = hot('a', { a: new SaveCalibratedDrawingScale(scaleStub) });
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.saveCalibratedDrawingScale$.subscribe();
      getTestScheduler().flush();

      expect(saveSpy).toHaveBeenCalledWith('drawing-id', scaleStub);
      expect(subject.saveCalibratedDrawingScale$).toBeObservable(hot('-'));
    });

    it('should handle errors by returning a SaveCalibratedDrawingScaleError action and notify the user', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const scaleStub: Scale = <Scale>{ id: 'abc123' };
      const expected = 'error saving drawing scales';
      drawingService.updateDrawingFullScale = () => throwError(expected);

      actions$ = hot('a', { a: new SaveCalibratedDrawingScale(scaleStub) });

      expect(subject.saveCalibratedDrawingScale$).toBeObservable(
        hot('a', { a: new SaveCalibratedDrawingScaleError(expected) })
      );
    });
  });

  describe('saveLegend$', () => {
    it('should dispatch SaveLegendSuccess on success', () => {
      spyOn(drawingsService, 'saveLegend').and.callFake(() => {
        return of({});
      });
      actions$ = hot('-a-|', { a: new SaveLegend('drawing-id', { active: true } as Legend) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.saveLegend$).toBeObservable(
        hot('-a-|', {
          a: new SaveLegendSuccess('drawing-id', { active: true } as Legend),
        })
      );
    });

    it('should dispatch SaveDocumentToConvertError on error', () => {
      spyOn(drawingsService, 'saveLegend').and.returnValue(cold('#', {}, '😢'));
      actions$ = hot('-a-|', { a: new SaveLegend('drawing-id', { active: true } as Legend) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.saveLegend$).toBeObservable(
        hot('-a-|', {
          a: new SaveLegendError('😢', 'drawing-id', { active: true } as Legend),
        })
      );
    });
  });

  describe('requestUploadDrawingBatch$', () => {
    it('should emit the UploadDrawing action with the payload of the upload request response', () => {
      const uploadRequest = {
        convertTo: 'png',
        files: [new File([], 'dummy-filename')],
        estimateId: 'dummy-estimateId',
      };

      actions$ = hot('-a', { a: new RequestUploadDrawingBatch(uploadRequest) });

      const response = {
        conversionId: 'dummy-conversionId',
        metadata: null,
        sharedUploadUrl: 'dummy-sharedUploadUrl',
        uploaded: true,
        converted: false,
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
        convertTo: 'png',
        files: [new File([], 'dummy-filename')],
        estimateId: 'dummy-estimateId',
      };

      actions$ = hot('-a', { a: new RequestUploadDrawingBatch(uploadRequest) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'requestUploadDrawings').and.returnValue(cold('#|', 'error'));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastServiceStub, 'error').and.callThrough();

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.requestUploadDrawingBatch$.subscribe(
        () => {},
        () => {}
      );

      getTestScheduler().flush();

      expect(toastServiceSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('uploadDrawing$', () => {
    it('should emit the UploadDrawingSuccess action with the payload of the upload drawings response', () => {
      const response = {
        conversionId: 'dummy-conversionId',
        metadata: null,
        sharedUploadUrl: 'dummy-sharedUploadUrl',
        uploaded: true,
        converted: false,
      };
      const files = [new File([], 'dummy-filename')];

      actions$ = hot('-a', { a: new UploadDrawing([response], files) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);

      spyOn(drawingsServiceStub, 'uploadDrawings').and.returnValue(of([]));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.uploadDrawing$).toBeObservable(hot('-a', { a: new UploadDrawingSuccess([]) }));
    });

    it('should provide a message to the user when an error occurs', () => {
      const response = {
        conversionId: 'dummy-conversionId',
        metadata: null,
        sharedUploadUrl: 'dummy-sharedUploadUrl',
        uploaded: true,
        converted: false,
      };
      const files = [new File([], 'dummy-filename')];

      actions$ = hot('-a', { a: new UploadDrawing([response], files) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'uploadDrawings').and.returnValue(cold('#|', 'error'));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastServiceStub, 'error').and.callThrough();

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.uploadDrawing$.subscribe(
        () => {},
        () => {}
      );

      getTestScheduler().flush();

      expect(toastServiceSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('queryUploadedDrawings$', () => {
    it('should emit the QueryUploadedDrawingsSuccess action with the payload of the query uploaded drawings response', () => {
      const conversionId = 'dummy-conversionId';
      const estimateId = 'dummy-estimateId';

      actions$ = hot('-a', { a: new QueryUploadedDrawings(conversionId, estimateId) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const page: Page = {
        conversionId: conversionId,
        converted: true,
        drawingId: '',
        estimateId: estimateId,
        expectedPages: 2,
        id: '',
        uploaded: new Date(),
        modified: new Date(),
        pageNumber: 1,
        storageName: '',
        userId: '',
        fileName: '',
      };

      spyOn(drawingsServiceStub, 'queryUploadedDrawing').and.returnValue(of([page]));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.queryUploadedDrawings$).toBeObservable(hot('-a', { a: new QueryUploadedDrawingsSuccess([page]) }));
    });

    it('should provide a message to the user when an error occurs', () => {
      const conversionId = 'dummy-conversionId';
      const estimateId = 'dummy-estimateId';

      actions$ = hot('-a', { a: new QueryUploadedDrawings(conversionId, estimateId) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'queryUploadedDrawing').and.returnValue(cold('#|', 'error'));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastServiceStub, 'error').and.callThrough();

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.queryUploadedDrawings$.subscribe(
        () => {},
        () => {}
      );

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

      expect(subject.editDrawingStatus$).toBeObservable(hot('a', { a: new EditDrawingStatusError('drawingId', 2) }));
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
        () => {},
        () => {}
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

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);

      const serviceSpy = spyOn(drawingsService, 'getDrawingsWithAnnotations').and.returnValue(
        of(mockDrawingIdsHasAnnotations)
      );

      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(effects.getDrawingsWithAnnotations$).toBeObservable(
        hot('a', { a: new GetDrawingsWithAnnotationsSuccess(mockDrawingIdsHasAnnotations) })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call getDrawingsWithAnnotations() method and dispatch getDrawingsWithAnnotationsError when the service errors', () => {
      actions$ = hot('a', { a: new GetDrawingsWithAnnotations('estimateId') });
      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);

      const serviceSpy = spyOn(drawingsService, 'getDrawingsWithAnnotations').and.returnValue(
        throwError('Load drawing Ids error')
      );
      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(effects.getDrawingsWithAnnotations$).toBeObservable(
        hot('a', { a: new GetDrawingsWithAnnotationsError() })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('swapDrawings$', () => {
    it('should call swapDrawings and dispatch SwapDrawingsSuccess() and LoadDrawings() actions when service result is valid', () => {
      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      const swapDrawingsResult = [{ id: 'orig_123456' }, { id: 'rev_123456' }];
      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const serviceSpy = spyOn(drawingsService, 'swapDrawings').and.returnValue(of(swapDrawingsResult));

      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const mockLoadDrawingAction = new LoadDrawings('estimate-id');

      actions$ = hot('a', {
        a: new SwapDrawings('orig_id', 'rev_id', 'orig name_old', { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 }),
      });

      expect(effects.swapDrawings$).toBeObservable(hot('a', { a: new SwapDrawingsSuccess() }));
      expect(serviceSpy).toHaveBeenCalledWith('orig_id', 'rev_id', 'orig name_old', {
        a: 1,
        b: 2,
        c: 3,
        d: 4,
        tx: 5,
        ty: 6,
      });
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(mockStore.dispatch).toHaveBeenCalledWith(mockLoadDrawingAction);
    });

    it('should call swapDrawings() method and dispatch swapDrawingsError when the service errors', () => {
      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const serviceSpy = spyOn(drawingsService, 'swapDrawings').and.returnValue(throwError('swap drawing error'));
      actions$ = hot('a', {
        a: new SwapDrawings('orig_id', 'rev_id', 'orig name_old', { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 }),
      });

      expect(effects.swapDrawings$).toBeObservable(hot('a', { a: new SwapDrawingsError() }));

      expect(serviceSpy).toHaveBeenCalledWith('orig_id', 'rev_id', 'orig name_old', {
        a: 1,
        b: 2,
        c: 3,
        d: 4,
        tx: 5,
        ty: 6,
      });
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('restoreDrawing$', () => {
    it('should dispatch RestoreDrawingSuccess on success', () => {
      spyOn(drawingsService, 'restoreDrawing').and.callFake(() => {
        return of(true);
      });
      actions$ = hot('-a-|', { a: new RestoreDrawing('drawing-id') });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.restoreDrawing$).toBeObservable(
        hot('-a-|', {
          a: new RestoreDrawingSuccess('drawing-id'),
        })
      );
    });

    it('should dispatch RestoreDrawingError on error', () => {
      spyOn(drawingsService, 'restoreDrawing').and.returnValue(cold('#', {}, '😢'));
      actions$ = hot('-a-|', { a: new RestoreDrawing('drawing-id') });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.restoreDrawing$).toBeObservable(
        hot('-a-|', {
          a: new RestoreDrawingError('😢', 'drawing-id'),
        })
      );
    });
  });

  describe('restoreDrawingSuccess$', () => {
    it('should dispatch RefreshDrawings', () => {
      actions$ = hot('-a-|', { a: new RestoreDrawingSuccess('drawing-id') });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.restoreDrawingSuccess$).toBeObservable(
        hot('-a-|', {
          a: new RefreshDrawings('estimate-id'),
        })
      );
    });
  });

  describe('nextDrawing$', () => {
    it('should return the next available drawing from the drawing list ', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-1');
      actions$ = hot('a', { a: new NextDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.nextDrawing$).toBeObservable(
        hot('a', {
          a: new NextDrawingSuccess('drawing-2'),
        })
      );
    });

    it('should return the first drawing from the drawing list if it reaches the last drawing ', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-3');
      actions$ = hot('a', { a: new NextDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.nextDrawing$).toBeObservable(
        hot('a', {
          a: new NextDrawingSuccess('drawing-1'),
        })
      );
    });

    it('should not emit if no drawings', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.currentDrawings$ = of([]);
      drawingFacade.selectedId$ = of('drawing-1');
      actions$ = hot('a', { a: new NextDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.nextDrawing$).toBeObservable(hot('-', {}));
    });
  });

  describe('previousDrawing$', () => {
    it('should return the previous drawing from the drawing list', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-3');
      actions$ = hot('a', { a: new PreviousDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.previousDrawing$).toBeObservable(
        hot('a', {
          a: new PreviousDrawingSuccess('drawing-2'),
        })
      );
    });

    it('should return the last drawing from the drawing list if it reaches the first drawing', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-1');
      actions$ = hot('a', { a: new PreviousDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.previousDrawing$).toBeObservable(
        hot('a', {
          a: new PreviousDrawingSuccess('drawing-3'),
        })
      );
    });

    it('should not emit if no drawings', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.currentDrawings$ = of([]);
      drawingFacade.selectedId$ = of('drawing-1');
      actions$ = hot('a', { a: new PreviousDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.previousDrawing$).toBeObservable(hot('-', {}));
    });

    it('should return the first drawing from the list if selected drawing is not from the drawings list', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-not-from-list');
      actions$ = hot('a', { a: new PreviousDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.previousDrawing$).toBeObservable(
        hot('a', {
          a: new PreviousDrawingSuccess('drawing-1'),
        })
      );
    });
  });

  describe('saveDrawingOverlay$', () => {
    it('should call saveDrawingOverlay()', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const saveSpy = spyOn(drawingService, 'saveDrawingOverlay').and.returnValue(cold('a|', {}));
      actions$ = hot('a', { a: new SaveDrawingOverlay(mockOverlay) });
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.saveDrawingOverlay$.subscribe();
      getTestScheduler().flush();

      expect(saveSpy).toHaveBeenCalledWith(mockOverlay);
      expect(subject.saveDrawingOverlay$).toBeObservable(hot('-'));
    });

    it('should handle errors by returning a SaveDrawingOverlayError action and notify the user', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const expected = 'error saving drawing scales';
      drawingService.saveDrawingOverlay = () => throwError(expected);

      actions$ = hot('a', { a: new SaveDrawingOverlay(mockOverlay) });

      expect(subject.saveDrawingOverlay$).toBeObservable(hot('a', { a: new SaveDrawingOverlayError(expected) }));
    });
  });

  describe('replaceDrawingOverlay$', () => {
    it('should call replaceDrawingOverlay()', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const saveSpy = spyOn(drawingService, 'replaceDrawingOverlay').and.returnValue(cold('a|', {}));
      actions$ = hot('a', { a: new ReplaceDrawingOverlay(mockOverlay) });
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.replaceDrawingOverlay$.subscribe();
      getTestScheduler().flush();

      expect(saveSpy).toHaveBeenCalledWith(mockOverlay);
      expect(subject.replaceDrawingOverlay$).toBeObservable(hot('-'));
    });

    it('should handle errors by returning a ReplaceDrawingOverlayError action and notify the user', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const expected = 'error saving drawing scales';
      drawingService.replaceDrawingOverlay = () => throwError(expected);

      actions$ = hot('a', { a: new ReplaceDrawingOverlay(mockOverlay) });

      expect(subject.replaceDrawingOverlay$).toBeObservable(hot('a', { a: new ReplaceDrawingOverlayError(expected) }));
    });
  });

  describe('updateDrawingOverlay$', () => {
    it('should call updateDrawingOverlay()', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const saveSpy = spyOn(drawingService, 'updateDrawingOverlay').and.returnValue(cold('a|', {}));
      actions$ = hot('a', { a: new UpdateDrawingOverlay(mockOverlay) });
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.updateDrawingOverlay$.subscribe();
      getTestScheduler().flush();

      expect(saveSpy).toHaveBeenCalledWith(mockOverlay);
      expect(subject.updateDrawingOverlay$).toBeObservable(hot('-'));
    });

    it('should handle errors by returning a UpdateDrawingOverlayError action and notify the user', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const expected = 'error saving drawing scales';
      drawingService.updateDrawingOverlay = () => throwError(expected);

      actions$ = hot('a', { a: new UpdateDrawingOverlay(mockOverlay) });

      expect(subject.updateDrawingOverlay$).toBeObservable(hot('a', { a: new UpdateDrawingOverlayError(expected) }));
    });
  });

  describe('getDrawingOverlays$', () => {
    it('should call getDrawingOverlays() with estimateId from action', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const saveSpy = spyOn(drawingService, 'getDrawingOverlays').and.returnValue(cold('a|', []));
      actions$ = hot('a', { a: new GetDrawingOverlays('test-id') });
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.getDrawingOverlays$.subscribe();
      getTestScheduler().flush();

      expect(saveSpy).toHaveBeenCalledWith('test-id');
      expect(subject.getDrawingOverlays$).toBeObservable(hot('-'));
    });

    it('should handle errors by returning a GetDrawingOverlaysError action', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const expected = 'error gettting drawing overlays';
      drawingService.getDrawingOverlays = () => throwError(expected);

      actions$ = hot('a', { a: new GetDrawingOverlays('test-id') });

      expect(subject.getDrawingOverlays$).toBeObservable(hot('a', { a: new GetDrawingOverlaysError(expected) }));
    });
  });

  describe('deleteDrawingOverlay$', () => {
    it('should call the service to delete the drawing overlay and emit a DeleteDrawingOverlaySuccess action on success and show a success toast', () => {
      actions$ = hot('a', { a: new DeleteDrawingOverlay('drawing-overlay-id') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawingOverlay').and.returnValue(cold('a|', {}));
      const toastServiceStub = TestBed.inject(ToastService);
      spyOn(toastServiceStub, 'success').and.callThrough();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.deleteDrawingOverlay$).toBeObservable(
        hot('a', { a: new DeleteDrawingOverlaySuccess('drawing-overlay-id') })
      );

      expect(toastServiceStub.success).toHaveBeenCalledWith('en.drawings.deleteDrawingOverlaySuccess');
      expect(drawingsServiceStub.deleteDrawingOverlay).toHaveBeenCalledWith('drawing-overlay-id');
    });

    it('should emit a DeleteDrawingOverlayError action on failure and show an error toast', () => {
      actions$ = hot('a', { a: new DeleteDrawingOverlay('drawing-overlay-id') });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawingOverlay').and.returnValue(throwError('error'));
      const toastServiceStub = TestBed.inject(ToastService);
      spyOn(toastServiceStub, 'error').and.callThrough();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.deleteDrawingOverlay$).toBeObservable(hot('a', { a: new DeleteDrawingOverlayError('error') }));

      expect(toastServiceStub.error).toHaveBeenCalledWith('en.drawings.deleteDrawingOverlayError');
      expect(drawingsServiceStub.deleteDrawingOverlay).toHaveBeenCalledWith('drawing-overlay-id');
    });
  });

  describe('changeSelectedFolderWhenSelectedDrawingIsChanged$', () => {
    it('should not emit an action when current drawings selection is all folders', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<Drawing>{ id: 'drawing1', connectFileId: 'file-id-1' });
      drawingsFacade.currentDrawingsSelection$ = of({ type: DrawingsSelectionOptions.all });
      drawingsFacade.drawingsFilesAndFolders$ = of([
        {
          id: 'folder-id-1',
          name: 'Folder1',
          parentId: 'rootId',
          type: FOLDER_TYPE,
          selected: false,
          icon: undefined,
          expanded: false,
        },
        {
          id: 'file-id-1',
          name: 'File1',
          parentId: 'folder-id-1',
          type: FILE_TYPE,
          selected: false,
          icon: undefined,
          expanded: false,
        },
      ]);

      actions$ = hot('-a', { a: new SelectDrawing('drawing1') });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.changeSelectedFolderWhenSelectedDrawingIsChanged$).toBeObservable(hot('-a', { a: undefined }));
    });

    it('should emit set unmanaged folder when newly selected drawing does not have connect file id', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<Drawing>{ id: 'drawing1', connectFileId: undefined });
      drawingsFacade.currentDrawingsSelection$ = of({
        type: DrawingsSelectionOptions.folder,
        name: 'Folder 1',
        id: 'folder-id-1',
      });
      drawingsFacade.drawingsFilesAndFolders$ = of([
        {
          id: 'folder-id-1',
          name: 'Folder1',
          parentId: 'rootId',
          type: FOLDER_TYPE,
          selected: false,
          icon: undefined,
          expanded: false,
        },
        {
          id: 'file-id-1',
          name: 'File1',
          parentId: 'folder-id-1',
          type: FILE_TYPE,
          selected: false,
          icon: undefined,
          expanded: false,
        },
      ]);

      actions$ = hot('-a', { a: new SelectDrawing('drawing1') });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.changeSelectedFolderWhenSelectedDrawingIsChanged$).toBeObservable(
        hot('-a', { a: new SetCurrentDrawingsSelection({ type: DrawingsSelectionOptions.unmanaged }) })
      );
    });

    it('should emit set current folder when newly selected drawing is managed', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<Drawing>{ id: 'drawing1', connectFileId: 'file-id-1' });
      drawingsFacade.currentDrawingsSelection$ = of({
        type: DrawingsSelectionOptions.folder,
        name: 'Folder 2',
        id: 'folder-id-2',
      });
      drawingsFacade.drawingsFilesAndFolders$ = of([
        {
          id: 'folder-id-1',
          name: 'Folder1',
          parentId: 'rootId',
          type: FOLDER_TYPE,
          selected: false,
          icon: undefined,
          expanded: false,
        },
        {
          id: 'file-id-1',
          name: 'File1',
          parentId: 'folder-id-1',
          type: FILE_TYPE,
          selected: false,
          icon: undefined,
          expanded: false,
        },
        {
          id: 'folder-id-2',
          name: 'Folder2',
          parentId: 'rootId',
          type: FOLDER_TYPE,
          selected: false,
          icon: undefined,
          expanded: false,
        },
        {
          id: 'file-id-2',
          name: 'File2',
          parentId: 'folder-id-2',
          type: FILE_TYPE,
          selected: false,
          icon: undefined,
          expanded: false,
        },
      ]);

      actions$ = hot('-a', { a: new SelectDrawing('drawing1') });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.changeSelectedFolderWhenSelectedDrawingIsChanged$).toBeObservable(
        hot('-a', {
          a: new SetCurrentDrawingsSelection({
            type: DrawingsSelectionOptions.folder,
            name: 'Folder1',
            id: 'folder-id-1',
          }),
        })
      );
    });

    it('should emit set unmanaged folder when newly selected drawing is in root folder, therefore considered unmanaged', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<Drawing>{ id: 'drawing1', connectFileId: 'file-id-1' });
      drawingsFacade.currentDrawingsSelection$ = of({
        type: DrawingsSelectionOptions.folder,
        name: 'Folder 2',
        id: 'folder-id-2',
      });
      drawingsFacade.drawingsFilesAndFolders$ = of([
        {
          id: 'file-id-1',
          name: 'File1',
          parentId: undefined,
          type: FILE_TYPE,
          selected: false,
          icon: undefined,
          expanded: false,
        },
        {
          id: 'folder-id-2',
          name: 'Folder2',
          parentId: 'rootId',
          type: FOLDER_TYPE,
          selected: false,
          icon: undefined,
          expanded: false,
        },
        {
          id: 'file-id-2',
          name: 'File2',
          parentId: 'folder-id-2',
          type: FILE_TYPE,
          selected: false,
          icon: undefined,
          expanded: false,
        },
      ]);

      actions$ = hot('-a', { a: new SelectDrawing('drawing1') });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.changeSelectedFolderWhenSelectedDrawingIsChanged$).toBeObservable(
        hot('-a', { a: new SetCurrentDrawingsSelection({ type: DrawingsSelectionOptions.unmanaged }) })
      );
    });
  });
});
