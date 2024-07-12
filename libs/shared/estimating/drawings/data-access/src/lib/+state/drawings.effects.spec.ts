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
import { TrimbleNotificationsService } from '../services/trimble-notifications.service';
import {
  BeginConversion,
  BeginConversionError,
  BeginConversionSuccess,
  ConvertDrawingError,
  ConvertDrawingSuccess,
  CreateDrawingVersion,
  CreateDrawingVersionError,
  CreateDrawingVersionSuccess,
  DeleteDrawing,
  DeleteDrawingOverlay,
  DeleteDrawingOverlayError,
  DeleteDrawingOverlaySuccess,
  DeleteDrawings,
  DeleteDrawingsError,
  DeleteDrawingsSuccess,
  DeleteDrawingSuccess,
  DrawingCreated,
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
  EditDrawingVersionText,
  EditDrawingVersionTextError,
  EditMultipleDrawingsScale,
  EditMultipleDrawingsScaleError,
  EditMultipleDrawingsScaleSuccess,
  GetDrawingOverlays,
  GetDrawingOverlaysError,
  GetDrawingsWithAnnotations,
  GetDrawingsWithAnnotationsError,
  GetDrawingsWithAnnotationsSuccess,
  LoadDrawings,
  LowPriorityRefreshDrawings,
  NextDrawing,
  NextDrawingSuccess,
  OrchestrateCopyAnnotationsToNewDrawing,
  OrchestrateCopyAnnotationsToNewDrawingError,
  OrchestrateCopyAnnotationsToNewDrawingSuccess,
  PreviousDrawing,
  PreviousDrawingSuccess,
  RefreshDrawings,
  RefreshDrawingsSuccess,
  ReplaceDrawingOverlay,
  ReplaceDrawingOverlayError,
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
  UpdateCustomerForDrawingsOfEstimate,
  UpdateCustomerForDrawingsOfEstimateError,
  UpdateCustomerForDrawingsOfEstimateSuccess,
  UpdateDrawingOverlay,
  UpdateDrawingOverlayError,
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
        { provide: DrawingsService, useFactory: () => drawingsService },
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TrimbleConversionService, useFactory: () => trimbleConversionService },
        { provide: TrimbleNotificationsService, useFactory: () => trimbleNotificationsService },
        { provide: StateService, useFactory: () => stateService },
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
      expect(mockStore.dispatch).toHaveBeenCalledWith(
        DrawingCreated({ drawingId: 'did1', estimateId: 'eid1', isFileConverted: false })
      );

      drawingCreatedSubject.next({ drawingId: 'did2', estimateId: 'eid2', isFileConverted: true });
      expect(mockStore.dispatch).toHaveBeenCalledWith(
        DrawingCreated({ drawingId: 'did2', estimateId: 'eid2', isFileConverted: true })
      );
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
      expect(mockStore.dispatch).toHaveBeenCalledWith(
        ConvertDrawingError({ error: '', convertId: 'did1', filename: '' })
      );

      conversionErrorSubject.next({ drawingId: 'did2', estimateId: 'eid2' });
      expect(mockStore.dispatch).toHaveBeenCalledWith(
        ConvertDrawingError({ error: '', convertId: 'did2', filename: '' })
      );
    });
  });

  describe('loadDrawings$', () => {
    it('should return a drawings loaded action with a payload of drawings for the specified id', () => {
      actions$ = of(LoadDrawings({ estimateId: 'estimate-id' }));

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      drawingsService.getDrawingsForEstimate = () => <any>of([{ id: 'A' }, { id: 'B' }]);

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      stateService.isNoDrawingRequired$ = of(false);

      const emissions = [];
      subject.loadDrawings$.subscribe((v) => emissions.push(v));
      expect(emissions).toEqual([
        DrawingsLoaded({ drawings: <any>jasmine.arrayContaining([
            { id: 'A', isDigitalDrawing: false },
            { id: 'B', isDigitalDrawing: false },
          ]) }),
      ]);
    });

    it('RefreshDrawings - should return a refresh drawings success action with a payload of drawings for the specified id', () => {
      actions$ = of(RefreshDrawings({ estimateId: 'estimate-id' }));

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      drawingsService.getDrawingsForEstimate = () => <any>of([{ id: 'A' }, { id: 'B' }]);

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      stateService.isNoDrawingRequired$ = of(true);

      const emissions = [];
      subject.loadDrawings$.subscribe((v) => emissions.push(v));
      expect(emissions).toEqual([
        RefreshDrawingsSuccess({ drawings: <any>jasmine.arrayContaining([
            { id: 'A', isDigitalDrawing: false },
            { id: 'B', isDigitalDrawing: false },
          ]) }),
      ]);
    });

    it('should append the no drawing placeholder', () => {
      actions$ = of(LoadDrawings({ estimateId: 'estimate-id' }));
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
        DrawingsLoaded({ drawings: <any>jasmine.arrayContaining([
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
      actions$ = hot('-a-|', { a: LoadDrawings({ estimateId: 'estimate-id' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      drawingsServiceStub.getDrawingsForEstimate = () => throwError('error loading drawings');

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error').and.callFake(() => {});

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.loadDrawings$).toBeObservable(
        hot('-a-|', { a: DrawingsLoadError({ error: 'error loading drawings' }) })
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

      actionsSubject.next(LowPriorityRefreshDrawings({ estimateId: estimateId }));

      tick(4000);

      expect(emittedAction).toEqual(RefreshDrawings({ estimateId: estimateId }));
    }));
  });

  describe('updateCustomerForDrawingsOfEstimate$', () => {
    it('should emit success if successfully updates customer for drawings of given estimate', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateCustomerForDrawingsOfEstimate').and.returnValue(
        cold('-a|', { a: { drawingsUpdatedCount: 1 } })
      );

      actions$ = hot('-a', { a: UpdateCustomerForDrawingsOfEstimate({ estimateId: 'estimate-id' }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.updateCustomerForDrawingsOfEstimate$).toBeObservable(
        hot('--a', {
          a: UpdateCustomerForDrawingsOfEstimateSuccess({ estimateId: 'estimate-id', drawingsUpdatedCount: 1 }),
        })
      );
    });

    it('should emit error if it fails to update customer for drawings of given estimate', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateCustomerForDrawingsOfEstimate').and.returnValue(cold('-#', {}, '😢'));

      actions$ = hot('-a', { a: UpdateCustomerForDrawingsOfEstimate({ estimateId: 'estimate-id' }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.updateCustomerForDrawingsOfEstimate$).toBeObservable(
        hot('--a', { a: UpdateCustomerForDrawingsOfEstimateError({ error: '😢', estimateId: 'estimate-id' }) })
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

      actions$ = hot('-a', { a: SaveAndSwapDrawingOverlay({ overlay: mockOverlay }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      subject.saveAndSwapDrawingOverlay$.subscribe(() => {
        expect(drawingsServiceStub.deleteAllAssociatedOverlaysForDrawing).not.toHaveBeenCalled();
        expect(drawingsServiceStub.saveDrawingOverlay).toHaveBeenCalledWith(mockOverlay);
        expect(drawingsServiceStub.swapDrawingOverlay).toHaveBeenCalledWith(mockOverlay);
      });

      expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
        hot('--a', { a: SaveAndSwapDrawingOverlaySuccess({ overlays: <any>[{ id: 'abc123' }] }) })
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

        actions$ = hot('-a', { a: SaveAndSwapDrawingOverlay({ overlay: mockOverlay }) });

        const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

        subject.saveAndSwapDrawingOverlay$.subscribe(() => {
          expect(drawingsServiceStub.deleteAllAssociatedOverlaysForDrawing).toHaveBeenCalledWith('DRAW_2');
          expect(drawingsServiceStub.saveDrawingOverlay).toHaveBeenCalledWith(mockOverlay);
          expect(drawingsServiceStub.swapDrawingOverlay).toHaveBeenCalledWith(mockOverlay);
        });

        expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
          hot('--a', { a: SaveAndSwapDrawingOverlaySuccess({ overlays: <any>[{ id: 'abc123' }] }) })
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

        actions$ = hot('-a', { a: SaveAndSwapDrawingOverlay({ overlay: mockOverlay }) });

        const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

        subject.saveAndSwapDrawingOverlay$.subscribe(() => {
          expect(drawingsServiceStub.deleteAllAssociatedOverlaysForDrawing).toHaveBeenCalledWith('DRAW_2');
          expect(drawingsServiceStub.saveDrawingOverlay).not.toHaveBeenCalled();
          expect(drawingsServiceStub.swapDrawingOverlay).not.toHaveBeenCalled();
        });

        expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
          hot('--a', { a: SaveAndSwapDrawingOverlayError({ error: '😢' }) })
        );
      });
    });

    it('should emit error if it fails to save the drawing overlay', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').and.returnValue(cold('a|', {}));
      spyOn(drawingsServiceStub, 'saveDrawingOverlay').and.returnValue(cold('-#', {}, '😢'));
      spyOn(drawingsServiceStub, 'swapDrawingOverlay').and.returnValue(cold('-a|', { a: [{ id: 'abc123' }] }));

      actions$ = hot('-a', { a: SaveAndSwapDrawingOverlay({ overlay: mockOverlay }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
        hot('--a', { a: SaveAndSwapDrawingOverlayError({ error: '😢' }) })
      );
    });

    it('should emit error if it fails to swap the drawing ids', () => {
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      spyOn(drawingsServiceStub, 'deleteAllAssociatedOverlaysForDrawing').and.returnValue(cold('a|', {}));
      spyOn(drawingsServiceStub, 'saveDrawingOverlay').and.returnValue(cold('a|', {}));
      spyOn(drawingsServiceStub, 'swapDrawingOverlay').and.returnValue(cold('-#', {}, '😢'));

      actions$ = hot('-a', { a: SaveAndSwapDrawingOverlay({ overlay: mockOverlay }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.saveAndSwapDrawingOverlay$).toBeObservable(
        hot('--a', { a: SaveAndSwapDrawingOverlayError({ error: '😢' }) })
      );
    });
  });

  describe('saveDocumentToConvert$', () => {
    it('should dispatch BeginConversion on success', () => {
      spyOn(drawingsService, 'saveDocumentToConvert').and.callFake(() => {
        return of({} as DocumentToConvert);
      });

      const documentToConvert: DocumentToConvert = {
        estimateId: 'estimate-id',
        documentId: 'document-id',
        connectFileId: 'connect-file-id',
        scaleId: 'scale-id',
      };

      actions$ = hot('-a-|', {
        a: SaveDocumentToConvert({ fileName: 'file-name', documentToConvert }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.saveDocumentToConvert$).toBeObservable(
        hot('-a-|', {
          a: BeginConversion({
            originalFileName: 'file-name',
            estimateId: documentToConvert.estimateId,
            drawingId: documentToConvert.documentId,
          }),
        })
      );
    });

    it('should dispatch SaveDocumentToConvertError on error', () => {
      spyOn(drawingsService, 'saveDocumentToConvert').and.returnValue(cold('#', {}, 'sad thing'));
      const documentToConvert: DocumentToConvert = {
        estimateId: 'estimate-id',
        documentId: 'document-id',
        connectFileId: 'connect-file-id',
        scaleId: 'scale-id',
      };

      actions$ = hot('-a-|', {
        a: SaveDocumentToConvert({ fileName: 'file-name', documentToConvert }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.saveDocumentToConvert$).toBeObservable(
        hot('-a-|', {
          a: SaveDocumentToConvertError({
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
    it('should dispatch BeginConversionSuccess on success', () => {
      spyOn(trimbleConversionService, 'begin').and.callFake(() => {
        return of({});
      });
      actions$ = hot('-a-|', {
        a: BeginConversion({ originalFileName: 'file-name', estimateId: 'estimate-id', drawingId: 'drawing-id' }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.beginConversion$).toBeObservable(
        hot('-a-|', {
          a: BeginConversionSuccess({ drawingId: 'drawing-id' }),
        })
      );
    });

    it('should dispatch BeginConversionError on error', () => {
      spyOn(trimbleConversionService, 'begin').and.returnValue(cold('#', {}, 'sad thing'));
      actions$ = hot('-a-|', {
        a: BeginConversion({ originalFileName: 'file-name', estimateId: 'estimate-id', drawingId: 'drawing-id' }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.beginConversion$).toBeObservable(
        hot('-a-|', {
          a: BeginConversionError({ error: 'sad thing', drawingId: 'drawing-id' }),
        })
      );
    });
  });

  describe('drawingCreated$', () => {
    it('should dispatch nothing if estimate is different and file is not converted', () => {
      spyOn(trimbleConversionService, 'begin').and.callFake(() => {
        return of({});
      });
      actions$ = hot('-a-|', {
        a: DrawingCreated({ drawingId: 'drawing-id', estimateId: 'not-estimate-id', isFileConverted: false }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(hot('---|'));
    });

    it('should only dispatch LowPriorityRefreshDrawings if estimate is the same and file is not converted', () => {
      spyOn(trimbleConversionService, 'begin').and.callFake(() => {
        return of({});
      });
      actions$ = hot('-a-|', {
        a: DrawingCreated({ drawingId: 'drawing-id', estimateId: 'estimate-id', isFileConverted: false }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(
        hot('-a-|', {
          a: LowPriorityRefreshDrawings({ estimateId: 'estimate-id' }),
        })
      );
    });

    it('should only dispatch ConvertDrawingSuccess if estimate is different and file is converted', () => {
      spyOn(trimbleConversionService, 'begin').and.callFake(() => {
        return of({});
      });
      actions$ = hot('-a-|', {
        a: DrawingCreated({ drawingId: 'drawing-id', estimateId: 'not-estimate-id', isFileConverted: true }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(
        hot('-a-|', {
          a: ConvertDrawingSuccess({ convertId: null }),
        })
      );
    });

    it('should dispatch both LowPriorityRefreshDrawings and ConvertDrawingSuccess if estimate is the same and file is converted', () => {
      spyOn(trimbleConversionService, 'begin').and.callFake(() => {
        return of({});
      });
      actions$ = hot('-a---|', {
        a: DrawingCreated({ drawingId: 'drawing-id', estimateId: 'estimate-id', isFileConverted: true }),
      });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.drawingCreated$).toBeObservable(
        hot('-(ab)|', {
          a: LowPriorityRefreshDrawings({ estimateId: 'estimate-id' }),
          b: ConvertDrawingSuccess({ convertId: null }),
        })
      );
    });
  });

  describe('deleteDrawing', () => {
    it('should call the service to delete the drawing', () => {
      actions$ = hot('a', { a: DeleteDrawing({ drawingId: 'drawing-id' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const drawingServiceSpy = spyOn(drawingsServiceStub, 'deleteDrawing').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.deleteDrawing$.subscribe();
      getTestScheduler().flush();

      expect(drawingServiceSpy).toHaveBeenCalledWith('drawing-id');
    });

    it('should emit a DeleteDrawingSuccess action on success', () => {
      actions$ = hot('a', { a: DeleteDrawing({ drawingId: 'drawing-id' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawing').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.deleteDrawing$).toBeObservable(hot('a', { a: DeleteDrawingSuccess({ drawingId: 'drawing-id' }) }));
    });

    it('should call the toast service on failure', () => {
      const store = TestBed.inject(MockStore);
      store.setState({ drawings: { activeEstimateId: 'estimate-id' } });

      actions$ = of(DeleteDrawing({ drawingId: 'drawing-id' }));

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

    it('should generate DeleteDrawingsError on failure', () => {
      const store = TestBed.inject(MockStore);

      actions$ = of(DeleteDrawing({ drawingId: 'drawing-id' }));
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawing').and.returnValue(throwError('error'));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const emits = [];
      subject.deleteDrawing$.subscribe(
        (result) => emits.push(result),
        () => {}
      );

      expect(emits[0]).toEqual(DeleteDrawingsError());
    });
  });

  describe('deleteDrawings', () => {
    it('should call the service to delete the drawings', () => {
      actions$ = hot('a', { a: DeleteDrawings({ drawingIds: ['drawing-id'] }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const drawingServiceSpy = spyOn(drawingsServiceStub, 'deleteDrawings').and.returnValue(of(['drawing-id']));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.deleteDrawings$.subscribe();
      getTestScheduler().flush();

      expect(drawingServiceSpy).toHaveBeenCalledWith(['drawing-id']);
    });

    it('should emit a DeleteDrawingsSuccess action on success', () => {
      actions$ = hot('a', { a: DeleteDrawings({ drawingIds: ['drawing-id'] }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawings').and.returnValue(of(['drawing-id']));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.deleteDrawings$).toBeObservable(
        hot('a', { a: DeleteDrawingsSuccess({ drawingIds: ['drawing-id'] }) })
      );
    });

    it('should call the toast service on failure', () => {
      const store = TestBed.inject(MockStore);
      store.setState({ drawings: { activeEstimateId: 'estimate-id' } });

      actions$ = of(DeleteDrawings({ drawingIds: ['drawing-id'] }));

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
      actions$ = hot('a', { a: EditDrawingName({ drawingId: 'drawingId', newName: 'new name', oldName: 'old name' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingName').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.editDrawingName$.subscribe();
      getTestScheduler().flush();

      expect(updateSpy).toHaveBeenCalledWith('drawingId', 'new name');
    });

    it('should return a RevertDrawingName action on error', () => {
      actions$ = hot('a', { a: EditDrawingName({ drawingId: 'drawingId', newName: 'new name', oldName: 'old name' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingName').and.returnValue(cold('#|', 'error'));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingName$).toBeObservable(
        hot('a', { a: EditDrawingNameError({ drawingId: 'drawingId', oldName: 'old name' }) })
      );
    });

    it('should call the toast service on failure', () => {
      actions$ = hot('a', {
        a: EditDrawingName({ drawingId: 'drawing-id', newName: 'new name', oldName: 'old name' }),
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
        a: EditDrawingVersionText({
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
        a: EditDrawingVersionText({
          drawingId: 'drawingId',
          newVersionText: 'new versionText',
          oldVersionText: 'old versionText',
        }),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingVersionText').and.returnValue(cold('#|', 'error'));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingVersionText$).toBeObservable(
        hot('a', { a: EditDrawingVersionTextError({ drawingId: 'drawingId', oldVersionText: 'old versionText' }) })
      );
    });

    it('should call the toast service on failure', () => {
      actions$ = hot('a', {
        a: EditDrawingVersionText({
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
      actions$ = hot('a', { a: EditDrawingOrder({ id: 'drawing-a', newValue: 2, oldValue: 1 }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingOrder').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingOrder$).toBeObservable(hot('a', { a: EditDrawingOrderSuccess() }));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', 2);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', () => {
      actions$ = hot('a', { a: EditDrawingOrder({ id: 'drawing-a', newValue: 2, oldValue: 1 }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingOrder').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editDrawingOrder$).toBeObservable(
        hot('a', { a: EditDrawingOrderError({ id: 'drawing-a', oldValue: 1 }) })
      );
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('editDrawingScale$', () => {
    it('it should call the drawings service to update the scale with the correct values', () => {
      actions$ = hot('a', {
        a: EditDrawingScale({ drawingId: 'drawing-a', newScale: <Scale>{ id: '2' }, oldScaleId: '1' }),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingFullScale').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingScale$).toBeObservable(hot('a', { a: EditDrawingScaleSuccess() }));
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
        a: EditDrawingScale({ drawingId: 'drawing-a', newScale: scaleInfo, oldScaleId: '1' }),
      });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingFullScale').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingScale$).toBeObservable(hot('a', { a: EditDrawingScaleSuccess() }));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', scaleInfo);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', () => {
      actions$ = hot('a', {
        a: EditDrawingScale({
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
        hot('a', { a: EditDrawingScaleError({ drawingId: 'drawing-a', oldScaleId: '1' }) })
      );
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });

    it('it should show a toast error when an error occurs. The error should include the scale name', () => {
      actions$ = hot('a', {
        a: EditDrawingScale({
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
        hot('a', { a: EditDrawingScaleError({ drawingId: 'drawing-a', oldScaleId: '1' }) })
      );
      expect(toastSpy).toHaveBeenCalledWith('drawings.editDrawingScalenew scale');
    });
  });

  describe('editMultipleDrawingsScale$', () => {
    it('should call the drawings service with drawing ids and scale and return success action', () => {
      actions$ = hot('a', { a: EditMultipleDrawingsScale({ drawingIds: ['d1', 'd2'], newScale: <Scale>{ id: '2' } }) });
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const editScaleSpy = spyOn(drawingsServiceStub, 'updateMultipleDrawingsFullScale').and.returnValue(
        cold('a|', {})
      );
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editMultipleDrawingsScale$).toBeObservable(hot('a', { a: EditMultipleDrawingsScaleSuccess() }));
      expect(editScaleSpy).toHaveBeenCalledWith(['d1', 'd2'] as string[], { id: '2' } as Scale);
    });

    it('should call the drawings service with drawing ids and scale and return error action when the service fails', () => {
      actions$ = hot('a', { a: EditMultipleDrawingsScale({ drawingIds: ['d1', 'd2'], newScale: <Scale>{ id: '2' } }) });
      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const editScaleSpy = spyOn(drawingsServiceStub, 'updateMultipleDrawingsFullScale').and.returnValue(
        throwError('')
      );
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editMultipleDrawingsScale$).toBeObservable(hot('a', { a: EditMultipleDrawingsScaleError() }));
      expect(editScaleSpy).toHaveBeenCalledWith(['d1', 'd2'] as string[], { id: '2' } as Scale);
    });
  });

  describe('editDrawingRotation$', () => {
    it('it should call the drawings service to update the rotation with the correct values', () => {
      actions$ = hot('a', { a: EditDrawingRotation({ drawingId: 'drawing-a', newRotation: 2, oldRotation: 1 }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingRotation').and.returnValue(cold('a|', {}));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingRotation$).toBeObservable(hot('a', { a: EditDrawingRotationSuccess() }));
      expect(updateSpy).toHaveBeenCalledWith('drawing-a', 2);
    });

    it('it should call the toast service when an error occurs and emit an error action with the drawing id and previous value', () => {
      actions$ = hot('a', { a: EditDrawingRotation({ drawingId: 'drawing-a', newRotation: 2, oldRotation: 1 }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingRotation').and.returnValue(cold('#', {}));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translocoSpy = spyOn(translocoService, 'translate');

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.editDrawingRotation$).toBeObservable(
        hot('a', { a: EditDrawingRotationError({ drawingId: 'drawing-a', oldRotation: 1 }) })
      );
      expect(toastSpy).toHaveBeenCalled();
      expect(translocoSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveCalibratedDrawingScales$', () => {
    it('should call updateDrawingFullScale()', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const scaleStub: Scale = <Scale>{ id: 'abc123', drawingId: 'drawing-id' };
      const saveSpy = spyOn(drawingService, 'updateDrawingFullScale').and.returnValue(cold('a|', {}));
      actions$ = hot('a', { a: SaveCalibratedDrawingScale({ calibratedScale: scaleStub }) });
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

      actions$ = hot('a', { a: SaveCalibratedDrawingScale({ calibratedScale: scaleStub }) });

      expect(subject.saveCalibratedDrawingScale$).toBeObservable(
        hot('a', { a: SaveCalibratedDrawingScaleError({ error: expected }) })
      );
    });
  });

  describe('saveLegend$', () => {
    it('should dispatch SaveLegendSuccess on success', () => {
      spyOn(drawingsService, 'saveLegend').and.callFake(() => {
        return of({});
      });
      actions$ = hot('-a-|', { a: SaveLegend({ drawingId: 'drawing-id', legend: { active: true } as Legend }) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.saveLegend$).toBeObservable(
        hot('-a-|', {
          a: SaveLegendSuccess({ drawingId: 'drawing-id', legend: { active: true } as Legend }),
        })
      );
    });

    it('should dispatch SaveDocumentToConvertError on error', () => {
      spyOn(drawingsService, 'saveLegend').and.returnValue(cold('#', {}, '😢'));
      actions$ = hot('-a-|', { a: SaveLegend({ drawingId: 'drawing-id', legend: { active: true } as Legend }) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.saveLegend$).toBeObservable(
        hot('-a-|', {
          a: SaveLegendError({ error: '😢', drawingId: 'drawing-id', legend: { active: true } as Legend }),
        })
      );
    });
  });

  describe('editDrawingStatus$', () => {
    it('should call updateDrawing with correct params', () => {
      actions$ = hot('a', { a: EditDrawingStatus({ drawingId: 'drawingId', newStatus: 1, oldStatus: 2 }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      const updateSpy = spyOn(drawingsServiceStub, 'updateDrawingStatus').and.returnValue(cold('a|', {}));

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      subject.editDrawingStatus$.subscribe();
      getTestScheduler().flush();

      expect(updateSpy).toHaveBeenCalledWith('drawingId', 1);
    });

    it('should return a RevertDrawingStatus action on error', () => {
      actions$ = hot('a', { a: EditDrawingStatus({ drawingId: 'drawingId', newStatus: 1, oldStatus: 2 }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'updateDrawingStatus').and.returnValue(cold('#|', 'error'));
      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.editDrawingStatus$).toBeObservable(
        hot('a', { a: EditDrawingStatusError({ drawingId: 'drawingId', oldStatus: 2 }) })
      );
    });

    it('should call the toast service on failure', () => {
      actions$ = hot('a', { a: EditDrawingStatus({ drawingId: 'drawing-id', newStatus: 1, oldStatus: 2 }) });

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

      actions$ = hot('a', { a: GetDrawingsWithAnnotations({ estimateId: 'estimateId' }) });

      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);

      const serviceSpy = spyOn(drawingsService, 'getDrawingsWithAnnotations').and.returnValue(
        of(mockDrawingIdsHasAnnotations)
      );

      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(effects.getDrawingsWithAnnotations$).toBeObservable(
        hot('a', { a: GetDrawingsWithAnnotationsSuccess({ drawingIds: mockDrawingIdsHasAnnotations }) })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call getDrawingsWithAnnotations() method and dispatch getDrawingsWithAnnotationsError when the service errors', () => {
      actions$ = hot('a', { a: GetDrawingsWithAnnotations({ estimateId: 'estimateId' }) });
      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);

      const serviceSpy = spyOn(drawingsService, 'getDrawingsWithAnnotations').and.returnValue(
        throwError('Load drawing Ids error')
      );
      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(effects.getDrawingsWithAnnotations$).toBeObservable(hot('a', { a: GetDrawingsWithAnnotationsError() }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawing$', () => {
    it('should call orchestrateCopyAnnotationsToNewDrawing and dispatch OrchestrateCopyAnnotationsToNewDrawingSuccess() action when service result is valid', () => {
      actions$ = hot('a', {
        a: OrchestrateCopyAnnotationsToNewDrawing({
          originalDrawingId: 'drawing1',
          revisedDrawingId: 'drawing2',
          matrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        }),
      });
      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      const serviceSpy = spyOn(drawingsService, 'orchestrateCopyAnnotationsToNewDrawing').and.returnValue(of('Result'));

      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(effects.orchestrateCopyAnnotationsToNewDrawing$).toBeObservable(
        hot('a', { a: OrchestrateCopyAnnotationsToNewDrawingSuccess() })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call orchestrateCopyAnnotationsToNewDrawing() method and dispatch OrchestrateCopyAnnotationsToNewDrawingError when the service errors', () => {
      actions$ = hot('a', {
        a: OrchestrateCopyAnnotationsToNewDrawing({
          originalDrawingId: 'drawing1',
          revisedDrawingId: 'drawing2',
          matrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        }),
      });
      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      const serviceSpy = spyOn(drawingsService, 'orchestrateCopyAnnotationsToNewDrawing').and.returnValue(
        throwError('Error')
      );
      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(effects.orchestrateCopyAnnotationsToNewDrawing$).toBeObservable(
        hot('a', { a: OrchestrateCopyAnnotationsToNewDrawingError() })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('createDrawingVersion$', () => {
    it('should call createDrawingVersion and dispatch CreateDrawingVersionSuccess() and LoadDrawings() actions when service result is valid', () => {
      const drawingsService: DrawingsService = TestBed.inject(DrawingsService);
      const swapDrawingsResult = [{ id: 'orig_123456' }, { id: 'rev_123456' }];
      const effects: DrawingsEffects = TestBed.inject(DrawingsEffects);
      const serviceSpy = spyOn(drawingsService, 'createDrawingVersion').and.returnValue(of(swapDrawingsResult));

      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const mockLoadDrawingAction = LoadDrawings({ estimateId: 'estimate-id' });

      actions$ = hot('a', {
        a: CreateDrawingVersion({
          originalDrawingId: 'orig_id',
          revisedDrawingId: 'rev_id',
          revisedDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        }),
      });

      expect(effects.createDrawingVersion$).toBeObservable(hot('a', { a: CreateDrawingVersionSuccess() }));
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
        a: CreateDrawingVersion({
          originalDrawingId: 'orig_id',
          revisedDrawingId: 'rev_id',
          revisedDrawingMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        }),
      });

      expect(effects.createDrawingVersion$).toBeObservable(hot('a', { a: CreateDrawingVersionError() }));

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
    it('should dispatch RestoreDrawingSuccess on success', () => {
      spyOn(drawingsService, 'restoreDrawing').and.callFake(() => {
        return of(true);
      });
      actions$ = hot('-a-|', { a: RestoreDrawing({ drawingId: 'drawing-id' }) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.restoreDrawing$).toBeObservable(
        hot('-a-|', {
          a: RestoreDrawingSuccess({ drawingId: 'drawing-id' }),
        })
      );
    });

    it('should dispatch RestoreDrawingError on error', () => {
      spyOn(drawingsService, 'restoreDrawing').and.returnValue(cold('#', {}, '😢'));
      actions$ = hot('-a-|', { a: RestoreDrawing({ drawingId: 'drawing-id' }) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.restoreDrawing$).toBeObservable(
        hot('-a-|', {
          a: RestoreDrawingError({ error: '😢', drawingId: 'drawing-id' }),
        })
      );
    });
  });

  describe('restoreDrawingSuccess$', () => {
    it('should dispatch RefreshDrawings', () => {
      actions$ = hot('-a-|', { a: RestoreDrawingSuccess({ drawingId: 'drawing-id' }) });

      const drawingsEffects = TestBed.inject(DrawingsEffects);

      expect(drawingsEffects.restoreDrawingSuccess$).toBeObservable(
        hot('-a-|', {
          a: RefreshDrawings({ estimateId: 'estimate-id' }),
        })
      );
    });
  });

  describe('nextDrawing$', () => {
    it('should return the next available drawing from the drawing list ', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-1');
      actions$ = hot('a', { a: NextDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.nextDrawing$).toBeObservable(
        hot('a', {
          a: NextDrawingSuccess({ drawingId: 'drawing-2' }),
        })
      );
    });

    it('should return the first drawing from the drawing list if it reaches the last drawing ', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-3');
      actions$ = hot('a', { a: NextDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.nextDrawing$).toBeObservable(
        hot('a', {
          a: NextDrawingSuccess({ drawingId: 'drawing-1' }),
        })
      );
    });

    it('should not emit if no drawings', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.currentActiveDrawings$ = of([]);
      drawingFacade.selectedId$ = of('drawing-1');
      actions$ = hot('a', { a: NextDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.nextDrawing$).toBeObservable(hot('-', {}));
    });
  });

  describe('previousDrawing$', () => {
    it('should return the previous drawing from the drawing list', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-3');
      actions$ = hot('a', { a: PreviousDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.previousDrawing$).toBeObservable(
        hot('a', {
          a: PreviousDrawingSuccess({ drawingId: 'drawing-2' }),
        })
      );
    });

    it('should return the last drawing from the drawing list if it reaches the first drawing', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-1');
      actions$ = hot('a', { a: PreviousDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.previousDrawing$).toBeObservable(
        hot('a', {
          a: PreviousDrawingSuccess({ drawingId: 'drawing-3' }),
        })
      );
    });

    it('should not emit if no drawings', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.currentActiveDrawings$ = of([]);
      drawingFacade.selectedId$ = of('drawing-1');
      actions$ = hot('a', { a: PreviousDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.previousDrawing$).toBeObservable(hot('-', {}));
    });

    it('should return the first drawing from the list if selected drawing is not from the drawings list', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedId$ = of('drawing-not-from-list');
      actions$ = hot('a', { a: PreviousDrawing() });
      const drawingsEffects = TestBed.inject(DrawingsEffects);
      expect(drawingsEffects.previousDrawing$).toBeObservable(
        hot('a', {
          a: PreviousDrawingSuccess({ drawingId: 'drawing-1' }),
        })
      );
    });
  });

  describe('saveDrawingOverlay$', () => {
    it('should call saveDrawingOverlay()', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const saveSpy = spyOn(drawingService, 'saveDrawingOverlay').and.returnValue(cold('a|', {}));
      actions$ = hot('a', { a: SaveDrawingOverlay({ overlay: mockOverlay }) });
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

      actions$ = hot('a', { a: SaveDrawingOverlay({ overlay: mockOverlay }) });

      expect(subject.saveDrawingOverlay$).toBeObservable(hot('a', { a: SaveDrawingOverlayError({ error: expected }) }));
    });
  });

  describe('replaceDrawingOverlay$', () => {
    it('should call replaceDrawingOverlay()', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const saveSpy = spyOn(drawingService, 'replaceDrawingOverlay').and.returnValue(cold('a|', {}));
      actions$ = hot('a', { a: ReplaceDrawingOverlay({ overlay: mockOverlay }) });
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

      actions$ = hot('a', { a: ReplaceDrawingOverlay({ overlay: mockOverlay }) });

      expect(subject.replaceDrawingOverlay$).toBeObservable(
        hot('a', { a: ReplaceDrawingOverlayError({ error: expected }) })
      );
    });
  });

  describe('updateDrawingOverlay$', () => {
    it('should call updateDrawingOverlay()', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const mockOverlay: DrawingOverlay = <DrawingOverlay>{ id: 'abc123', estimateId: 'estimate-id' };
      const saveSpy = spyOn(drawingService, 'updateDrawingOverlay').and.returnValue(cold('a|', {}));
      actions$ = hot('a', { a: UpdateDrawingOverlay({ overlay: mockOverlay }) });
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

      actions$ = hot('a', { a: UpdateDrawingOverlay({ overlay: mockOverlay }) });

      expect(subject.updateDrawingOverlay$).toBeObservable(
        hot('a', { a: UpdateDrawingOverlayError({ error: expected }) })
      );
    });
  });

  describe('getDrawingOverlays$', () => {
    it('should call getDrawingOverlays() with estimateId from action', () => {
      const drawingService: DrawingsService = TestBed.inject(DrawingsService);
      const saveSpy = spyOn(drawingService, 'getDrawingOverlays').and.returnValue(cold('a|', []));
      actions$ = hot('a', { a: GetDrawingOverlays({ estimateId: 'test-id' }) });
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

      actions$ = hot('a', { a: GetDrawingOverlays({ estimateId: 'test-id' }) });

      expect(subject.getDrawingOverlays$).toBeObservable(hot('a', { a: GetDrawingOverlaysError({ error: expected }) }));
    });
  });

  describe('deleteDrawingOverlay$', () => {
    it('should call the service to delete the drawing overlay and emit a DeleteDrawingOverlaySuccess action on success and show a success toast', () => {
      actions$ = hot('a', { a: DeleteDrawingOverlay({ drawingOverlayId: 'drawing-overlay-id' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawingOverlay').and.returnValue(cold('a|', {}));
      const toastServiceStub = TestBed.inject(ToastService);
      spyOn(toastServiceStub, 'success').and.callThrough();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.deleteDrawingOverlay$).toBeObservable(
        hot('a', { a: DeleteDrawingOverlaySuccess({ drawingOverlayId: 'drawing-overlay-id' }) })
      );

      expect(toastServiceStub.success).toHaveBeenCalledWith('drawings.deleteDrawingOverlaySuccess');
      expect(drawingsServiceStub.deleteDrawingOverlay).toHaveBeenCalledWith('drawing-overlay-id');
    });

    it('should emit a DeleteDrawingOverlayError action on failure and show an error toast', () => {
      actions$ = hot('a', { a: DeleteDrawingOverlay({ drawingOverlayId: 'drawing-overlay-id' }) });

      const drawingsServiceStub = TestBed.inject(DrawingsService);
      spyOn(drawingsServiceStub, 'deleteDrawingOverlay').and.returnValue(throwError('error'));
      const toastServiceStub = TestBed.inject(ToastService);
      spyOn(toastServiceStub, 'error').and.callThrough();

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);
      expect(subject.deleteDrawingOverlay$).toBeObservable(
        hot('a', { a: DeleteDrawingOverlayError({ error: 'error' }) })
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

      actions$ = hot('-a', { a: SelectDrawing({ drawingId: 'drawing1' }) });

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

      actions$ = hot('-a', { a: SelectDrawing({ drawingId: 'drawing1' }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.changeSelectedFolderWhenSelectedDrawingIsChanged$).toBeObservable(
        hot('-a', {
          a: SetCurrentDrawingsSelection({ currentDrawingsSelection: { type: DrawingsSelectionOptions.unmanaged } }),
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

      actions$ = hot('-a', { a: SelectDrawing({ drawingId: 'drawing1' }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.changeSelectedFolderWhenSelectedDrawingIsChanged$).toBeObservable(
        hot('-a', {
          a: SetCurrentDrawingsSelection({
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

      actions$ = hot('-a', { a: SelectDrawing({ drawingId: 'drawing1' }) });

      const subject: DrawingsEffects = TestBed.inject(DrawingsEffects);

      expect(subject.changeSelectedFolderWhenSelectedDrawingIsChanged$).toBeObservable(
        hot('-a', {
          a: SetCurrentDrawingsSelection({ currentDrawingsSelection: { type: DrawingsSelectionOptions.unmanaged } }),
        })
      );
    });
  });
});
