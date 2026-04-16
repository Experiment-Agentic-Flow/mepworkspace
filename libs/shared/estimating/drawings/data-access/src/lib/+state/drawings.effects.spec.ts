import { HttpClientTestingModule } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsConfigService, DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import {
  DocumentToConvert,
  Drawing,
  DrawingOverlay,
  DrawingPatch,
  DrawingsSelectionOptions,
  FILE_TYPE,
  FOLDER_TYPE,
  Legend,
  RunScaleDetectionOption,
  TransformMatrix,
} from '@hcworkspace/shared/estimating/drawings/model';
import { SHARED_ESTIMATING_DRAWINGS_CONFIG } from '@hcworkspace/shared/estimating/drawings/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store, StoreModule } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, NEVER, Observable, of, ReplaySubject, Subject, throwError } from 'rxjs';
import { take } from 'rxjs/operators';
import { DrawingsService } from '../services/drawings.service';
import { IsometricScalesService } from '../services/isometric-scales.service';
import { NotificationsDotnetCoreService } from '../services/notifications-dotnet-core.service';
import { TrimbleConversionPageReviewer } from '../services/trimble-conversion.page-reviewer';
import { TrimbleConversionService } from '../services/trimble-conversion.service';
import {
  beginConversion,
  beginConversionError,
  beginConversionSuccess,
  convertDrawingError,
  convertDrawingSuccess,
  deleteDrawing,
  deleteDrawingOverlay,
  deleteDrawings,
  deleteDrawingsError,
  deleteDrawingsSuccess,
  deleteDrawingSuccess,
  drawingCreated,
  drawingsLoaded,
  editDrawingMatrix,
  editDrawingNameAndNumber,
  editDrawingNameAndNumberError,
  editDrawingNameAndNumberSuccess,
  editDrawingRotation,
  editDrawingScale,
  editDrawingStatus,
  editDrawingStatusError,
  editDrawingVersionText,
  editDrawingVersionTextError,
  editMultipleDrawingsScale,
  getDrawingOverlays,
  getDrawingOverlaysError,
  getDrawingsWithAnnotations,
  loadDrawings,
  lowPriorityRefreshDrawings,
  nextDrawing,
  nextDrawingSuccess,
  patchDrawing,
  patchDrawingError,
  patchDrawingSuccess,
  previousDrawing,
  previousDrawingSuccess,
  realignDrawingOverlay,
  realignDrawingOverlayError,
  refreshDrawings,
  refreshDrawingsSuccess,
  replaceDrawingOverlay,
  replaceDrawingOverlayError,
  restoreDrawing,
  restoreDrawingError,
  restoreDrawingSuccess,
  saveAndSwapDrawingOverlay,
  saveAndSwapDrawingOverlayError,
  saveAndSwapDrawingOverlaySuccess,
  saveCalibratedDrawingScale,
  saveCalibratedDrawingScaleError,
  saveDocumentToConvert,
  saveDocumentToConvertError,
  saveDrawingOverlay,
  saveDrawingOverlayError,
  saveLegend,
  saveLegendError,
  saveLegendSuccess,
  scaleChange,
  selectDrawing,
  setCurrentDrawingsSelection,
  setScaleDetectionVerified,
  updateCustomerForDrawingsOfEstimate,
  updateCustomerForDrawingsOfEstimateError,
  updateCustomerForDrawingsOfEstimateSuccess,
  updateDrawingOverlay,
  updateDrawingOverlayError,
} from './drawings.actions';
import { DrawingsEffects } from './drawings.effects';
import { DrawingsFacade } from './drawings.facade';

