import { HttpClientTestingModule } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  DocumentToConvert,
  Drawing,
  DrawingOverlay,
  DrawingsSelectionOptions,
  FILE_TYPE,
  FOLDER_TYPE,
  Legend,
  RunScaleDetectionOption,
  TransformMatrix,
} from '@hcworkspace/shared/estimating/drawings/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store, StoreModule } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, NEVER, Observable, of, ReplaySubject, Subject, throwError } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { DrawingsService } from '../services/drawings.service';
import { IsometricScalesService } from '../services/isometric-scales.service';
import { TrimbleConversionService } from '../services/trimble-conversion.service';
import { NotificationsDotnetCoreService } from '../services/notifications-dotnet-core.service';
import {
  beginConversion,
  beginConversionError,
  beginConversionSuccess,
  convertDrawingError,
  convertDrawingSuccess,
  createDrawingVersion,
  createDrawingVersionError,
  createDrawingVersionSuccess,
  deleteDrawing,
  deleteDrawingOverlay,
  deleteDrawingOverlayError,
  deleteDrawingOverlaySuccess,
  deleteDrawings,
  deleteDrawingsError,
  deleteDrawingsSuccess,
  deleteDrawingSuccess,
  drawingCreated,
  drawingsLoaded,
  drawingsLoadError,
  editDrawingMatrix,
  editDrawingMatrixError,
  editDrawingMatrixSuccess,
  editDrawingName,
  editDrawingNameError,
  editDrawingOrder,
  editDrawingOrderError,
  editDrawingOrderSuccess,
  editDrawingRotation,
  editDrawingRotationError,
  editDrawingRotationSuccess,
  editDrawingScale,
  editDrawingScaleError,
  editDrawingScaleSuccess,
  editDrawingStatus,
  editDrawingStatusError,
  editDrawingVersionText,
  editDrawingVersionTextError,
  editMultipleDrawingsScale,
  editMultipleDrawingsScaleError,
  editMultipleDrawingsScaleSuccess,
  getDrawingOverlays,
  getDrawingOverlaysError,
  getDrawingsWithAnnotations,
  getDrawingsWithAnnotationsError,
  getDrawingsWithAnnotationsSuccess,
  loadDrawings,
  lowPriorityRefreshDrawings,
  nextDrawing,
  nextDrawingSuccess,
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
  selectDrawing,
  setCurrentDrawingsSelection,
  setScaleDetectionVerified,
  setScaleDetectionVerifiedError,
  setScaleDetectionVerifiedSuccess,
  updateCustomerForDrawingsOfEstimate,
  updateCustomerForDrawingsOfEstimateError,
  updateCustomerForDrawingsOfEstimateSuccess,
  updateDrawingOverlay,
  updateDrawingOverlayError,
} from './drawings.actions';
import { DrawingsEffects } from './drawings.effects';
import { DrawingsFacade } from './drawings.facade';
import { TrimbleConversionPageReviewer } from '../services/trimble-conversion.page-reviewer';