describe('DrawingsEffects', () => {
  let actions$: Observable<any>;

  let drawingsService: DrawingsService;
  let trimbleConversionService: TrimbleConversionService;
  let trimbleConversionPageReviewer: TrimbleConversionPageReviewer;
  let notificationsDotnetCoreService: NotificationsDotnetCoreService;
  let estimatesApi: EstimatesApi;
  let isometricScaleService: IsometricScalesService;
  let spyResult: any;
  let drawingsFacade: DrawingsFacade;
  let config: any;
  let drawingsConfigService: DrawingsConfigService;
  let annotationsApi: AnnotationsApi;
  let mepToastService: MepToastService;

  beforeEach(() => {
    drawingsFacade = MockService(DrawingsFacade, {
      currentActiveDrawings$: of([
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 2 },
        { id: 'drawing-3', order: 3 },
      ] as Drawing[]),
      allActiveDrawings$: of([
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 2 },
        { id: 'drawing-3', order: 3 },
      ] as Drawing[]),
      allActiveDrawings: signal([]),
      selectedId$: EMPTY,
      drawingOverlays$: of([]),
      editDrawingScale: jest.fn(),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId$: of('estimate-id'),
    });

    config = {
      isNoDrawingRequired$: of(true),
    };

    drawingsService = MockService(DrawingsService);

    mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);

    trimbleConversionService = MockService(TrimbleConversionService);
    spyOnAllFunctions(trimbleConversionService);

    trimbleConversionPageReviewer = MockService(TrimbleConversionPageReviewer);
    spyOnAllFunctions(trimbleConversionPageReviewer);

    notificationsDotnetCoreService = MockService(NotificationsDotnetCoreService, {
      drawingCreated$: NEVER,
      conversionError$: NEVER,
      drawingDetectedScaleSet$: NEVER,
      drawingClassificationSet$: NEVER,
      conversionNewPageToReview$: NEVER,
    });
    spyOnAllFunctions(notificationsDotnetCoreService);

    isometricScaleService = <any>{
      getIsoScale() {},
      getIsoMetricScale() {},
    };

    drawingsConfigService = MockService(DrawingsConfigService, {
      delegateScaleChangeHandling: false,
    });

    annotationsApi = MockService(AnnotationsApi, {
      updateAnnotationsScale: jest.fn(),
    });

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

    jest
      .spyOn(isometricScaleService, 'getIsoScale')
      .mockImplementation(() => spyResult.IsometricScaleService.getIsoScale);
    jest
      .spyOn(isometricScaleService, 'getIsoMetricScale')
      .mockImplementation(() => spyResult.IsometricScaleService.getIsoMetricScale);

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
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
        DrawingsEffects,
        { provide: DrawingsService, useValue: drawingsService },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: MepToastService, useValue: mepToastService },
        { provide: TrimbleConversionService, useValue: trimbleConversionService },
        { provide: TrimbleConversionPageReviewer, useValue: trimbleConversionPageReviewer },
        { provide: NotificationsDotnetCoreService, useValue: notificationsDotnetCoreService },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: SHARED_ESTIMATING_DRAWINGS_CONFIG, useValue: config },
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: IsometricScalesService, useValue: isometricScaleService },
        { provide: DrawingsConfigService, useValue: drawingsConfigService },
        { provide: AnnotationsApi, useValue: annotationsApi },
      ],
    });
  });

  type DeleteDrawingOverlayError = {
    error: any;
  } & Action<'[Drawings] Delete Drawing Overlay Error'>;

  type DeleteDrawingOverlaySuccess = {
    drawingOverlayId: string;
  } & Action<'[Drawings] Delete Drawing Overlay Success'>;

  type GetDrawingsWithAnnotationsSuccess = {
    drawingIds: string[];
  } & Action<'[Drawings] Get Drawings With Annotations Success'>;

  type EditDrawingOrderError = {
    id: string;
    oldValue: number;
  } & Action<'[Drawings] Edit Drawing Order Error'>;

  type EditDrawingScaleError = {
    drawingId: string;
    oldScaleId: string;
  } & Action<'[Drawings] Edit Drawing Scale Error'>;

  type EditDrawingMatrixSuccess = {
    drawingId: string;
    matrix: TransformMatrix;
  } & Action<'[Drawings] Edit Drawing Matrix Success'>;

  type EditDrawingRotationError = {
    drawingId: string;
    oldRotation: any;
  } & Action<'[Drawings] Revert Drawing Scale Rotation'>;

  type EditDrawingMatrixError = {
    error: any;
  } & Action<'[Drawings] Edit Drawing Matrix Error'>;

  type DrawingsLoadError = {
    error: any;
  } & Action<'[Drawings] Drawings Load Error'>;

  describe('ngrxOnInitEffects', () => {
    it('should start notifications connection', () => {
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      drawingsEffects.ngrxOnInitEffects();
      expect(notificationsDotnetCoreService.startConnection).toHaveBeenCalled();
    });

    describe('drawingCreated$', () => {
      it('should dispatch drawingCreated', () => {
        const drawingCreatedSubject = new Subject<{
          documentId: string;
          drawingId: string;
          estimateId: string;
          isFileConverted: boolean;
        }>();
        notificationsDotnetCoreService.drawingCreated$ = drawingCreatedSubject.asObservable();
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jest.fn().mockName('dispatch');

        const drawingsEffects = TestBed.inject(DrawingsEffects);
        drawingsEffects.ngrxOnInitEffects();

        expect(mockStore.dispatch).not.toHaveBeenCalled();

        drawingCreatedSubject.next({
          documentId: 'docId1',
          drawingId: 'did1',
          estimateId: 'eid1',
          isFileConverted: false,
        });
        expect(mockStore.dispatch).toHaveBeenCalledWith(
          drawingCreated({ documentId: 'docId1', drawingId: 'did1', estimateId: 'eid1', isFileConverted: false })
        );

        drawingCreatedSubject.next({
          documentId: 'docId2',
          drawingId: 'did2',
          estimateId: 'eid2',
          isFileConverted: true,
        });
        expect(mockStore.dispatch).toHaveBeenCalledWith(
          drawingCreated({ documentId: 'docId2', drawingId: 'did2', estimateId: 'eid2', isFileConverted: true })
        );
      });
    });

    describe('conversionError$', () => {
      it('should dispatch convertDrawingError', () => {
        const conversionErrorSubject = new Subject<{ drawingId: string; estimateId: string }>();
        notificationsDotnetCoreService.conversionError$ = conversionErrorSubject.asObservable();
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jest.fn().mockName('dispatch');

        const drawingsEffects = TestBed.inject(DrawingsEffects);
        drawingsEffects.ngrxOnInitEffects();
        expect(mockStore.dispatch).not.toHaveBeenCalled();

        conversionErrorSubject.next({ drawingId: 'did1', estimateId: 'eid1' });
        expect(mockStore.dispatch).toHaveBeenCalledWith(
          convertDrawingError({ error: '', convertId: 'did1', filename: '' })
        );

        conversionErrorSubject.next({ drawingId: 'did2', estimateId: 'eid2' });
        expect(mockStore.dispatch).toHaveBeenCalledWith(
          convertDrawingError({ error: '', convertId: 'did2', filename: '' })
        );
      });
    });

    describe('drawingDetectedScaleSet$', () => {
      it('should dispatch lowPriorityRefreshDrawings if selectedEstimateId is in args of event', () => {
        const drawingDetectedScaleSetSubject = new Subject<{ drawingId: string; estimateId: string }>();
        notificationsDotnetCoreService.drawingDetectedScaleSet$ = drawingDetectedScaleSetSubject.asObservable();
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jest.fn().mockName('dispatch');

        estimatesApi.selectedEstimateId$ = of('eid1');

        const drawingsEffects = TestBed.inject(DrawingsEffects);
        drawingsEffects.ngrxOnInitEffects();
        expect(mockStore.dispatch).not.toHaveBeenCalled();

        drawingDetectedScaleSetSubject.next({ drawingId: 'did1', estimateId: 'eid1' });
        expect(mockStore.dispatch).toHaveBeenCalledWith(lowPriorityRefreshDrawings({ estimateId: 'eid1' }));
      });

      it('should do nothing if selectedEstimateId is not in args of event', () => {
        const drawingDetectedScaleSetSubject = new Subject<{ drawingId: string; estimateId: string }>();
        notificationsDotnetCoreService.drawingDetectedScaleSet$ = drawingDetectedScaleSetSubject.asObservable();
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jest.fn().mockName('dispatch');

        estimatesApi.selectedEstimateId$ = of('currentEstimateId');

        const drawingsEffects = TestBed.inject(DrawingsEffects);
        drawingsEffects.ngrxOnInitEffects();
        expect(mockStore.dispatch).not.toHaveBeenCalled();

        drawingDetectedScaleSetSubject.next({ drawingId: 'did1', estimateId: 'another-estimateId' });
        expect(mockStore.dispatch).not.toHaveBeenCalled();
      });
    });

    describe('drawingClassificationSet$', () => {
      it('should dispatch lowPriorityRefreshDrawings if selectedEstimateId matches event estimateId', () => {
        const drawingClassificationSetSubject = new Subject<{ drawingId: string; estimateId: string }>();
        notificationsDotnetCoreService.drawingClassificationSet$ = drawingClassificationSetSubject.asObservable();
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jest.fn().mockName('dispatch');

        estimatesApi.selectedEstimateId$ = of('eid1');

        const drawingsEffects = TestBed.inject(DrawingsEffects);
        drawingsEffects.ngrxOnInitEffects();
        expect(mockStore.dispatch).not.toHaveBeenCalled();

        drawingClassificationSetSubject.next({ drawingId: 'did1', estimateId: 'eid1' });
        expect(mockStore.dispatch).toHaveBeenCalledWith(lowPriorityRefreshDrawings({ estimateId: 'eid1' }));
      });

      it('should do nothing if selectedEstimateId does not match event estimateId', () => {
        const drawingClassificationSetSubject = new Subject<{ drawingId: string; estimateId: string }>();
        notificationsDotnetCoreService.drawingClassificationSet$ = drawingClassificationSetSubject.asObservable();
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jest.fn().mockName('dispatch');

        estimatesApi.selectedEstimateId$ = of('currentEstimateId');

        const drawingsEffects = TestBed.inject(DrawingsEffects);
        drawingsEffects.ngrxOnInitEffects();
        expect(mockStore.dispatch).not.toHaveBeenCalled();

        drawingClassificationSetSubject.next({ drawingId: 'did1', estimateId: 'another-estimateId' });
        expect(mockStore.dispatch).not.toHaveBeenCalled();
      });
    });

    describe('conversionNewPageToReview$', () => {
      it('should handle pages to review on initialization and on dispatch', () => {
        const conversionNewPageToReview$ = new Subject<void>();
        notificationsDotnetCoreService.conversionNewPageToReview$ = conversionNewPageToReview$;

        TestBed.inject(DrawingsEffects).ngrxOnInitEffects();
        expect(trimbleConversionPageReviewer.handlePagesToReview).toHaveBeenCalledTimes(1);

        conversionNewPageToReview$.next();
        expect(trimbleConversionPageReviewer.handlePagesToReview).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('loadDrawings$', () => {
    it('should return a drawings loaded action with a payload of drawings for the specified id', () => {
      actions$ = of(loadDrawings({ estimateId: 'estimate-id' }));

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      drawingsService.getDrawingsForEstimate = () => <any>of([{ id: 'A' }, { id: 'B' }]);

      const config = TestBed.inject(SHARED_ESTIMATING_DRAWINGS_CONFIG);
      config.isNoDrawingRequired$ = of(false);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      const emissions = [];
      subject.loadDrawings$.subscribe((v) => emissions.push(v));
      expect(emissions).toEqual([
        drawingsLoaded({ drawings: <any>expect.arrayContaining([
            { id: 'A', isDigitalDrawing: false },
            { id: 'B', isDigitalDrawing: false },
          ]) }),
      ]);
    });

    it('refreshDrawings - should return a refresh drawings success action with a payload of drawings for the specified id', () => {
      actions$ = of(refreshDrawings({ estimateId: 'estimate-id' }));

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      drawingsService.getDrawingsForEstimate = () => <any>of([{ id: 'A' }, { id: 'B' }]);

      const config = TestBed.inject(SHARED_ESTIMATING_DRAWINGS_CONFIG);
      config.isNoDrawingRequired$ = of(true);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      const emissions = [];
      subject.loadDrawings$.subscribe((v) => emissions.push(v));
      expect(emissions).toEqual([
        refreshDrawingsSuccess({ drawings: <any>expect.arrayContaining([
            { id: 'A', isDigitalDrawing: false },
            { id: 'B', isDigitalDrawing: false },
          ]) }),
      ]);
    });

    it('should append the no drawing placeholder', () => {
      actions$ = of(loadDrawings({ estimateId: 'estimate-id' }));
      const translocoService: TranslocoService = TestBed.inject(TranslocoService);
      const spy = jest.spyOn(translocoService, 'translate').mockImplementation();

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      drawingsService.getDrawingsForEstimate = () => <any>of([{ id: 'A' }, { id: 'B' }]);

      const config = TestBed.inject(SHARED_ESTIMATING_DRAWINGS_CONFIG);
      config.isNoDrawingRequired$ = of(true);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      const emissions = [];
      subject.loadDrawings$.subscribe((v) => emissions.push(v));

      expect(spy).toHaveBeenCalled();
      expect(emissions).toEqual([
        drawingsLoaded({ drawings: <any>expect.arrayContaining([
            {
              id: null,
              estimateId: 'estimate-id',
              name: translocoService.translate('ticksheet.noDrawing'),
              imagePath: 'data:image/svg+xml;utf8,%3Csvg xmlns="http://www.w3.org/2000/svg"%3E%3C/svg%3E',
              isDigitalDrawing: false,

              order: 1000000,
            },
          ]) }),
      ]);
    });

    it('should handle errors by returning a drawings load error action and notify the user', async () => {
      actions$ = of(loadDrawings({ estimateId: 'estimate-id' }));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      drawingsServiceStub.getDrawingsForEstimate = () => throwError('error loading drawings');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translate').mockImplementation();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.loadDrawings$);

      expect(result.type).toEqual('[Drawings] Drawings Load Error');
      expect((result as DrawingsLoadError).error).toEqual('error loading drawings');
      expect(mepToastService.error).toHaveBeenCalled();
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

      actionsSubject.next(lowPriorityRefreshDrawings({ estimateId: estimateId }));

      tick(4000);

      expect(emittedAction).toEqual(refreshDrawings({ estimateId: estimateId }));
    }));
  });

  describe('updateCustomerForDrawingsOfEstimate$', () => {
    it('should emit success if successfully updates customer for drawings of given estimate', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest
        .spyOn(drawingsServiceStub, 'updateCustomerForDrawingsOfEstimate')
        .mockReturnValue(cold('-a|', { a: { drawingsUpdatedCount: 1 } }));

      actions$ = hot('-a', { a: updateCustomerForDrawingsOfEstimate({ estimateId: 'estimate-id' }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.updateCustomerForDrawingsOfEstimate$).toBeObservable(
        hot('--a', {
          a: updateCustomerForDrawingsOfEstimateSuccess({ estimateId: 'estimate-id', drawingsUpdatedCount: 1 }),
        })
      );
    });

    it('should emit error if it fails to update customer for drawings of given estimate', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'updateCustomerForDrawingsOfEstimate').mockReturnValue(cold('-#', {}, '😢'));

      actions$ = hot('-a', { a: updateCustomerForDrawingsOfEstimate({ estimateId: 'estimate-id' }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.updateCustomerForDrawingsOfEstimate$).toBeObservable(
        hot('--a', { a: updateCustomerForDrawingsOfEstimateError({ error: '😢', estimateId: 'estimate-id' }) })
      );
    });
  });

  describe('saveAndSwapDrawingOverlay$', () => {
    it('should emit success if successfully saved the overlay and swapped the drawing ids', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      jest.spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').mockReturnValue(cold('a|', {}));
      jest.spyOn(drawingsServiceStub, 'saveDrawingOverlay').mockReturnValue(cold('a|', {}));
      jest.spyOn(drawingsServiceStub, 'swapDrawingOverlay').mockReturnValue(cold('-a|', { a: [{ id: 'abc123' }] }));

      actions$ = hot('-a', { a: saveAndSwapDrawingOverlay({ overlay: mockOverlay }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      subject.saveAndSwapDrawingOverlay$.subscribe(() => {
        expect(drawingsServiceStub.deleteAllAssociatedOverlaysForDrawing).not.toHaveBeenCalled();
        expect(drawingsServiceStub.saveDrawingOverlay).toHaveBeenCalledWith(mockOverlay);
        expect(drawingsServiceStub.swapDrawingOverlay).toHaveBeenCalledWith(mockOverlay);
      });

      expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
        hot('--a', { a: saveAndSwapDrawingOverlaySuccess({ overlays: <any>[{ id: 'abc123' }] }) })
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
        jest.spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').mockReturnValue(cold('a|', {}));
        jest.spyOn(drawingsServiceStub, 'saveDrawingOverlay').mockReturnValue(cold('a|', {}));
        jest.spyOn(drawingsServiceStub, 'swapDrawingOverlay').mockReturnValue(cold('-a|', { a: [{ id: 'abc123' }] }));

        actions$ = hot('-a', { a: saveAndSwapDrawingOverlay({ overlay: mockOverlay }) });

        const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

        subject.saveAndSwapDrawingOverlay$.subscribe(() => {
          expect(drawingsServiceStub.deleteAllAssociatedOverlaysForDrawing).toHaveBeenCalledWith('DRAW_2');
          expect(drawingsServiceStub.saveDrawingOverlay).toHaveBeenCalledWith(mockOverlay);
          expect(drawingsServiceStub.swapDrawingOverlay).toHaveBeenCalledWith(mockOverlay);
        });

        expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
          hot('--a', { a: saveAndSwapDrawingOverlaySuccess({ overlays: <any>[{ id: 'abc123' }] }) })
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
        jest.spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').mockReturnValue(cold('-#', {}, '😢'));
        jest.spyOn(drawingsServiceStub, 'saveDrawingOverlay').mockReturnValue(cold('a|', {}));
        jest.spyOn(drawingsServiceStub, 'swapDrawingOverlay').mockReturnValue(cold('-a|', { a: [{ id: 'abc123' }] }));

        actions$ = hot('-a', { a: saveAndSwapDrawingOverlay({ overlay: mockOverlay }) });

        const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

        subject.saveAndSwapDrawingOverlay$.subscribe(() => {
          expect(drawingsServiceStub.deleteAllAssociatedOverlaysForDrawing).toHaveBeenCalledWith('DRAW_2');
          expect(drawingsServiceStub.saveDrawingOverlay).not.toHaveBeenCalled();
          expect(drawingsServiceStub.swapDrawingOverlay).not.toHaveBeenCalled();
        });

        expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
          hot('--a', { a: saveAndSwapDrawingOverlayError({ error: '😢' }) })
        );
      });
    });

    it('should emit error if it fails to save the drawing overlay', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      jest.spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').mockReturnValue(cold('a|', {}));
      jest.spyOn(drawingsServiceStub, 'saveDrawingOverlay').mockReturnValue(cold('-#', {}, '😢'));
      jest.spyOn(drawingsServiceStub, 'swapDrawingOverlay').mockReturnValue(cold('-a|', { a: [{ id: 'abc123' }] }));

      actions$ = hot('-a', { a: saveAndSwapDrawingOverlay({ overlay: mockOverlay }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
        hot('--a', { a: saveAndSwapDrawingOverlayError({ error: '😢' }) })
      );
    });

    it('should emit error if it fails to swap the drawing ids', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      jest.spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').mockReturnValue(cold('a|', {}));
      jest.spyOn(drawingsServiceStub, 'saveDrawingOverlay').mockReturnValue(cold('a|', {}));
      jest.spyOn(drawingsServiceStub, 'swapDrawingOverlay').mockReturnValue(cold('-#', {}, '😢'));

      actions$ = hot('-a', { a: saveAndSwapDrawingOverlay({ overlay: mockOverlay }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
        hot('--a', { a: saveAndSwapDrawingOverlayError({ error: '😢' }) })
      );
    });
  });

  describe('saveDocumentToConvert$', () => {
    it('should dispatch beginConversion on success', () => {
      jest.spyOn(drawingsService, 'saveDocumentToConvert').mockImplementation(() => {
        return of({} as DocumentToConvert);
      });

      const documentToConvert: DocumentToConvert = {
        estimateId: 'estimate-id',
        documentId: 'document-id',
        connectFileId: 'connect-file-id',
        scaleId: 'scale-id',
        runScaleDetectionOption: RunScaleDetectionOption.No,
        runTitleBlockExtraction: false,
      };

      actions$ = hot('-a-|', {
        a: saveDocumentToConvert({ fileName: 'file-name', documentToConvert }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.saveDocumentToConvert$).toBeObservable(
        hot('-a-|', {
          a: beginConversion({
            originalFileName: 'file-name',
            estimateId: documentToConvert.estimateId,
            drawingId: documentToConvert.documentId,
          }),
        })
      );
    });

    it('should dispatch saveDocumentToConvertError on error', () => {
      jest.spyOn(drawingsService, 'saveDocumentToConvert').mockReturnValue(cold('#', {}, 'sad thing'));
      const documentToConvert: DocumentToConvert = {
        estimateId: 'estimate-id',
        documentId: 'document-id',
        connectFileId: 'connect-file-id',
        scaleId: 'scale-id',
        runScaleDetectionOption: RunScaleDetectionOption.No,
        runTitleBlockExtraction: false,
      };

      actions$ = hot('-a-|', {
        a: saveDocumentToConvert({ fileName: 'file-name', documentToConvert }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.saveDocumentToConvert$).toBeObservable(
        hot('-a-|', {
          a: saveDocumentToConvertError({
            error: 'sad thing',
            fileName: 'file-name',
            estimateId: documentToConvert.estimateId,
            drawingId: documentToConvert.documentId,
          }),
        })
      );
    });
  });

  describe('beginConversion$', () => {
    it('should dispatch beginConversionSuccess on success', () => {
      (trimbleConversionService.begin as jest.Mock).mockReturnValue(of({}));
      actions$ = hot('-a-|', {
        a: beginConversion({ originalFileName: 'file-name', estimateId: 'estimate-id', drawingId: 'drawing-id' }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.beginConversion$).toBeObservable(
        hot('-a-|', {
          a: beginConversionSuccess({ drawingId: 'drawing-id' }),
        })
      );
    });

    it('should dispatch beginConversionError on error', () => {
      (trimbleConversionService.begin as jest.Mock).mockReturnValue(cold('#', {}, 'sad thing'));
      actions$ = hot('-a-|', {
        a: beginConversion({ originalFileName: 'file-name', estimateId: 'estimate-id', drawingId: 'drawing-id' }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.beginConversion$).toBeObservable(
        hot('-a-|', {
          a: beginConversionError({ error: 'sad thing', drawingId: 'drawing-id' }),
        })
      );
    });
  });

  describe('drawingCreated$', () => {
    it('should dispatch nothing if estimate is different and file is not converted', () => {
      (trimbleConversionService.begin as jest.Mock).mockReturnValue(of({}));
      actions$ = hot('-a-|', {
        a: drawingCreated({
          documentId: 'document-id',
          drawingId: 'drawing-id',
          estimateId: 'not-estimate-id',
          isFileConverted: false,
        }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(hot('---|'));
    });

    it('should only dispatch lowPriorityRefreshDrawings if estimate is the same and file is not converted', () => {
      (trimbleConversionService.begin as jest.Mock).mockReturnValue(of({}));
      actions$ = hot('-a-|', {
        a: drawingCreated({
          documentId: 'document-id',
          drawingId: 'drawing-id',
          estimateId: 'estimate-id',
          isFileConverted: false,
        }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(
        hot('-a-|', {
          a: lowPriorityRefreshDrawings({ estimateId: 'estimate-id' }),
        })
      );
    });

    it('should only dispatch convertDrawingSuccess if estimate is different and file is converted', () => {
      (trimbleConversionService.begin as jest.Mock).mockReturnValue(of({}));
      actions$ = hot('-a-|', {
        a: drawingCreated({
          documentId: 'document-id',
          drawingId: 'drawing-id',
          estimateId: 'not-estimate-id',
          isFileConverted: true,
        }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(
        hot('-a-|', {
          a: convertDrawingSuccess({ convertId: 'document-id' }),
        })
      );
    });

    it('should dispatch both lowPriorityRefreshDrawings and convertDrawingSuccess if estimate is the same and file is converted', () => {
      (trimbleConversionService.begin as jest.Mock).mockReturnValue(of({}));
      actions$ = hot('-a---|', {
        a: drawingCreated({
          documentId: 'document-id',
          drawingId: 'drawing-id',
          estimateId: 'estimate-id',
          isFileConverted: true,
        }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(
        hot('-(ab)|', {
          a: lowPriorityRefreshDrawings({ estimateId: 'estimate-id' }),
          b: convertDrawingSuccess({ convertId: 'document-id' }),
        })
      );
    });
  });

  describe('deleteDrawing', () => {
    it('should call the service to delete the drawing', () => {
      actions$ = hot('a', { a: deleteDrawing({ drawingId: 'drawing-id' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const drawingServiceSpy = jest.spyOn(drawingsServiceStub, 'deleteDrawing').mockReturnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.deleteDrawing$).toSatisfyOnFlush(() => {
        expect(drawingServiceSpy).toHaveBeenCalledWith('drawing-id');
      });
    });

    it('should emit a deleteDrawingSuccess action on success', () => {
      actions$ = hot('a', { a: deleteDrawing({ drawingId: 'drawing-id' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'deleteDrawing').mockReturnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.deleteDrawing$).toBeObservable(hot('a', { a: deleteDrawingSuccess({ drawingId: 'drawing-id' }) }));
    });

    it('should call the toast service on failure', () => {
      const store = TestBed.inject(MockStore);
      store.setState({ drawings: { activeEstimateId: 'estimate-id' } });

      actions$ = of(deleteDrawing({ drawingId: 'drawing-id' }));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'deleteDrawing').mockReturnValue(throwError('error'));

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translate').mockImplementation();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.deleteDrawing$).toSatisfyOnFlush(() => {
        expect(mepToastService.error).toHaveBeenCalled();
        expect(translocoSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('should generate deleteDrawingsError on failure', () => {
      const store = TestBed.inject(MockStore);

      actions$ = of(deleteDrawing({ drawingId: 'drawing-id' }));
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'deleteDrawing').mockReturnValue(throwError('error'));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const emits = [];
      subject.deleteDrawing$.subscribe(
        (result) => emits.push(result),
        () => {}
      );

      expect(emits[0]).toEqual(deleteDrawingsError());
    });
  });

  describe('deleteDrawings', () => {
    it('should call the service to delete the drawings', async () => {
      actions$ = of(deleteDrawings({ drawingIds: ['drawing-id'] }));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const drawingServiceSpy = jest.spyOn(drawingsServiceStub, 'deleteDrawings').mockReturnValue(of(['drawing-id']));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      await firstValueFrom(subject.deleteDrawings$);

      expect(drawingServiceSpy).toHaveBeenCalledWith(['drawing-id']);
    });

    it('should emit a deleteDrawingsSuccess action on success', () => {
      actions$ = hot('a', { a: deleteDrawings({ drawingIds: ['drawing-id'] }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'deleteDrawings').mockReturnValue(of(['drawing-id']));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.deleteDrawings$).toBeObservable(
        hot('a', { a: deleteDrawingsSuccess({ drawingIds: ['drawing-id'] }) })
      );
    });

    it('should call the toast service on failure', async () => {
      const store = TestBed.inject(MockStore);
      store.setState({ drawings: { activeEstimateId: 'estimate-id' } });

      actions$ = of(deleteDrawings({ drawingIds: ['drawing-id'] }));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'deleteDrawings').mockReturnValue(throwError('error'));

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translate').mockImplementation();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      await firstValueFrom(subject.deleteDrawings$);

      expect(mepToastService.error).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editDrawingNameAndNumber$', () => {
    it('should patch drawing name and number', () => {
      actions$ = hot('a', {
        a: editDrawingNameAndNumber({
          drawingId: 'drawingId',
          newName: 'new name',
          oldName: 'old name',
          newNumberText: 'new numberText',
          oldNumberText: 'old numberText',
        }),
      });

      jest.spyOn(drawingsService, 'patchDrawing').mockReturnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingNameAndNumber$).toSatisfyOnFlush(() => {
        expect(drawingsService.patchDrawing).toHaveBeenCalledWith('drawingId', {
          name: 'new name',
          numberText: 'new numberText',
        } as DrawingPatch);
      });
    });

    it('should patch with null number if given empty string - scenario of HON-33074', () => {
      actions$ = hot('a', {
        a: editDrawingNameAndNumber({
          drawingId: 'drawingId',
          newName: 'new name',
          oldName: 'old name',
          newNumberText: '',
          oldNumberText: 'old numberText',
        }),
      });

      jest.spyOn(drawingsService, 'patchDrawing').mockReturnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingNameAndNumber$).toSatisfyOnFlush(() => {
        expect(drawingsService.patchDrawing).toHaveBeenCalledWith('drawingId', {
          name: 'new name',
          numberText: null,
        } as DrawingPatch);
      });
    });

    it('should return editDrawingNameAndNumberSuccess action on success', () => {
      actions$ = hot('a', {
        a: editDrawingNameAndNumber({
          drawingId: 'drawingId',
          newName: 'new name',
          oldName: 'old name',
          newNumberText: 'new numberText',
          oldNumberText: 'old numberText',
        }),
      });

      jest.spyOn(drawingsService, 'patchDrawing').mockReturnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingNameAndNumber$).toBeObservable(
        hot('a', {
          a: editDrawingNameAndNumberSuccess({
            drawingId: 'drawingId',
            newName: 'new name',
            newNumberText: 'new numberText',
          }),
        })
      );
    });

    it('should return editDrawingNameAndNumberError action on error', () => {
      actions$ = hot('a', {
        a: editDrawingNameAndNumber({
          drawingId: 'drawingId',
          newName: 'new name',
          oldName: 'old name',
          newNumberText: 'new numberText',
          oldNumberText: 'old numberText',
        }),
      });

      jest.spyOn(drawingsService, 'patchDrawing').mockReturnValue(cold('#|', 'error'));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingNameAndNumber$).toBeObservable(
        hot('a', {
          a: editDrawingNameAndNumberError({
            drawingId: 'drawingId',
            oldName: 'old name',
            oldNumberText: 'old numberText',
          }),
        })
      );
    });

    it('should call the toast service on failure', () => {
      actions$ = hot('a', {
        a: editDrawingNameAndNumber({
          drawingId: 'drawing-id',
          newName: 'new name',
          oldName: 'old name',
          newNumberText: 'new numberText',
          oldNumberText: 'old numberText',
        }),
      });

      jest.spyOn(drawingsService, 'patchDrawing').mockReturnValue(cold('#|', 'error'));

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translate').mockImplementation();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingNameAndNumber$).toSatisfyOnFlush(() => {
        expect(mepToastService.error).toHaveBeenCalled();
        expect(translocoSpy).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('editDrawingVersionText$', () => {
    it('should call updateDrawing with correct params', () => {
      actions$ = hot('a', {
        a: editDrawingVersionText({
          drawingId: 'drawingId',
          newVersionText: 'new versionText',
          oldVersionText: 'old versionText',
        }),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'patchDrawing').mockReturnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingVersionText$).toSatisfyOnFlush(() => {
        expect(drawingsServiceStub.patchDrawing).toHaveBeenCalledWith('drawingId', {
          versionText: 'new versionText',
        } as DrawingPatch);
      });
    });

    it('should return a RevertDrawingVersionText action on error', () => {
      actions$ = hot('a', {
        a: editDrawingVersionText({
          drawingId: 'drawingId',
          newVersionText: 'new versionText',
          oldVersionText: 'old versionText',
        }),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'patchDrawing').mockReturnValue(cold('#|', 'error'));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingVersionText$).toBeObservable(
        hot('a', { a: editDrawingVersionTextError({ drawingId: 'drawingId', oldVersionText: 'old versionText' }) })
      );
    });

    it('should call the toast service on failure', () => {
      actions$ = hot('a', {
        a: editDrawingVersionText({
          drawingId: 'drawing-id',
          newVersionText: 'new versionText',
          oldVersionText: 'old versionText',
        }),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'patchDrawing').mockReturnValue(cold('#|', 'error'));

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translate').mockImplementation();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingVersionText$).toSatisfyOnFlush(() => {
        expect(mepToastService.error).toHaveBeenCalled();
        expect(translocoSpy).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('editDrawingScale$', () => {
    it('it should call the drawings service to update the scale with the correct values', async () => {
      actions$ = of(editDrawingScale({ drawingId: 'drawing-a', newScale: <Scale>{ id: '2' }, oldScaleId: '1' }));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = jest.spyOn(drawingsServiceStub, 'updateDrawingFullScale').mockReturnValue(of({}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.editDrawingScale$);

      expect(result.type).toEqual('[Drawings] Edit Drawing Scale Success');
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', <Scale>{ id: '2' });
    });

    it('it should call the drawings service to update the full scale with the correct values with new scales feature', async () => {
      const scaleInfo = {
        id: '2',
        screenLength: 50,
        drawingLength: 30,
        name: 'mock-scale',
      };

      actions$ = of(editDrawingScale({ drawingId: 'drawing-a', newScale: scaleInfo, oldScaleId: '1' }));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = jest.spyOn(drawingsServiceStub, 'updateDrawingFullScale').mockReturnValue(of({}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.editDrawingScale$);

      expect(result.type).toEqual('[Drawings] Edit Drawing Scale Success');
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', scaleInfo);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', async () => {
      actions$ = of(
        editDrawingScale({
          drawingId: 'drawing-a',
          newScale: <Scale>{ id: '2', name: 'new scale' },
          oldScaleId: '1',
        })
      );
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'updateDrawingFullScale').mockReturnValue(throwError(() => new Error('😥')));

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translate').mockImplementation();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.editDrawingScale$);

      expect(result.type).toEqual('[Drawings] Edit Drawing Scale Error');
      expect((result as EditDrawingScaleError).drawingId).toEqual('drawing-a');
      expect((result as EditDrawingScaleError).oldScaleId).toEqual('1');
      expect(mepToastService.error).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('it should show a toast error when an error occurs. The error should include the scale name', async () => {
      actions$ = of(
        editDrawingScale({
          drawingId: 'drawing-a',
          newScale: <Scale>{ id: '2', name: 'new scale' },
          oldScaleId: '1',
        })
      );

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'updateDrawingFullScale').mockReturnValue(throwError(() => new Error('😥')));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.editDrawingScale$);

      expect(result.type).toEqual('[Drawings] Edit Drawing Scale Error');
      expect((result as EditDrawingScaleError).drawingId).toEqual('drawing-a');
      expect((result as EditDrawingScaleError).oldScaleId).toEqual('1');
      expect(mepToastService.error).toHaveBeenCalledWith('drawings.editDrawingScalenew scale');
    });
  });

  describe('updateDrawingAIScaleDetectionStatus$', () => {
    it('it should call the drawings service to update the ai scale detection verified status', async () => {
      actions$ = of(setScaleDetectionVerified({ drawingId: 'drawing-a', status: true }));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'patchDrawing').mockReturnValue(of({}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.updateDrawingAIScaleDetectionStatus$);

      expect(result.type).toEqual('[Drawings] Set Scale Detection Verified Success');
      expect(drawingsServiceStub.patchDrawing).toHaveBeenCalledWith('drawing-a', {
        isScaleDetectionVerified: true,
      } as DrawingPatch);
    });

    it('it should call the toast service when an error occurs and emit an error action', async () => {
      actions$ = of(setScaleDetectionVerified({ drawingId: 'drawing-a', status: true }));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'patchDrawing').mockReturnValue(throwError(() => new Error('😥')));

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translate').mockImplementation();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.updateDrawingAIScaleDetectionStatus$);

      expect(result.type).toEqual('[Drawings] Set Scale Detection Verified Error');
      expect(mepToastService.error).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editMultipleDrawingsScale$', () => {
    it('should call the drawings service with drawing ids and scale and return success action', async () => {
      actions$ = of(editMultipleDrawingsScale({ drawingIds: ['d1', 'd2'], newScale: <Scale>{ id: '2' } }));
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const editScaleSpy = jest.spyOn(drawingsServiceStub, 'updateMultipleDrawingsFullScale').mockReturnValue(of({}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.editMultipleDrawingsScale$);

      expect(result.type).toEqual('[Drawings] Edit Multiple Drawings Scale Success');
      expect(editScaleSpy).toHaveBeenCalledWith(['d1', 'd2'] as string[], { id: '2' } as Scale);
    });

    it('should call the drawings service with drawing ids and scale and return error action when the service fails', async () => {
      actions$ = of(editMultipleDrawingsScale({ drawingIds: ['d1', 'd2'], newScale: <Scale>{ id: '2' } }));
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const editScaleSpy = jest
        .spyOn(drawingsServiceStub, 'updateMultipleDrawingsFullScale')
        .mockReturnValue(throwError(() => new Error('😥')));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.editMultipleDrawingsScale$);

      expect(result.type).toEqual('[Drawings] Edit Multiple Drawings Scale Error');
      expect(editScaleSpy).toHaveBeenCalledWith(['d1', 'd2'] as string[], { id: '2' } as Scale);
    });
  });

  describe('editDrawingRotation$', () => {
    it('it should call the drawings service to update the rotation with the correct values', async () => {
      actions$ = of(editDrawingRotation({ drawingId: 'drawing-a', newRotation: 2, oldRotation: 1 }));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'patchDrawing').mockReturnValue(of({}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.editDrawingRotation$);

      expect(result.type).toEqual('[Drawings] Edit Drawing Rotation Success');
      expect(drawingsServiceStub.patchDrawing).toHaveBeenCalledWith('drawing-a', { rotation: 2 } as DrawingPatch);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', async () => {
      actions$ = of(editDrawingRotation({ drawingId: 'drawing-a', newRotation: 2, oldRotation: 1 }));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'patchDrawing').mockReturnValue(throwError(() => new Error('😥')));

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translate').mockImplementation();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.editDrawingRotation$);

      expect(result.type).toEqual('[Drawings] Revert Drawing Scale Rotation');
      expect((result as EditDrawingRotationError).drawingId).toEqual('drawing-a');
      expect((result as EditDrawingRotationError).oldRotation).toEqual(1);
      expect(mepToastService.error).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('patchDrawing$', () => {
    it('happy', () => {
      actions$ = hot('a', {
        a: patchDrawing({ drawingId: 'drawing-id', patch: { connectFileId: 'test-connect-file-id' } }),
      });

      jest.spyOn(drawingsService, 'patchDrawing').mockReturnValue(cold('a|', {}));

      const subject = TestBed.inject(DrawingsEffects);

      expect(subject.patchDrawing$).toBeObservable(
        hot('a', {
          a: patchDrawingSuccess(),
        })
      );
      expect(subject.patchDrawing$).toSatisfyOnFlush(() => {
        expect(drawingsService.patchDrawing).toHaveBeenCalledWith('drawing-id', {
          connectFileId: 'test-connect-file-id',
        } as DrawingPatch);
      });
    });

    it('error', () => {
      actions$ = hot('a', {
        a: patchDrawing({ drawingId: 'drawing-id', patch: { connectFileId: 'test-connect-file-id' } }),
      });

      jest.spyOn(drawingsService, 'patchDrawing').mockReturnValue(cold('#|', '😥'));

      const subject = TestBed.inject(DrawingsEffects);

      expect(subject.patchDrawing$).toBeObservable(
        hot('a', {
          a: patchDrawingError(),
        })
      );
    });
  });

  describe('patchDrawingError$', () => {
    it('should reload drawings from server', () => {
      actions$ = hot('a', { a: patchDrawingError() });
      jest.spyOn(drawingsFacade, 'allActiveDrawings').mockImplementation(
        signal([
          {
            estimateId: 'test-estimate-id',
          },
        ] as Drawing[])
      );

      const subject = TestBed.inject(DrawingsEffects);

      expect(subject.patchDrawingError$).toBeObservable(
        hot('a', { a: refreshDrawings({ estimateId: 'test-estimate-id' }) })
      );
    });
  });

  describe('editDrawingMatrix$', () => {
    it('it should call the drawings service to update the matrix', async () => {
      actions$ = of(
        editDrawingMatrix({
          drawingId: 'drawing-a',
          matrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        })
      );

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'patchDrawing').mockReturnValue(of({}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.editDrawingMatrix$);

      expect(result.type).toEqual('[Drawings] Edit Drawing Matrix Success');
      expect((result as EditDrawingMatrixSuccess).drawingId).toEqual('drawing-a');
      expect((result as EditDrawingMatrixSuccess).matrix).toEqual({ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 });
      expect(drawingsServiceStub.patchDrawing).toHaveBeenCalledWith('drawing-a', {
        transformMatrix: {
          a: 1,
          b: 2,
          c: 3,
          d: 4,
          tx: 5,
          ty: 6,
        },
      } as DrawingPatch);
    });

    it('it should call the toast service when an error occurs and emit an error action', async () => {
      actions$ = of(
        editDrawingMatrix({
          drawingId: 'drawing-a',
          matrix: <TransformMatrix>{ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        })
      );

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'patchDrawing').mockReturnValue(throwError(() => new Error('😥')));

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translate').mockImplementation();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.editDrawingMatrix$);

      expect(result.type).toEqual('[Drawings] Edit Drawing Matrix Error');
      expect((result as EditDrawingMatrixError).error).toEqual(new Error('😥'));
      expect(mepToastService.error).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveCalibratedDrawingScales$', () => {
    it('should call updateDrawingFullScale()', async () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const scaleStub: Scale = <Scale>{ id: 'abc123', drawingId: 'drawing-id' };
      const saveSpy = jest.spyOn(drawingService, 'updateDrawingFullScale').mockReturnValue(cold('a|', {}));
      actions$ = of(saveCalibratedDrawingScale({ calibratedScale: scaleStub }));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.saveCalibratedDrawingScale$).toSatisfyOnFlush(() => {
        expect(saveSpy).toHaveBeenCalledWith('drawing-id', scaleStub);
      });
    });

    it('should handle errors by returning a saveCalibratedDrawingScaleError action and notify the user', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const scaleStub: Scale = <Scale>{ id: 'abc123' };
      const expected = 'error saving drawing scales';
      drawingService.updateDrawingFullScale = () => throwError(expected);

      actions$ = hot('a', { a: saveCalibratedDrawingScale({ calibratedScale: scaleStub }) });

      expect(subject.saveCalibratedDrawingScale$).toBeObservable(
        hot('a', { a: saveCalibratedDrawingScaleError({ error: expected }) })
      );
    });
  });

  describe('saveLegend$', () => {
    it('should dispatch saveLegendSuccess on success', () => {
      jest.spyOn(drawingsService, 'patchDrawing').mockImplementation(() => {
        return of({});
      });
      actions$ = hot('-a-|', { a: saveLegend({ drawingId: 'drawing-id', legend: { active: true } as Legend }) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.saveLegend$).toBeObservable(
        hot('-a-|', {
          a: saveLegendSuccess({ drawingId: 'drawing-id', legend: { active: true } as Legend }),
        })
      );
    });

    it('should dispatch saveDocumentToConvertError on error', () => {
      jest.spyOn(drawingsService, 'patchDrawing').mockReturnValue(cold('#', {}, '😢'));
      actions$ = hot('-a-|', { a: saveLegend({ drawingId: 'drawing-id', legend: { active: true } as Legend }) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.saveLegend$).toBeObservable(
        hot('-a-|', {
          a: saveLegendError({ error: '😢', drawingId: 'drawing-id', legend: { active: true } as Legend }),
        })
      );
    });
  });

  describe('editDrawingStatus$', () => {
    it('should call updateDrawing with correct params', () => {
      actions$ = hot('a', { a: editDrawingStatus({ drawingId: 'drawingId', newStatus: 1, oldStatus: 2 }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'patchDrawing').mockReturnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingStatus$).toSatisfyOnFlush(() => {
        expect(drawingsServiceStub.patchDrawing).toHaveBeenCalledWith('drawingId', { status: 1 } as DrawingPatch);
      });
    });

    it('should return a RevertDrawingStatus action on error', () => {
      actions$ = hot('a', { a: editDrawingStatus({ drawingId: 'drawingId', newStatus: 1, oldStatus: 2 }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'patchDrawing').mockReturnValue(cold('#|', 'error'));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingStatus$).toBeObservable(
        hot('a', { a: editDrawingStatusError({ drawingId: 'drawingId', oldStatus: 2 }) })
      );
    });

    it('should call the toast service on failure', async () => {
      actions$ = of(editDrawingStatus({ drawingId: 'drawing-id', newStatus: 1, oldStatus: 2 }));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'patchDrawing').mockReturnValue(throwError(() => new Error('😥')));

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(translocoService, 'translate').mockImplementation();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      await firstValueFrom(subject.editDrawingStatus$);

      expect(mepToastService.error).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('getDrawingsWithAnnotationsOnDrawingsLoaded$', () => {
    it('should get drawings with annotations if any drawings are loaded', () => {
      actions$ = hot('a', { a: drawingsLoaded({ drawings: [{ estimateId: 'estimate-id' }] as Drawing[] }) });

      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(effects.getDrawingsWithAnnotationsOnDrawingsLoaded$).toBeObservable(
        hot('a', { a: getDrawingsWithAnnotations({ estimateId: 'estimate-id' }) })
      );
    });

    it('should not get drawings with annotations if no drawings are loaded', () => {
      actions$ = hot('a', { a: drawingsLoaded({ drawings: [] as Drawing[] }) });

      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(effects.getDrawingsWithAnnotationsOnDrawingsLoaded$).toBeObservable(hot('')); // does not emit
    });
  });

  describe('getDrawingsWithAnnotations$', () => {
    it('should call getDrawingsWithAnnotations and dispatch getDrawingsWithAnnotationsSuccess() action when service result is valid', async () => {
      const mockDrawingIdsHasAnnotations: string[] = ['1', '2'];

      actions$ = of(getDrawingsWithAnnotations({ estimateId: 'estimateId' }));

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);

      const serviceSpy = jest
        .spyOn(drawingsService, 'getDrawingsWithAnnotations')
        .mockReturnValue(of(mockDrawingIdsHasAnnotations));

      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(effects.getDrawingsWithAnnotations$);

      expect(result.type).toEqual('[Drawings] Get Drawings With Annotations Success');
      expect((result as GetDrawingsWithAnnotationsSuccess).drawingIds).toEqual(mockDrawingIdsHasAnnotations);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call getDrawingsWithAnnotations() method and dispatch getDrawingsWithAnnotationsError when the service errors', async () => {
      actions$ = of(getDrawingsWithAnnotations({ estimateId: 'estimateId' }));
      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);

      const serviceSpy = jest
        .spyOn(drawingsService, 'getDrawingsWithAnnotations')
        .mockReturnValue(throwError('Load drawing Ids error'));

      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(effects.getDrawingsWithAnnotations$);

      expect(result.type).toEqual('[Drawings] Get Drawings With Annotations Error');
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('restoreDrawing$', () => {
    it('should dispatch restoreDrawingSuccess on success', () => {
      jest.spyOn(drawingsService, 'restoreDrawing').mockImplementation(() => {
        return of(true);
      });
      actions$ = hot('-a-|', { a: restoreDrawing({ drawingId: 'drawing-id' }) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.restoreDrawing$).toBeObservable(
        hot('-a-|', {
          a: restoreDrawingSuccess({ drawingId: 'drawing-id' }),
        })
      );
    });

    it('should dispatch restoreDrawingSuccess on success and display warning message', () => {
      jest.spyOn(drawingsService, 'restoreDrawing').mockImplementation(() => {
        return of(true);
      });

      const warningMessage = 'Warning message';
      actions$ = hot('-a-|', { a: restoreDrawing({ drawingId: 'drawing-id', warningMessage }) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.restoreDrawing$).toBeObservable(
        hot('-a-|', {
          a: restoreDrawingSuccess({ drawingId: 'drawing-id' }),
        })
      );

      expect(drawingsEffects.restoreDrawing$).toSatisfyOnFlush(() => {
        expect(mepToastService.warning).toHaveBeenCalledWith(warningMessage);
      });
    });

    it('should dispatch restoreDrawingError on error', () => {
      jest.spyOn(drawingsService, 'restoreDrawing').mockReturnValue(cold('#', {}, '😢'));
      actions$ = hot('-a-|', { a: restoreDrawing({ drawingId: 'drawing-id' }) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.restoreDrawing$).toBeObservable(
        hot('-a-|', {
          a: restoreDrawingError({ error: '😢', drawingId: 'drawing-id' }),
        })
      );
    });
  });

  describe('restoreDrawingSuccess$', () => {
    it('should dispatch refreshDrawings', () => {
      actions$ = hot('-a-|', { a: restoreDrawingSuccess({ drawingId: 'drawing-id' }) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.restoreDrawingSuccess$).toBeObservable(
        hot('-a-|', {
          a: refreshDrawings({ estimateId: 'estimate-id' }),
        })
      );
    });
  });

  describe('nextDrawing$', () => {
    it('should return the next available drawing from the drawing list ', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-1');
      actions$ = hot('a', { a: nextDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.nextDrawing$).toBeObservable(
        hot('a', {
          a: nextDrawingSuccess({ drawingId: 'drawing-2' }),
        })
      );
    });

    it('should return the first drawing from the drawing list if it reaches the last drawing ', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-3');
      actions$ = hot('a', { a: nextDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.nextDrawing$).toBeObservable(
        hot('a', {
          a: nextDrawingSuccess({ drawingId: 'drawing-1' }),
        })
      );
    });

    it('should not emit if no drawings', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.currentActiveDrawings$ = of([]);
      drawingFacade.selectedId$ = of('drawing-1');
      actions$ = hot('a', { a: nextDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.nextDrawing$).toBeObservable(hot('-', {}));
    });
  });

  describe('previousDrawing$', () => {
    it('should return the previous drawing from the drawing list', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-3');
      actions$ = hot('a', { a: previousDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.previousDrawing$).toBeObservable(
        hot('a', {
          a: previousDrawingSuccess({ drawingId: 'drawing-2' }),
        })
      );
    });

    it('should return the last drawing from the drawing list if it reaches the first drawing', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-1');
      actions$ = hot('a', { a: previousDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.previousDrawing$).toBeObservable(
        hot('a', {
          a: previousDrawingSuccess({ drawingId: 'drawing-3' }),
        })
      );
    });

    it('should not emit if no drawings', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.currentActiveDrawings$ = of([]);
      drawingFacade.selectedId$ = of('drawing-1');
      actions$ = hot('a', { a: previousDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.previousDrawing$).toBeObservable(hot('-', {}));
    });

    it('should return the first drawing from the list if selected drawing is not from the drawings list', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-not-from-list');
      actions$ = hot('a', { a: previousDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.previousDrawing$).toBeObservable(
        hot('a', {
          a: previousDrawingSuccess({ drawingId: 'drawing-1' }),
        })
      );
    });
  });

  describe('saveDrawingOverlay$', () => {
    it('should call saveDrawingOverlay()', async () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const saveSpy = jest.spyOn(drawingService, 'saveDrawingOverlay').mockReturnValue(cold('a|', {}));
      actions$ = of(saveDrawingOverlay({ overlay: mockOverlay }));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.saveDrawingOverlay$).toSatisfyOnFlush(() => {
        expect(saveSpy).toHaveBeenCalledWith(mockOverlay);
      });
    });

    it('should handle errors by returning a saveDrawingOverlayError action and notify the user', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const expected = 'error saving drawing scales';
      drawingService.saveDrawingOverlay = () => throwError(expected);

      actions$ = hot('a', { a: saveDrawingOverlay({ overlay: mockOverlay }) });

      expect(subject.saveDrawingOverlay$).toBeObservable(hot('a', { a: saveDrawingOverlayError({ error: expected }) }));
    });
  });

  describe('realignDrawingOverlay$', () => {
    it('should call patchDrawingOverlay()', async () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: Partial<DrawingOverlay> = <Partial<DrawingOverlay>>{
        initialDrawingMatrix: {},
        revisedDrawingMatrix: {},
        id: 'abc123',
      };
      const realignSpy = jest.spyOn(drawingService, 'patchDrawingOverlay').mockReturnValue(cold('a|', {}));
      actions$ = of(realignDrawingOverlay({ overlay: mockOverlay }));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.realignDrawingOverlay$).toSatisfyOnFlush(() => {
        expect(realignSpy).toHaveBeenCalledWith(mockOverlay, 'abc123');
      });
    });

    it('should show a success toast on success', async () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: Partial<DrawingOverlay> = <Partial<DrawingOverlay>>{
        initialDrawingMatrix: {},
        revisedDrawingMatrix: {},
        id: 'abc123',
      };
      jest.spyOn(drawingService, 'patchDrawingOverlay').mockReturnValue(of(mockOverlay as DrawingOverlay));
      actions$ = of(realignDrawingOverlay({ overlay: mockOverlay }));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      await firstValueFrom(subject.realignDrawingOverlay$);

      expect(mepToastService.success).toHaveBeenCalledWith('drawingsDataAccess.effects.realignDrawingOverlaySuccess');
    });

    it('should handle errors by returning a realignDrawingOverlayError action and notify the user', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{
        initialDrawingMatrix: {},
        revisedDrawingMatrix: {},
        id: 'abc123',
      };
      const err = 'error saving drawing realign overlay';
      drawingService.patchDrawingOverlay = () => throwError(() => err);

      actions$ = hot('a', { a: realignDrawingOverlay({ overlay: mockOverlay }) });

      expect(subject.realignDrawingOverlay$).toBeObservable(
        hot('a', { a: realignDrawingOverlayError({ error: err }) })
      );
    });
  });

  describe('replaceDrawingOverlay$', () => {
    it('should call replaceDrawingOverlay()', async () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const saveSpy = jest.spyOn(drawingService, 'replaceDrawingOverlay').mockReturnValue(cold('a|', {}));
      actions$ = of(replaceDrawingOverlay({ overlay: mockOverlay }));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.replaceDrawingOverlay$).toSatisfyOnFlush(() => {
        expect(saveSpy).toHaveBeenCalledWith(mockOverlay);
      });
    });

    it('should handle errors by returning a replaceDrawingOverlayError action and notify the user', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const expected = 'error saving drawing scales';
      drawingService.replaceDrawingOverlay = () => throwError(expected);

      actions$ = hot('a', { a: replaceDrawingOverlay({ overlay: mockOverlay }) });

      expect(subject.replaceDrawingOverlay$).toBeObservable(
        hot('a', { a: replaceDrawingOverlayError({ error: expected }) })
      );
    });
  });

  describe('updateDrawingOverlay$', () => {
    it('should call updateDrawingOverlay()', async () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const saveSpy = jest.spyOn(drawingService, 'updateDrawingOverlay').mockReturnValue(cold('a|', {}));
      actions$ = of(updateDrawingOverlay({ overlay: mockOverlay }));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.updateDrawingOverlay$).toSatisfyOnFlush(() => {
        expect(saveSpy).toHaveBeenCalledWith(mockOverlay);
      });
    });

    it('should handle errors by returning a updateDrawingOverlayError action and notify the user', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const expected = 'error saving drawing scales';
      drawingService.updateDrawingOverlay = () => throwError(expected);

      actions$ = hot('a', { a: updateDrawingOverlay({ overlay: mockOverlay }) });

      expect(subject.updateDrawingOverlay$).toBeObservable(
        hot('a', { a: updateDrawingOverlayError({ error: expected }) })
      );
    });
  });

  describe('getDrawingOverlays$', () => {
    it('should call getDrawingOverlays() with estimateId from action', async () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const saveSpy = jest.spyOn(drawingService, 'getDrawingOverlays').mockReturnValue(cold('a|', []));
      actions$ = of(getDrawingOverlays({ estimateId: 'test-id' }));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.getDrawingOverlays$).toSatisfyOnFlush(() => {
        expect(saveSpy).toHaveBeenCalledWith('test-id');
      });
    });

    it('should handle errors by returning a getDrawingOverlaysError action', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const expected = 'error gettting drawing overlays';
      drawingService.getDrawingOverlays = () => throwError(expected);

      actions$ = hot('a', { a: getDrawingOverlays({ estimateId: 'test-id' }) });

      expect(subject.getDrawingOverlays$).toBeObservable(hot('a', { a: getDrawingOverlaysError({ error: expected }) }));
    });
  });

  describe('deleteDrawingOverlay$', () => {
    it('should call the service to delete the drawing overlay and emit a deleteDrawingOverlaySuccess action on success and show a success toast', async () => {
      actions$ = of(deleteDrawingOverlay({ drawingOverlayId: 'drawing-overlay-id' }));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'deleteDrawingOverlay').mockReturnValue(of({}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.deleteDrawingOverlay$);

      expect(result.type).toEqual('[Drawings] Delete Drawing Overlay Success');
      expect((result as DeleteDrawingOverlaySuccess).drawingOverlayId).toEqual('drawing-overlay-id');
      expect(mepToastService.success).toHaveBeenCalledWith('drawings.deleteDrawingOverlaySuccess');
      expect(drawingsServiceStub.deleteDrawingOverlay).toHaveBeenCalledWith('drawing-overlay-id');
    });

    it('should emit a deleteDrawingOverlayError action on failure and show an error toast', async () => {
      actions$ = of(deleteDrawingOverlay({ drawingOverlayId: 'drawing-overlay-id' }));

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      jest.spyOn(drawingsServiceStub, 'deleteDrawingOverlay').mockReturnValue(throwError('error'));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const result = await firstValueFrom(subject.deleteDrawingOverlay$);

      expect(result.type).toEqual('[Drawings] Delete Drawing Overlay Error');
      expect((result as DeleteDrawingOverlayError).error).toEqual('error');
      expect(mepToastService.error).toHaveBeenCalledWith('drawings.deleteDrawingOverlayError');
      expect(drawingsServiceStub.deleteDrawingOverlay).toHaveBeenCalledWith('drawing-overlay-id');
    });
  });

  describe('changeSelectedFolderWhenSelectedDrawingIsChanged$', () => {
    it('should not emit an action when current drawings selection is all folders', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<Drawing>{ id: 'drawing1', connectFileId: 'file-id-1' });
      drawingsFacade.currentDrawingsSelection$ = of({ type: DrawingsSelectionOptions.all });
      drawingsFacade.activeDrawingsFilesAndFolders$ = of([
        {
          id: 'folder-id-1',
          name: 'Folder1',
          parentId: 'rootId',
          type: FOLDER_TYPE,
          selected: false,
          isAdded: false,
          icon: undefined,
          expanded: false,
        },
        {
          id: 'file-id-1',
          name: 'File1',
          parentId: 'folder-id-1',
          type: FILE_TYPE,
          selected: false,
          isAdded: false,
          icon: undefined,
          expanded: false,
        },
      ]);

      actions$ = hot('-a', { a: selectDrawing({ drawingId: 'drawing1' }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.changeSelectedFolderWhenSelectedDrawingIsChanged$).toBeObservable(hot('-'));
    });

    it('should emit set unmanaged folder when newly selected drawing does not have connect file id', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<Drawing>{ id: 'drawing1', connectFileId: undefined });
      drawingsFacade.currentDrawingsSelection$ = of({
        type: DrawingsSelectionOptions.folder,
        name: 'Folder 1',
        id: 'folder-id-1',
      });
      drawingsFacade.activeDrawingsFilesAndFolders$ = of([
        {
          id: 'folder-id-1',
          name: 'Folder1',
          parentId: 'rootId',
          type: FOLDER_TYPE,
          selected: false,
          isAdded: false,
          icon: undefined,
          expanded: false,
        },
        {
          id: 'file-id-1',
          name: 'File1',
          parentId: 'folder-id-1',
          type: FILE_TYPE,
          selected: false,
          isAdded: false,
          icon: undefined,
          expanded: false,
        },
      ]);

      actions$ = hot('-a', { a: selectDrawing({ drawingId: 'drawing1' }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.changeSelectedFolderWhenSelectedDrawingIsChanged$).toBeObservable(
        hot('-a', {
          a: setCurrentDrawingsSelection({ currentDrawingsSelection: { type: DrawingsSelectionOptions.unmanaged } }),
        })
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
      drawingsFacade.activeDrawingsFilesAndFolders$ = of([
        {
          id: 'folder-id-1',
          name: 'Folder1',
          parentId: 'rootId',
          type: FOLDER_TYPE,
          selected: false,
          isAdded: false,
          icon: undefined,
          expanded: false,
        },
        {
          id: 'file-id-1',
          name: 'File1',
          parentId: 'folder-id-1',
          type: FILE_TYPE,
          selected: false,
          isAdded: false,
          icon: undefined,
          expanded: false,
        },
        {
          id: 'folder-id-2',
          name: 'Folder2',
          parentId: 'rootId',
          type: FOLDER_TYPE,
          selected: false,
          isAdded: false,
          icon: undefined,
          expanded: false,
        },
        {
          id: 'file-id-2',
          name: 'File2',
          parentId: 'folder-id-2',
          type: FILE_TYPE,
          selected: false,
          isAdded: false,
          icon: undefined,
          expanded: false,
        },
      ]);

      actions$ = hot('-a', { a: selectDrawing({ drawingId: 'drawing1' }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.changeSelectedFolderWhenSelectedDrawingIsChanged$).toBeObservable(
        hot('-a', {
          a: setCurrentDrawingsSelection({
            currentDrawingsSelection: {
              type: DrawingsSelectionOptions.folder,
              name: 'Folder1',
              id: 'folder-id-1',
            },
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
      drawingsFacade.activeDrawingsFilesAndFolders$ = of([
        {
          id: 'file-id-1',
          name: 'File1',
          parentId: undefined,
          type: FILE_TYPE,
          selected: false,
          isAdded: false,
          icon: undefined,
          expanded: false,
        },
        {
          id: 'folder-id-2',
          name: 'Folder2',
          parentId: 'rootId',
          type: FOLDER_TYPE,
          selected: false,
          isAdded: false,
          icon: undefined,
          expanded: false,
        },
        {
          id: 'file-id-2',
          name: 'File2',
          parentId: 'folder-id-2',
          type: FILE_TYPE,
          selected: false,
          isAdded: false,
          icon: undefined,
          expanded: false,
        },
      ]);

      actions$ = hot('-a', { a: selectDrawing({ drawingId: 'drawing1' }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.changeSelectedFolderWhenSelectedDrawingIsChanged$).toBeObservable(
        hot('-a', {
          a: setCurrentDrawingsSelection({ currentDrawingsSelection: { type: DrawingsSelectionOptions.unmanaged } }),
        })
      );
    });
  });

  describe('scaleChange$', () => {
    const mockScale: Scale = {
      id: 'scale-1',
      name: '1/4"=1\'',
      drawingLength: 1,
      screenLength: 4,
      scaleType: ScaleType.Imperial,
    };
    const mockDrawing: Drawing = {
      id: 'drawing-1',
      name: 'Test Drawing',
      estimateId: 'est-1',
      scaleId: 'old-scale',
      scale: {
        id: 'old-scale',
        name: '1/8"=1\'',
        drawingLength: 1,
        screenLength: 8,
        scaleType: ScaleType.Imperial,
      },
    } as Drawing;
    const mockScaleMultiplier = 2;

    it('when delegateScaleChangeHandling is true, it should emit externalScaleChangeRequested and not call facade/api methods', () => {
      const mockDrawingsConfigServiceWithDelegation = MockService(DrawingsConfigService, {
        delegateScaleChangeHandling: true,
      });
      TestBed.overrideProvider(DrawingsConfigService, { useValue: mockDrawingsConfigServiceWithDelegation });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      actions$ = hot('-a', {
        a: scaleChange({
          newScale: mockScale,
          drawing: mockDrawing,
          scaleMultiplier: mockScaleMultiplier,
        }),
      });

      expect(drawingsEffects.scaleChange$).toBeObservable(
        hot('-a', {
          a: DrawingsEvents.externalScaleChangeRequested({
            newScale: mockScale,
            drawing: mockDrawing,
            scaleMultiplierRatio: mockScaleMultiplier,
          }),
        })
      );

      expect(drawingsEffects.scaleChange$).toSatisfyOnFlush(() => {
        expect(drawingsFacade.editDrawingScale).not.toHaveBeenCalled();
        expect(annotationsApi.updateAnnotationsScale).not.toHaveBeenCalled();
      });
    });

    it('when delegateScaleChangeHandling is false and conditions are valid, it should call facade and api methods', () => {
      const mockDrawingsConfigServiceWithoutDelegation = MockService(DrawingsConfigService, {
        delegateScaleChangeHandling: false,
      });
      TestBed.overrideProvider(DrawingsConfigService, { useValue: mockDrawingsConfigServiceWithoutDelegation });

      const drawingsEffects = TestBed.inject(DrawingsEffects);
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const annotationsApi = TestBed.inject(AnnotationsApi);

      actions$ = hot('-a', {
        a: scaleChange({
          newScale: mockScale,
          drawing: mockDrawing,
          scaleMultiplier: mockScaleMultiplier,
        }),
      });

      expect(drawingsEffects.scaleChange$).toBeObservable(hot('-'));

      expect(drawingsEffects.scaleChange$).toSatisfyOnFlush(() => {
        expect(drawingsFacade.editDrawingScale).toHaveBeenCalledWith(mockDrawing.id, mockScale, mockDrawing.scaleId);
        expect(annotationsApi.updateAnnotationsScale).toHaveBeenCalledWith(mockDrawing.id, mockScaleMultiplier);
      });
    });

    it('when delegateScaleChangeHandling is false, should call only facade.editDrawingScale and not updateAnnotationsScale if scaleMultiplier is 1', () => {
      const invalidScaleMultiplier = 1;

      const mockDrawingsConfigServiceWithoutDelegation = MockService(DrawingsConfigService, {
        delegateScaleChangeHandling: false,
      });
      TestBed.overrideProvider(DrawingsConfigService, { useValue: mockDrawingsConfigServiceWithoutDelegation });

      const drawingsEffects = TestBed.inject(DrawingsEffects);
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const annotationsApi = TestBed.inject(AnnotationsApi);

      actions$ = hot('-a', {
        a: scaleChange({
          newScale: mockScale,
          drawing: mockDrawing,
          scaleMultiplier: invalidScaleMultiplier,
        }),
      });

      expect(drawingsEffects.scaleChange$).toBeObservable(hot('-'));
      expect(drawingsEffects.scaleChange$).toSatisfyOnFlush(() => {
        expect(drawingsFacade.editDrawingScale).toHaveBeenCalledWith(mockDrawing.id, mockScale, mockDrawing.scaleId);
        expect(annotationsApi.updateAnnotationsScale).not.toHaveBeenCalled();
      });
    });

    it('when delegateScaleChangeHandling is false, should call only facade.editDrawingScale and not updateAnnotationsScale if scaleMultiplier is Infinity', () => {
      jest.clearAllMocks();
      const infiniteScaleMultiplier = Infinity;

      const mockDrawingsConfigServiceWithoutDelegation = MockService(DrawingsConfigService, {
        delegateScaleChangeHandling: false,
      });
      TestBed.overrideProvider(DrawingsConfigService, { useValue: mockDrawingsConfigServiceWithoutDelegation });

      const drawingsEffects = TestBed.inject(DrawingsEffects);
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const annotationsApi = TestBed.inject(AnnotationsApi);

      actions$ = hot('-a', {
        a: scaleChange({
          newScale: mockScale,
          drawing: mockDrawing,
          scaleMultiplier: infiniteScaleMultiplier,
        }),
      });

      expect(drawingsEffects.scaleChange$).toBeObservable(hot('-'));
      expect(drawingsEffects.scaleChange$).toSatisfyOnFlush(() => {
        expect(drawingsFacade.editDrawingScale).toHaveBeenCalledWith(mockDrawing.id, mockScale, mockDrawing.scaleId);
        expect(annotationsApi.updateAnnotationsScale).not.toHaveBeenCalled();
      });
    });

    it('when delegateScaleChangeHandling is false, should call only facade.editDrawingScale and not updateAnnotationsScale if newScale type is NoScale', () => {
      jest.clearAllMocks();
      const noScaleType = { ...mockScale, scaleType: ScaleType.NoScale };

      const mockDrawingsConfigServiceWithoutDelegation = MockService(DrawingsConfigService, {
        delegateScaleChangeHandling: false,
      });
      TestBed.overrideProvider(DrawingsConfigService, { useValue: mockDrawingsConfigServiceWithoutDelegation });

      const drawingsEffects = TestBed.inject(DrawingsEffects);
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const annotationsApi = TestBed.inject(AnnotationsApi);

      actions$ = hot('-a', {
        a: scaleChange({
          newScale: noScaleType,
          drawing: mockDrawing,
          scaleMultiplier: mockScaleMultiplier,
        }),
      });

      expect(drawingsEffects.scaleChange$).toBeObservable(hot('-'));
      expect(drawingsEffects.scaleChange$).toSatisfyOnFlush(() => {
        expect(drawingsFacade.editDrawingScale).toHaveBeenCalledWith(mockDrawing.id, noScaleType, mockDrawing.scaleId);
        expect(annotationsApi.updateAnnotationsScale).not.toHaveBeenCalled();
      });
    });

    it('when delegateScaleChangeHandling is false, should call only facade.editDrawingScale and not updateAnnotationsScale if drawing.scale.scaleType is NoScale', () => {
      jest.clearAllMocks();
      const drawingWithNoScale = {
        ...mockDrawing,
        scale: { ...mockDrawing.scale, scaleType: ScaleType.NoScale },
      } as Drawing;

      const mockDrawingsConfigServiceWithoutDelegation = MockService(DrawingsConfigService, {
        delegateScaleChangeHandling: false,
      });
      TestBed.overrideProvider(DrawingsConfigService, { useValue: mockDrawingsConfigServiceWithoutDelegation });

      const drawingsEffects = TestBed.inject(DrawingsEffects);
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const annotationsApi = TestBed.inject(AnnotationsApi);

      actions$ = hot('-a', {
        a: scaleChange({
          newScale: mockScale,
          drawing: drawingWithNoScale,
          scaleMultiplier: mockScaleMultiplier,
        }),
      });

      expect(drawingsEffects.scaleChange$).toBeObservable(hot('-'));
      expect(drawingsEffects.scaleChange$).toSatisfyOnFlush(() => {
        expect(drawingsFacade.editDrawingScale).toHaveBeenCalledWith(
          drawingWithNoScale.id,
          mockScale,
          drawingWithNoScale.scaleId
        );
        expect(annotationsApi.updateAnnotationsScale).not.toHaveBeenCalled();
      });
    });

    it('when delegateScaleChangeHandling is false, should not call any service methods if newScale is null', () => {
      const mockDrawingsConfigServiceWithoutDelegation = MockService(DrawingsConfigService, {
        delegateScaleChangeHandling: false,
      });
      TestBed.overrideProvider(DrawingsConfigService, { useValue: mockDrawingsConfigServiceWithoutDelegation });

      const drawingsEffects = TestBed.inject(DrawingsEffects);
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const annotationsApi = TestBed.inject(AnnotationsApi);

      actions$ = hot('-a', {
        a: scaleChange({
          newScale: null as any,
          drawing: mockDrawing,
          scaleMultiplier: mockScaleMultiplier,
        }),
      });

      expect(drawingsEffects.scaleChange$).toBeObservable(hot('-'));
      expect(drawingsEffects.scaleChange$).toSatisfyOnFlush(() => {
        expect(drawingsFacade.editDrawingScale).not.toHaveBeenCalled();
        expect(annotationsApi.updateAnnotationsScale).not.toHaveBeenCalled();
      });
    });

    it('when delegateScaleChangeHandling is false, should not call any service methods if drawing is null', () => {
      const mockDrawingsConfigServiceWithoutDelegation = MockService(DrawingsConfigService, {
        delegateScaleChangeHandling: false,
      });
      TestBed.overrideProvider(DrawingsConfigService, { useValue: mockDrawingsConfigServiceWithoutDelegation });

      const drawingsEffects = TestBed.inject(DrawingsEffects);
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const annotationsApi = TestBed.inject(AnnotationsApi);

      actions$ = hot('-a', {
        a: scaleChange({
          newScale: mockScale,
          drawing: null as any,
          scaleMultiplier: mockScaleMultiplier,
        }),
      });

      expect(drawingsEffects.scaleChange$).toBeObservable(hot('-'));
      expect(drawingsEffects.scaleChange$).toSatisfyOnFlush(() => {
        expect(drawingsFacade.editDrawingScale).not.toHaveBeenCalled();
        expect(annotationsApi.updateAnnotationsScale).not.toHaveBeenCalled();
      });
    });
  });
});