describe('DrawingsEffects', () => {
  let actions$: Observable<any>;

  let drawingsService: DrawingsService;
  let trimbleConversionService: TrimbleConversionService;
  let trimbleConversionPageReviewer: TrimbleConversionPageReviewer;
  let notificationsDotnetCoreService: NotificationsDotnetCoreService;
  let stateService: StateService;
  let isometricScaleService: IsometricScalesService;
  let spyResult: any;
  let drawingsFacade: DrawingsFacade;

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
      selectedId$: EMPTY,
      drawingOverlays$: of([]),
    });

    stateService = MockService(StateService);
    stateService.selectedEstimateId$ = of('estimate-id');
    stateService.isNoDrawingRequired$ = of(true);

    drawingsService = MockService(DrawingsService);
    const toastService = MockService(ToastService);

    trimbleConversionService = MockService(TrimbleConversionService);
    spyOnAllFunctions(trimbleConversionService);

    trimbleConversionPageReviewer = MockService(TrimbleConversionPageReviewer);
    spyOnAllFunctions(trimbleConversionPageReviewer);

    notificationsDotnetCoreService = MockService(NotificationsDotnetCoreService, {
      drawingCreated$: NEVER,
      conversionError$: NEVER,
      drawingDetectedScaleSet$: NEVER,
      conversionNewPageToReview$: NEVER,
    });
    spyOnAllFunctions(notificationsDotnetCoreService);

    isometricScaleService = <any>{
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

    spyOn(isometricScaleService, 'getIsoScale').and.callFake(() => spyResult.IsometricScaleService.getIsoScale);
    spyOn(isometricScaleService, 'getIsoMetricScale').and.callFake(
      () => spyResult.IsometricScaleService.getIsoMetricScale
    );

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
        { provide: ToastService, useValue: toastService },
        { provide: TrimbleConversionService, useValue: trimbleConversionService },
        { provide: TrimbleConversionPageReviewer, useValue: trimbleConversionPageReviewer },
        { provide: NotificationsDotnetCoreService, useValue: notificationsDotnetCoreService },
        { provide: StateService, useValue: stateService },
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: IsometricScalesService, useValue: isometricScaleService },
      ],
    });
  });

  describe('ngrxOnInitEffects', () => {
    it('should start notifications connection', () => {
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      drawingsEffects.ngrxOnInitEffects();
      expect(notificationsDotnetCoreService.startConnection).toHaveBeenCalled();
    });

    describe('drawingCreated$', () => {
      it('should dispatch drawingCreated', () => {
        const drawingCreatedSubject = new Subject<{
          drawingId: string;
          estimateId: string;
          isFileConverted: boolean;
        }>();
        notificationsDotnetCoreService.drawingCreated$ = drawingCreatedSubject.asObservable();
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');

        const drawingsEffects = TestBed.inject(DrawingsEffects);
        drawingsEffects.ngrxOnInitEffects();

        expect(mockStore.dispatch).not.toHaveBeenCalled();

        drawingCreatedSubject.next({ drawingId: 'did1', estimateId: 'eid1', isFileConverted: false });
        expect(mockStore.dispatch).toHaveBeenCalledWith(
          drawingCreated({ drawingId: 'did1', estimateId: 'eid1', isFileConverted: false })
        );

        drawingCreatedSubject.next({ drawingId: 'did2', estimateId: 'eid2', isFileConverted: true });
        expect(mockStore.dispatch).toHaveBeenCalledWith(
          drawingCreated({ drawingId: 'did2', estimateId: 'eid2', isFileConverted: true })
        );
      });
    });

    describe('conversionError$', () => {
      it('should dispatch convertDrawingError', () => {
        const conversionErrorSubject = new Subject<{ drawingId: string; estimateId: string }>();
        notificationsDotnetCoreService.conversionError$ = conversionErrorSubject.asObservable();
        const mockStore = TestBed.inject(Store);
        mockStore.dispatch = jasmine.createSpy('dispatch');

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
        mockStore.dispatch = jasmine.createSpy('dispatch');

        stateService.selectedEstimateId$ = of('eid1');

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
        mockStore.dispatch = jasmine.createSpy('dispatch');

        stateService.selectedEstimateId$ = of('currentEstimateId');

        const drawingsEffects = TestBed.inject(DrawingsEffects);
        drawingsEffects.ngrxOnInitEffects();
        expect(mockStore.dispatch).not.toHaveBeenCalled();

        drawingDetectedScaleSetSubject.next({ drawingId: 'did1', estimateId: 'another-estimateId' });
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

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      stateService.isNoDrawingRequired$ = of(false);

      const emissions = [];
      subject.loadDrawings$.subscribe((v) => emissions.push(v));
      expect(emissions).toEqual([
        drawingsLoaded({ drawings: <any>jasmine.arrayContaining([
            { id: 'A', isDigitalDrawing: false },
            { id: 'B', isDigitalDrawing: false },
          ]) }),
      ]);
    });

    it('refreshDrawings - should return a refresh drawings success action with a payload of drawings for the specified id', () => {
      actions$ = of(refreshDrawings({ estimateId: 'estimate-id' }));

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      drawingsService.getDrawingsForEstimate = () => <any>of([{ id: 'A' }, { id: 'B' }]);

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      stateService.isNoDrawingRequired$ = of(true);

      const emissions = [];
      subject.loadDrawings$.subscribe((v) => emissions.push(v));
      expect(emissions).toEqual([
        refreshDrawingsSuccess({ drawings: <any>jasmine.arrayContaining([
            { id: 'A', isDigitalDrawing: false },
            { id: 'B', isDigitalDrawing: false },
          ]) }),
      ]);
    });

    it('should append the no drawing placeholder', () => {
      actions$ = of(loadDrawings({ estimateId: 'estimate-id' }));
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
        drawingsLoaded({ drawings: <any>jasmine.arrayContaining([
            {
              id: 'estimate-id',
              estimateId: 'estimate-id',
              name: translocoService.translate('ticksheet.noDrawing'),
              imagePath: 'data:image/svg+xml;utf8,%3Csvg xmlns="http://www.w3.org/2000/svg"%3E%3C/svg%3E',
              isDigitalDrawing: false,

              order: 1000000,
            },
          ]) }),
      ]);
    });

    it('should handle errors by returning a drawings load error action and notify the user', () => {
      actions$ = hot('-a-|', { a: loadDrawings({ estimateId: 'estimate-id' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      drawingsServiceStub.getDrawingsForEstimate = () => throwError('error loading drawings');

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => {});

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.loadDrawings$).toBeObservable(
        hot('-a-|', { a: drawingsLoadError({ error: 'error loading drawings' }) })
      );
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

      actionsSubject.next(lowPriorityRefreshDrawings({ estimateId: estimateId }));

      tick(4000);

      expect(emittedAction).toEqual(refreshDrawings({ estimateId: estimateId }));
    }));
  });

  describe('updateCustomerForDrawingsOfEstimate$', () => {
    it('should emit success if successfully updates customer for drawings of given estimate', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateCustomerForDrawingsOfEstimate').and.returnValue(
        cold('-a|', { a: { drawingsUpdatedCount: 1 } })
      );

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
      spyOn(drawingsServiceStub, 'updateCustomerForDrawingsOfEstimate').and.returnValue(cold('-#', {}, '😢'));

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
      spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').and.returnValue(cold('a|', {}));
      spyOn(drawingsServiceStub, 'saveDrawingOverlay').and.returnValue(cold('a|', {}));
      spyOn(drawingsServiceStub, 'swapDrawingOverlay').and.returnValue(cold('-a|', { a: [{ id: 'abc123' }] }));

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
        spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').and.returnValue(cold('a|', {}));
        spyOn(drawingsServiceStub, 'saveDrawingOverlay').and.returnValue(cold('a|', {}));
        spyOn(drawingsServiceStub, 'swapDrawingOverlay').and.returnValue(cold('-a|', { a: [{ id: 'abc123' }] }));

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
        spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').and.returnValue(cold('-#', {}, '😢'));
        spyOn(drawingsServiceStub, 'saveDrawingOverlay').and.returnValue(cold('a|', {}));
        spyOn(drawingsServiceStub, 'swapDrawingOverlay').and.returnValue(cold('-a|', { a: [{ id: 'abc123' }] }));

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
      spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').and.returnValue(cold('a|', {}));
      spyOn(drawingsServiceStub, 'saveDrawingOverlay').and.returnValue(cold('-#', {}, '😢'));
      spyOn(drawingsServiceStub, 'swapDrawingOverlay').and.returnValue(cold('-a|', { a: [{ id: 'abc123' }] }));

      actions$ = hot('-a', { a: saveAndSwapDrawingOverlay({ overlay: mockOverlay }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
        hot('--a', { a: saveAndSwapDrawingOverlayError({ error: '😢' }) })
      );
    });

    it('should emit error if it fails to swap the drawing ids', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').and.returnValue(cold('a|', {}));
      spyOn(drawingsServiceStub, 'saveDrawingOverlay').and.returnValue(cold('a|', {}));
      spyOn(drawingsServiceStub, 'swapDrawingOverlay').and.returnValue(cold('-#', {}, '😢'));

      actions$ = hot('-a', { a: saveAndSwapDrawingOverlay({ overlay: mockOverlay }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
        hot('--a', { a: saveAndSwapDrawingOverlayError({ error: '😢' }) })
      );
    });
  });

  describe('saveDocumentToConvert$', () => {
    it('should dispatch beginConversion on success', () => {
      spyOn(drawingsService, 'saveDocumentToConvert').and.callFake(() => {
        return of({} as DocumentToConvert);
      });

      const documentToConvert: DocumentToConvert = {
        estimateId: 'estimate-id',
        documentId: 'document-id',
        connectFileId: 'connect-file-id',
        scaleId: 'scale-id',
        runScaleDetectionOption: RunScaleDetectionOption.No,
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
      spyOn(drawingsService, 'saveDocumentToConvert').and.returnValue(cold('#', {}, 'sad thing'));
      const documentToConvert: DocumentToConvert = {
        estimateId: 'estimate-id',
        documentId: 'document-id',
        connectFileId: 'connect-file-id',
        scaleId: 'scale-id',
        runScaleDetectionOption: RunScaleDetectionOption.No,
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
      (trimbleConversionService.begin as jasmine.Spy).and.returnValue(of({}));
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
      (trimbleConversionService.begin as jasmine.Spy).and.returnValue(cold('#', {}, 'sad thing'));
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
      (trimbleConversionService.begin as jasmine.Spy).and.returnValue(of({}));
      actions$ = hot('-a-|', {
        a: drawingCreated({ drawingId: 'drawing-id', estimateId: 'not-estimate-id', isFileConverted: false }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(hot('---|'));
    });

    it('should only dispatch lowPriorityRefreshDrawings if estimate is the same and file is not converted', () => {
      (trimbleConversionService.begin as jasmine.Spy).and.returnValue(of({}));
      actions$ = hot('-a-|', {
        a: drawingCreated({ drawingId: 'drawing-id', estimateId: 'estimate-id', isFileConverted: false }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(
        hot('-a-|', {
          a: lowPriorityRefreshDrawings({ estimateId: 'estimate-id' }),
        })
      );
    });

    it('should only dispatch convertDrawingSuccess if estimate is different and file is converted', () => {
      (trimbleConversionService.begin as jasmine.Spy).and.returnValue(of({}));
      actions$ = hot('-a-|', {
        a: drawingCreated({ drawingId: 'drawing-id', estimateId: 'not-estimate-id', isFileConverted: true }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(
        hot('-a-|', {
          a: convertDrawingSuccess({ convertId: null }),
        })
      );
    });

    it('should show a toast error if action is type convertDrawingError', () => {
      actions$ = hot('a', { a: convertDrawingError(<any>{ filename: 'test' }) });

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.convertDrawingError$.subscribe();
      getTestScheduler().flush();

      expect(toastService.error).toHaveBeenCalled();
    });

    it('should dispatch both lowPriorityRefreshDrawings and convertDrawingSuccess if estimate is the same and file is converted', () => {
      (trimbleConversionService.begin as jasmine.Spy).and.returnValue(of({}));
      actions$ = hot('-a---|', {
        a: drawingCreated({ drawingId: 'drawing-id', estimateId: 'estimate-id', isFileConverted: true }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(
        hot('-(ab)|', {
          a: lowPriorityRefreshDrawings({ estimateId: 'estimate-id' }),
          b: convertDrawingSuccess({ convertId: null }),
        })
      );
    });
  });

  describe('deleteDrawing', () => {
    it('should call the service to delete the drawing', () => {
      actions$ = hot('a', { a: deleteDrawing({ drawingId: 'drawing-id' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const drawingServiceSpy = spyOn(drawingsServiceStub, 'deleteDrawing').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.deleteDrawing$.subscribe();
      getTestScheduler().flush();

      expect(drawingServiceSpy).toHaveBeenCalledWith('drawing-id');
    });

    it('should emit a deleteDrawingSuccess action on success', () => {
      actions$ = hot('a', { a: deleteDrawing({ drawingId: 'drawing-id' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawing').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.deleteDrawing$).toBeObservable(hot('a', { a: deleteDrawingSuccess({ drawingId: 'drawing-id' }) }));
    });

    it('should call the toast service on failure', () => {
      const store = TestBed.inject(MockStore);
      store.setState({ drawings: { activeEstimateId: 'estimate-id' } });

      actions$ = of(deleteDrawing({ drawingId: 'drawing-id' }));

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

    it('should generate deleteDrawingsError on failure', () => {
      const store = TestBed.inject(MockStore);

      actions$ = of(deleteDrawing({ drawingId: 'drawing-id' }));
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawing').and.returnValue(throwError('error'));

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
    it('should call the service to delete the drawings', () => {
      actions$ = hot('a', { a: deleteDrawings({ drawingIds: ['drawing-id'] }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const drawingServiceSpy = spyOn(drawingsServiceStub, 'deleteDrawings').and.returnValue(of(['drawing-id']));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.deleteDrawings$.subscribe();
      getTestScheduler().flush();

      expect(drawingServiceSpy).toHaveBeenCalledWith(['drawing-id']);
    });

    it('should emit a deleteDrawingsSuccess action on success', () => {
      actions$ = hot('a', { a: deleteDrawings({ drawingIds: ['drawing-id'] }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawings').and.returnValue(of(['drawing-id']));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.deleteDrawings$).toBeObservable(
        hot('a', { a: deleteDrawingsSuccess({ drawingIds: ['drawing-id'] }) })
      );
    });

    it('should call the toast service on failure', () => {
      const store = TestBed.inject(MockStore);
      store.setState({ drawings: { activeEstimateId: 'estimate-id' } });

      actions$ = of(deleteDrawings({ drawingIds: ['drawing-id'] }));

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
      actions$ = hot('a', { a: editDrawingName({ drawingId: 'drawingId', newName: 'new name', oldName: 'old name' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingName').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.editDrawingName$.subscribe();
      getTestScheduler().flush();

      expect(updateSpy).toHaveBeenCalledWith('drawingId', 'new name');
    });

    it('should return a RevertDrawingName action on error', () => {
      actions$ = hot('a', { a: editDrawingName({ drawingId: 'drawingId', newName: 'new name', oldName: 'old name' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingName').and.returnValue(cold('#|', 'error'));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingName$).toBeObservable(
        hot('a', { a: editDrawingNameError({ drawingId: 'drawingId', oldName: 'old name' }) })
      );
    });

    it('should call the toast service on failure', () => {
      actions$ = hot('a', {
        a: editDrawingName({ drawingId: 'drawing-id', newName: 'new name', oldName: 'old name' }),
      });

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
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingVersionText').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.editDrawingVersionText$.subscribe();
      getTestScheduler().flush();

      expect(updateSpy).toHaveBeenCalledWith('drawingId', 'new versionText');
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
      spyOn(drawingsServiceStub, 'updateDrawingVersionText').and.returnValue(cold('#|', 'error'));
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
      spyOn(drawingsServiceStub, 'updateDrawingVersionText').and.returnValue(cold('#|', 'error'));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastServiceStub, 'error').and.callThrough();

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.editDrawingVersionText$.subscribe(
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
      actions$ = hot('a', { a: editDrawingOrder({ id: 'drawing-a', newValue: 2, oldValue: 1 }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingOrder').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingOrder$).toBeObservable(hot('a', { a: editDrawingOrderSuccess() }));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', 2);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', () => {
      actions$ = hot('a', { a: editDrawingOrder({ id: 'drawing-a', newValue: 2, oldValue: 1 }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingOrder').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editDrawingOrder$).toBeObservable(
        hot('a', { a: editDrawingOrderError({ id: 'drawing-a', oldValue: 1 }) })
      );
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editDrawingScale$', () => {
    it('it should call the drawings service to update the scale with the correct values', () => {
      actions$ = hot('a', {
        a: editDrawingScale({ drawingId: 'drawing-a', newScale: <Scale>{ id: '2' }, oldScaleId: '1' }),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingFullScale').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingScale$).toBeObservable(hot('a', { a: editDrawingScaleSuccess() }));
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
        a: editDrawingScale({ drawingId: 'drawing-a', newScale: scaleInfo, oldScaleId: '1' }),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingFullScale').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingScale$).toBeObservable(hot('a', { a: editDrawingScaleSuccess() }));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', scaleInfo);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', () => {
      actions$ = hot('a', {
        a: editDrawingScale({
          drawingId: 'drawing-a',
          newScale: <Scale>{ id: '2', name: 'new scale' },
          oldScaleId: '1',
        }),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingFullScale').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editDrawingScale$).toBeObservable(
        hot('a', { a: editDrawingScaleError({ drawingId: 'drawing-a', oldScaleId: '1' }) })
      );
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('it should show a toast error when an error occurs. The error should include the scale name', () => {
      actions$ = hot('a', {
        a: editDrawingScale({
          drawingId: 'drawing-a',
          newScale: <Scale>{ id: '2', name: 'new scale' },
          oldScaleId: '1',
        }),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingFullScale').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editDrawingScale$).toBeObservable(
        hot('a', { a: editDrawingScaleError({ drawingId: 'drawing-a', oldScaleId: '1' }) })
      );
      expect(toastSpy).toHaveBeenCalledWith('drawings.editDrawingScalenew scale');
    });
  });

  describe('updateDrawingAIScaleDetectionStatus$', () => {
    it('it should call the drawings service to update the ai scale detection verified status', () => {
      actions$ = hot('a', {
        a: setScaleDetectionVerified({ drawingId: 'drawing-a', status: true }),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingAIScaleDetectionStatus').and.returnValue(
        cold('a|', {})
      );
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.updateDrawingAIScaleDetectionStatus$).toBeObservable(
        hot('a', { a: setScaleDetectionVerifiedSuccess() })
      );
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', true);
    });

    it('it should call the toast service when an error occurs and emit an error action', () => {
      actions$ = hot('a', {
        a: setScaleDetectionVerified({ drawingId: 'drawing-a', status: true }),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingAIScaleDetectionStatus').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.updateDrawingAIScaleDetectionStatus$).toBeObservable(
        hot('a', { a: setScaleDetectionVerifiedError() })
      );
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editMultipleDrawingsScale$', () => {
    it('should call the drawings service with drawing ids and scale and return success action', () => {
      actions$ = hot('a', { a: editMultipleDrawingsScale({ drawingIds: ['d1', 'd2'], newScale: <Scale>{ id: '2' } }) });
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const editScaleSpy = spyOn(drawingsServiceStub, 'updateMultipleDrawingsFullScale').and.returnValue(
        cold('a|', {})
      );
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editMultipleDrawingsScale$).toBeObservable(hot('a', { a: editMultipleDrawingsScaleSuccess() }));
      expect(editScaleSpy).toHaveBeenCalledWith(['d1', 'd2'] as string[], { id: '2' } as Scale);
    });

    it('should call the drawings service with drawing ids and scale and return error action when the service fails', () => {
      actions$ = hot('a', { a: editMultipleDrawingsScale({ drawingIds: ['d1', 'd2'], newScale: <Scale>{ id: '2' } }) });
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const editScaleSpy = spyOn(drawingsServiceStub, 'updateMultipleDrawingsFullScale').and.returnValue(
        throwError('')
      );
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editMultipleDrawingsScale$).toBeObservable(hot('a', { a: editMultipleDrawingsScaleError() }));
      expect(editScaleSpy).toHaveBeenCalledWith(['d1', 'd2'] as string[], { id: '2' } as Scale);
    });
  });

  describe('editDrawingRotation$', () => {
    it('it should call the drawings service to update the rotation with the correct values', () => {
      actions$ = hot('a', { a: editDrawingRotation({ drawingId: 'drawing-a', newRotation: 2, oldRotation: 1 }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingRotation').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingRotation$).toBeObservable(hot('a', { a: editDrawingRotationSuccess() }));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', 2);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', () => {
      actions$ = hot('a', { a: editDrawingRotation({ drawingId: 'drawing-a', newRotation: 2, oldRotation: 1 }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingRotation').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editDrawingRotation$).toBeObservable(
        hot('a', { a: editDrawingRotationError({ drawingId: 'drawing-a', oldRotation: 1 }) })
      );
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editDrawingMatrix$', () => {
    it('it should call the drawings service to update the matrix', () => {
      actions$ = hot('a', {
        a: editDrawingMatrix({
          drawingId: 'drawing-a',
          matrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        }),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingMatrix').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      const expected = hot('a', {
        a: editDrawingMatrixSuccess({
          drawingId: 'drawing-a',
          matrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        }),
      });

      expect(subject.editDrawingMatrix$).toBeObservable(expected);
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 });
    });

    it('it should call the toast service when an error occurs and emit an error action', () => {
      actions$ = hot('a', {
        a: editDrawingMatrix({
          drawingId: 'drawing-a',
          matrix: <TransformMatrix>{ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        }),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingMatrix').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editDrawingMatrix$).toBeObservable(hot('a', { a: editDrawingMatrixError({ error: 'error' }) }));
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveCalibratedDrawingScales$', () => {
    it('should call updateDrawingFullScale()', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const scaleStub: Scale = <Scale>{ id: 'abc123', drawingId: 'drawing-id' };
      const saveSpy = spyOn(drawingService, 'updateDrawingFullScale').and.returnValue(cold('a|', {}));
      actions$ = hot('a', { a: saveCalibratedDrawingScale({ calibratedScale: scaleStub }) });
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.saveCalibratedDrawingScale$.subscribe();
      getTestScheduler().flush();

      expect(saveSpy).toHaveBeenCalledWith('drawing-id', scaleStub);
      expect(subject.saveCalibratedDrawingScale$).toBeObservable(hot('-'));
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
      spyOn(drawingsService, 'saveLegend').and.callFake(() => {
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
      spyOn(drawingsService, 'saveLegend').and.returnValue(cold('#', {}, '😢'));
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
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingStatus').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.editDrawingStatus$.subscribe();
      getTestScheduler().flush();

      expect(updateSpy).toHaveBeenCalledWith('drawingId', 1);
    });

    it('should return a RevertDrawingStatus action on error', () => {
      actions$ = hot('a', { a: editDrawingStatus({ drawingId: 'drawingId', newStatus: 1, oldStatus: 2 }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingStatus').and.returnValue(cold('#|', 'error'));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingStatus$).toBeObservable(
        hot('a', { a: editDrawingStatusError({ drawingId: 'drawingId', oldStatus: 2 }) })
      );
    });

    it('should call the toast service on failure', () => {
      actions$ = hot('a', { a: editDrawingStatus({ drawingId: 'drawing-id', newStatus: 1, oldStatus: 2 }) });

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

      actions$ = hot('a', { a: getDrawingsWithAnnotations({ estimateId: 'estimateId' }) });

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);

      const serviceSpy = spyOn(drawingsService, 'getDrawingsWithAnnotations').and.returnValue(
        of(mockDrawingIdsHasAnnotations)
      );

      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(effects.getDrawingsWithAnnotations$).toBeObservable(
        hot('a', { a: getDrawingsWithAnnotationsSuccess({ drawingIds: mockDrawingIdsHasAnnotations }) })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call getDrawingsWithAnnotations() method and dispatch getDrawingsWithAnnotationsError when the service errors', () => {
      actions$ = hot('a', { a: getDrawingsWithAnnotations({ estimateId: 'estimateId' }) });
      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);

      const serviceSpy = spyOn(drawingsService, 'getDrawingsWithAnnotations').and.returnValue(
        throwError('Load drawing Ids error')
      );
      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(effects.getDrawingsWithAnnotations$).toBeObservable(hot('a', { a: getDrawingsWithAnnotationsError() }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('createDrawingVersion$', () => {
    it('should call createDrawingVersion and dispatch createDrawingVersionSuccess() and loadDrawings() actions when service result is valid', () => {
      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      const swapDrawingsResult = [{ id: 'orig_123456' }, { id: 'rev_123456' }];
      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const serviceSpy = spyOn(drawingsService, 'createDrawingVersion').and.returnValue(of(swapDrawingsResult));

      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const mockLoadDrawingAction = loadDrawings({ estimateId: 'estimate-id' });

      actions$ = hot('a', {
        a: createDrawingVersion({
          originalDrawingId: 'orig_id',
          revisedDrawingId: 'rev_id',
          revisedDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        }),
      });

      expect(effects.createDrawingVersion$).toBeObservable(
        hot('a', {
          a: createDrawingVersionSuccess({
            activeVersionId: 'orig_id',
            inactiveVersionId: 'rev_id',
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledWith('orig_id', 'rev_id', {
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

    it('should call createDrawingVersion() method and dispatch swapDrawingsError when the service errors', () => {
      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const serviceSpy = spyOn(drawingsService, 'createDrawingVersion').and.returnValue(
        throwError('swap drawing error')
      );
      actions$ = hot('a', {
        a: createDrawingVersion({
          originalDrawingId: 'orig_id',
          revisedDrawingId: 'rev_id',
          revisedDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        }),
      });

      expect(effects.createDrawingVersion$).toBeObservable(hot('a', { a: createDrawingVersionError() }));

      expect(serviceSpy).toHaveBeenCalledWith('orig_id', 'rev_id', {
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
    it('should dispatch restoreDrawingSuccess on success', () => {
      spyOn(drawingsService, 'restoreDrawing').and.callFake(() => {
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

    it('should dispatch restoreDrawingError on error', () => {
      spyOn(drawingsService, 'restoreDrawing').and.returnValue(cold('#', {}, '😢'));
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
    it('should call saveDrawingOverlay()', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const saveSpy = spyOn(drawingService, 'saveDrawingOverlay').and.returnValue(cold('a|', {}));
      actions$ = hot('a', { a: saveDrawingOverlay({ overlay: mockOverlay }) });
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.saveDrawingOverlay$.subscribe();
      getTestScheduler().flush();

      expect(saveSpy).toHaveBeenCalledWith(mockOverlay);
      expect(subject.saveDrawingOverlay$).toBeObservable(hot('-'));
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
    it('should call patchDrawingOverlay()', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: Partial<DrawingOverlay> = <Partial<DrawingOverlay>>{
        initialDrawingMatrix: {},
        revisedDrawingMatrix: {},
        id: 'abc123',
      };
      const realignSpy = spyOn(drawingService, 'patchDrawingOverlay').and.returnValue(cold('a|', {}));
      actions$ = hot('a', { a: realignDrawingOverlay({ overlay: mockOverlay }) });
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.realignDrawingOverlay$.subscribe();
      getTestScheduler().flush();

      expect(realignSpy).toHaveBeenCalledWith(mockOverlay, 'abc123');
      expect(subject.realignDrawingOverlay$).toBeObservable(hot('-'));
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
    it('should call replaceDrawingOverlay()', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const saveSpy = spyOn(drawingService, 'replaceDrawingOverlay').and.returnValue(cold('a|', {}));
      actions$ = hot('a', { a: replaceDrawingOverlay({ overlay: mockOverlay }) });
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.replaceDrawingOverlay$.subscribe();
      getTestScheduler().flush();

      expect(saveSpy).toHaveBeenCalledWith(mockOverlay);
      expect(subject.replaceDrawingOverlay$).toBeObservable(hot('-'));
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
    it('should call updateDrawingOverlay()', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const saveSpy = spyOn(drawingService, 'updateDrawingOverlay').and.returnValue(cold('a|', {}));
      actions$ = hot('a', { a: updateDrawingOverlay({ overlay: mockOverlay }) });
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.updateDrawingOverlay$.subscribe();
      getTestScheduler().flush();

      expect(saveSpy).toHaveBeenCalledWith(mockOverlay);
      expect(subject.updateDrawingOverlay$).toBeObservable(hot('-'));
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
    it('should call getDrawingOverlays() with estimateId from action', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const saveSpy = spyOn(drawingService, 'getDrawingOverlays').and.returnValue(cold('a|', []));
      actions$ = hot('a', { a: getDrawingOverlays({ estimateId: 'test-id' }) });
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.getDrawingOverlays$.subscribe();
      getTestScheduler().flush();

      expect(saveSpy).toHaveBeenCalledWith('test-id');
      expect(subject.getDrawingOverlays$).toBeObservable(hot('-'));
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
    it('should call the service to delete the drawing overlay and emit a deleteDrawingOverlaySuccess action on success and show a success toast', () => {
      actions$ = hot('a', { a: deleteDrawingOverlay({ drawingOverlayId: 'drawing-overlay-id' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawingOverlay').and.returnValue(cold('a|', {}));
      const toastServiceStub = TestBed.inject(ToastService);
      spyOn(toastServiceStub, 'success').and.callThrough();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.deleteDrawingOverlay$).toBeObservable(
        hot('a', { a: deleteDrawingOverlaySuccess({ drawingOverlayId: 'drawing-overlay-id' }) })
      );

      expect(toastServiceStub.success).toHaveBeenCalledWith('drawings.deleteDrawingOverlaySuccess');
      expect(drawingsServiceStub.deleteDrawingOverlay).toHaveBeenCalledWith('drawing-overlay-id');
    });

    it('should emit a deleteDrawingOverlayError action on failure and show an error toast', () => {
      actions$ = hot('a', { a: deleteDrawingOverlay({ drawingOverlayId: 'drawing-overlay-id' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawingOverlay').and.returnValue(throwError('error'));
      const toastServiceStub = TestBed.inject(ToastService);
      spyOn(toastServiceStub, 'error').and.callThrough();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.deleteDrawingOverlay$).toBeObservable(
        hot('a', { a: deleteDrawingOverlayError({ error: 'error' }) })
      );

      expect(toastServiceStub.error).toHaveBeenCalledWith('drawings.deleteDrawingOverlayError');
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
});
