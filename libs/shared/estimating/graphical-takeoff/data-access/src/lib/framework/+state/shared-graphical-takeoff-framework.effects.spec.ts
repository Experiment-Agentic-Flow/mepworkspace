import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  CountTakeoffAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { Count, ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { CanvasSettings, verticalLength } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import {
  ExportService,
  SharedGraphicalTakeoffActions,
  StateService,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DrawingViewport } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { CanvasManager } from '../canvas-manager';
import { AnnotationClipboard } from '../clipboard/annotation.clipboard';
import AnnotationOutlineManager from '../core/annotation-outline.manager';
import { AnnotationSelectionManager } from '../core/annotation-selection.manager';
import Selector from '../core/selector';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';
import { LegendProcessor } from '../legend/legend.processor';
import ActiveCanvas from './active-canvas';
import { SharedGraphicalTakeoffFrameworkEffects } from './shared-graphical-takeoff-framework.effects';

describe('SharedGraphicalTakeoffFrameworkEffects', () => {
  let actions$: Observable<Action>;
  let annotationClipboard: AnnotationClipboard;
  let annotationOutlineManager: AnnotationOutlineManager;
  let annotationsApi: AnnotationsApi;
  let annotationSelectionManager: AnnotationSelectionManager;
  let annotationSerializer: AnnotationSerializer;
  let canvasManager: CanvasManager;
  let drawingsApi: DrawingsApi;
  let effects: SharedGraphicalTakeoffFrameworkEffects;
  let exportService: ExportService;
  let legendProcessor: LegendProcessor;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let sharedGraphicalTakeoffSettingsApi: SharedGraphicalTakeoffSettingsApi;
  let stateService: StateService;
  let toastService: MepToastService;
  let translocoService: TranslocoService;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      get selectedAnnotationGroups$() {
        return EMPTY;
      },
      get currentAnnotation$() {
        return EMPTY;
      },
      get annotationGroups$() {
        return EMPTY;
      },
    });

    annotationClipboard = MockService(AnnotationClipboard);
    spyOnAllFunctions(annotationClipboard);

    annotationOutlineManager = MockService(AnnotationOutlineManager);
    spyOnAllFunctions(annotationOutlineManager);

    annotationSelectionManager = MockService(AnnotationSelectionManager);
    spyOnAllFunctions(annotationSelectionManager);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    drawingsApi = MockService(DrawingsApi, {
      get activeDrawingScale$() {
        return EMPTY;
      },
      get allActiveDrawings$() {
        return EMPTY;
      },
      get selectedDrawing$() {
        return EMPTY;
      },
      selectDrawing: jest.fn().mockName('drawingsApi.selectDrawing'),
    });

    legendProcessor = MockService(LegendProcessor);
    spyOnAllFunctions(legendProcessor);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasTool() {
        return signal(undefined);
      },
      get annotationsLoaded$() {
        return EMPTY;
      },
      get loadedDrawing() {
        return signal(undefined);
      },
      get loadedAnnotations() {
        return signal([]);
      },
      get loadedDrawingId() {
        return signal('loaded-drawing-Id');
      },
      get isInitializedCanvasManager$() {
        return EMPTY;
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    annotationSerializer = MockService(AnnotationSerializer);

    exportService = MockService(ExportService);

    translocoService = MockService(TranslocoService);
    spyOnAllFunctions(translocoService);

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    sharedGraphicalTakeoffSettingsApi = MockService(SharedGraphicalTakeoffSettingsApi, {
      get graphicalTakeoffSettings$() {
        return of();
      },
      get canvasSettings$() {
        return of();
      },
      get graphicalTakeoffSettings() {
        return signal({});
      },
    });

    spyOnAllFunctions(sharedGraphicalTakeoffSettingsApi);

    TestBed.configureTestingModule({
      providers: [
        SharedGraphicalTakeoffFrameworkEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: AnnotationClipboard, useValue: annotationClipboard },
        { provide: AnnotationOutlineManager, useValue: annotationOutlineManager },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationSelectionManager, useValue: annotationSelectionManager },
        { provide: AnnotationSerializer, useValue: annotationSerializer },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: ExportService, useValue: exportService },
        { provide: LegendProcessor, useValue: legendProcessor },
        { provide: MepToastService, useValue: toastService },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: SharedGraphicalTakeoffSettingsApi, useValue: sharedGraphicalTakeoffSettingsApi },
        { provide: StateService, useValue: stateService },
        { provide: TranslocoService, useValue: translocoService },
      ],
      teardown: { destroyAfterEach: false },
    });
  });

  beforeEach(() => {
    DisconnectUtils.override = false;
    PolarUtils.override = false;
    UncountUtils.override = false;
  });

  describe('constructor', () => {
    it('should refresh legend when drawing or annotations loaded', async () => {
      const loadedDrawing = signal(undefined as Drawing);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawing').mockImplementation(loadedDrawing);
      const loadedAnnotations = signal([] as UngroupedAnnotation[]);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedAnnotations').mockImplementation(loadedAnnotations);
      const canvas = { isDrawingMode: false } as fabric.MepCanvas;
      ActiveCanvas.canvas = canvas;

      TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      await TestBed.inject(ApplicationRef).whenStable();
      expect(legendProcessor.refreshLegend).toHaveBeenCalledWith(undefined, [], canvas);

      loadedDrawing.set({ id: 'test-drawing-id' } as Drawing);
      await TestBed.inject(ApplicationRef).whenStable();
      expect(legendProcessor.refreshLegend).toHaveBeenCalledWith({ id: 'test-drawing-id' } as Drawing, [], canvas);

      loadedAnnotations.set([{ id: 'test-annotation-id' } as UngroupedAnnotation]);
      await TestBed.inject(ApplicationRef).whenStable();
      expect(legendProcessor.refreshLegend).toHaveBeenCalledWith(
        { id: 'test-drawing-id' } as Drawing,
        [{ id: 'test-annotation-id' }],
        canvas
      );
    });
  });

  describe('selectAnnotationsByTakeoffIds$', () => {
    beforeAll(() => {
      jest.useFakeTimers();
    });

    afterAll(() => {
      jest.useRealTimers();
    });

    describe('when annotations exist on the current drawing', () => {
      it('should select annotations by takeoff ids on canvas', async () => {
        const takeoffIds = ['1', '2'];
        actions$ = of(
          SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({ takeoffIds, isExternal: false }) as any
        );

        jest
          .spyOn(annotationsApi, 'annotationGroups$', 'get')
          .mockReturnValue(
            of([{ estimateLineItemId: '1' } as AnnotationGroup, { estimateLineItemId: '2' } as AnnotationGroup])
          );

        effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

        await firstValueFrom(effects.selectAnnotationsByTakeoffIds$);
        await jest.runAllTimersAsync();

        expect(annotationSelectionManager.selectAnnotationsByTakeoffIds).toHaveBeenCalledExactlyOnceWith(
          takeoffIds,
          false
        );
      });
    });

    describe('when annotations does not exist on the current drawing', () => {
      beforeEach(() => {
        jest.spyOn(annotationsApi, 'annotationGroups$', 'get').mockReturnValue(of([]));
      });

      it('should not select annotations by takeoff ids on canvas if annotations are not loaded on canvas', async () => {
        actions$ = of(
          SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({
            takeoffIds: ['1', '2'],
            isExternal: false,
            drawingId: 'drawingId',
          }) as any
        );

        jest.spyOn(sharedGraphicalTakeoffFacade, 'annotationsLoaded$', 'get').mockReturnValue(EMPTY);

        effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

        await firstValueFrom(effects.selectAnnotationsByTakeoffIds$);
        await jest.runAllTimersAsync();

        expect(drawingsApi.selectDrawing).toHaveBeenCalledExactlyOnceWith('drawingId');
        expect(annotationSelectionManager.selectAnnotationsByTakeoffIds).not.toHaveBeenCalled();
      });

      it('should select drawing then annotations by takeoff ids on canvas', async () => {
        actions$ = of(
          SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({
            takeoffIds: ['1', '2'],
            isExternal: false,
            drawingId: 'drawingId',
          }) as any
        );

        jest.spyOn(sharedGraphicalTakeoffFacade, 'annotationsLoaded$', 'get').mockReturnValue(
          of({
            type: '[SharedGraphicalTakeoff Page] Annotations Loaded',
          } as Action<'[SharedGraphicalTakeoff Page] Annotations Loaded'> & { annotations: UngroupedAnnotation[] })
        );

        effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

        await firstValueFrom(effects.selectAnnotationsByTakeoffIds$);
        await jest.runAllTimersAsync();

        expect(drawingsApi.selectDrawing).toHaveBeenCalledExactlyOnceWith('drawingId');
        expect(annotationSelectionManager.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith(['1', '2'], false);
      });
    });
  });

  describe('selectAnnotationsByGroupIds$', () => {
    it('should select annotations by group ids', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.selectAnnotationsByGroupIds({ groupIds: ['1', '2'], isExternal: false }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.selectAnnotationsByGroupIds$).toSatisfyOnFlush(() => {
        expect(annotationSelectionManager.selectAnnotationsByGroupIds).toHaveBeenCalledWith(['1', '2'], false);
      });
    });
  });

  describe('selectAnnotationsByMeasurementIdsOnDrawing$', () => {
    beforeAll(() => {
      jest.useFakeTimers();
    });

    afterAll(() => {
      jest.useRealTimers();
    });

    describe('when loaded drawing is current drawing', () => {
      it('should select annotations by measurement ids on drawing', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawing').mockReturnValue({ id: 'drawingId' } as Drawing);

        actions$ = hot('-a', {
          a: SharedGraphicalTakeoffActions.selectAnnotationsByMeasurementIdsOnDrawing({
            measurementIds: ['1', '2'],
            drawingId: 'drawingId',
            isExternal: false,
          }),
        });

        effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

        expect(effects.selectAnnotationsByMeasurementIdsOnDrawing$).toSatisfyOnFlush(() => {
          expect(drawingsApi.selectDrawing).not.toHaveBeenCalled();
          expect(annotationSelectionManager.selectAnnotationsByMeasurementIds).toHaveBeenCalledExactlyOnceWith(
            ['1', '2'],
            false
          );
        });
      });
    });

    describe('when loaded drawing is not current drawing', () => {
      it('should select annotations by measurement ids on drawing', async () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'loadedDrawing').mockReturnValue({ id: 'drawingId' } as Drawing);
        jest.spyOn(sharedGraphicalTakeoffFacade, 'annotationsLoaded$', 'get').mockReturnValue(
          of({
            type: '[SharedGraphicalTakeoff Page] Annotations Loaded',
          } as Action<'[SharedGraphicalTakeoff Page] Annotations Loaded'> & { annotations: UngroupedAnnotation[] })
        );

        actions$ = hot('-a', {
          a: SharedGraphicalTakeoffActions.selectAnnotationsByMeasurementIdsOnDrawing({
            measurementIds: ['1', '2'],
            drawingId: 'anotherDrawingId',
            isExternal: false,
          }),
        });

        effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
        await jest.runAllTimersAsync();

        expect(effects.selectAnnotationsByMeasurementIdsOnDrawing$).toSatisfyOnFlush(() => {
          expect(drawingsApi.selectDrawing).toHaveBeenCalledExactlyOnceWith('anotherDrawingId');
          expect(annotationSelectionManager.selectAnnotationsByMeasurementIds).toHaveBeenCalledExactlyOnceWith(
            ['1', '2'],
            false
          );
        });
      });
    });
  });
  describe('drawSearchResults$', () => {
    it('should draw search results', () => {
      const resultsToDraw: ResultsToDraw = {
        searchId: 'testId',
        matches: [],
        addingMissedSymbols: false,
      };
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.drawSearchResults({ resultsToDraw }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.drawSearchResults$).toSatisfyOnFlush(() => {
        expect(canvasManager.drawSearchResults).toHaveBeenCalledWith(resultsToDraw);
      });
    });
  });

  describe('getExistingCounts$', () => {
    it('should get existing counts', () => {
      const countableAnnotations = [{ id: '1' }] as CountTakeoffAnnotation[];
      const counts = [{ centerX: 5 }] as Count[];
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.getExistingCounts({ countableAnnotations }),
      });
      canvasManager.getExistingCounts = jest.fn().mockReturnValue(counts);
      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

      expect(effects.getExistingCounts$).toBeObservable(
        hot('-a', { a: SharedGraphicalTakeoffActions.successfullyCalculatedExistingCounts({ counts }) })
      );
    });
  });

  describe('copy$', () => {
    it('should copy', () => {
      actions$ = hot('a', {
        a: SharedGraphicalTakeoffActions.copy(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.copy$).toSatisfyOnFlush(() => {
        expect(annotationClipboard.copy).toHaveBeenCalled();
      });
    });
  });

  describe('paste$', () => {
    it('should paste', () => {
      actions$ = hot('a', {
        a: SharedGraphicalTakeoffActions.paste(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.paste$).toSatisfyOnFlush(() => {
        expect(annotationClipboard.paste).toHaveBeenCalled();
      });
    });
  });

  describe('undoInRun$', () => {
    it('should undo in run', () => {
      actions$ = hot('a', {
        a: SharedGraphicalTakeoffActions.undoInRun(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.undoInRun$).toSatisfyOnFlush(() => {
        expect(canvasManager.undoInRun).toHaveBeenCalled();
      });
    });
  });

  describe('cancelRun$', () => {
    it('should cancel the run', () => {
      const isExternal = true;
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.cancelRun({ isExternal }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.cancelRun$).toSatisfyOnFlush(() => {
        expect(canvasManager.cancelRun).toHaveBeenCalledWith(isExternal);
      });
    });
  });

  describe('overrideDisconnect$', () => {
    it('should set disconnect override to true', () => {
      DisconnectUtils.override = false;

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.overrideDisconnect(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.overrideDisconnect$).toSatisfyOnFlush(() => {
        expect(DisconnectUtils.override).toBeTrue();
      });
    });
  });

  describe('overrideUncountAnnotation$', () => {
    it('should set uncount override to true', () => {
      UncountUtils.override = false;

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.overrideUncountAnnotation(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.overrideUncountAnnotation$).toSatisfyOnFlush(() => {
        expect(UncountUtils.override).toBeTrue();
      });
    });
  });

  describe('toggleDisconnect$', () => {
    it('should set disconnect toggle to true', () => {
      DisconnectUtils.toggle = false;

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.toggleDisconnect(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.toggleDisconnect$).toSatisfyOnFlush(() => {
        expect(DisconnectUtils.toggle).toBeTrue();
      });
    });
  });

  describe('toggleUncountAnnotation$', () => {
    it('should set uncount toggle to true', () => {
      UncountUtils.toggle = false;

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.toggleUncountAnnotation(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.toggleUncountAnnotation$).toSatisfyOnFlush(() => {
        expect(UncountUtils.toggle).toBeTrue();
      });
    });
  });
  describe('togglePolarOverride$', () => {
    it('should set polar override to true', () => {
      expect(PolarUtils.override).toBeFalse();

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.togglePolarOverride(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.togglePolarOverride$).toSatisfyOnFlush(() => {
        expect(PolarUtils.override).toBeTrue();
      });
    });
  });

  describe('updateCurrentAdderOrElevationValue$', () => {
    it('should set elevation value when adder or elevation mode is Elevation', () => {
      const currentAdderOrElevationValue = 5;
      actions$ = hot('-a', {
        a: AnnotationsActions.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue),
      });
      jest.spyOn(sharedGraphicalTakeoffFacade, 'isInitializedCanvasManager$', 'get').mockReturnValue(of(true));
      jest
        .spyOn(sharedGraphicalTakeoffSettingsApi, 'canvasSettings$', 'get')
        .mockReturnValue(of({ verticalLength: verticalLength.elevation } as CanvasSettings));

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

      expect(effects.updateCurrentAdderOrElevationValue$).toSatisfyOnFlush(() => {
        expect(canvasManager.setElevation).toHaveBeenCalledWith(currentAdderOrElevationValue);
      });
    });

    it('should not set adder or elevation value if canvas is not initialized', () => {
      const currentAdderOrElevationValue = 5;
      actions$ = hot('-a', {
        a: AnnotationsActions.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue),
      });
      jest.spyOn(sharedGraphicalTakeoffFacade, 'isInitializedCanvasManager$', 'get').mockReturnValue(of(false));

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

      expect(effects.updateCurrentAdderOrElevationValue$).toSatisfyOnFlush(() => {
        expect(canvasManager.setElevation).not.toHaveBeenCalled();
      });
    });
  });

  describe('zoomCanvasWithStep$', () => {
    it('should zoom canvas with step', () => {
      jest.spyOn(ActiveCanvas, 'changeZoom').mockClear();

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.zoomCanvasWithStep({ step: 1.25 }),
      });
      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

      expect(effects.zoomCanvasWithStep$).toSatisfyOnFlush(() => {
        expect(ActiveCanvas.changeZoom).toHaveBeenCalledWith(1.25);
      });
    });
  });

  describe('zoomToActualSize$', () => {
    it('should zoom canvas with step', () => {
      jest.spyOn(ActiveCanvas, 'setActualSize').mockClear();

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.zoomCanvasToActualSize(),
      });
      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

      expect(effects.zoomToActualSize$).toSatisfyOnFlush(() => {
        expect(ActiveCanvas.setActualSize).toHaveBeenCalled();
      });
    });
  });

  describe('zoomToActualSize$', () => {
    it('should zoom canvas with step', () => {
      jest.spyOn(ActiveCanvas, 'fitToViewport').mockClear();

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.zoomCanvasToFitViewport(),
      });
      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

      expect(effects.zoomToFitViewport$).toSatisfyOnFlush(() => {
        expect(ActiveCanvas.fitToViewport).toHaveBeenCalled();
      });
    });
  });

  describe('nextDrawingViewport$', () => {
    it('should set drawing view port on canvasManager and change the selected drawing if loadedDrawing is different', () => {
      const drawingViewport: DrawingViewport = {
        drawingId: 'another-drawing-id',
        viewport: { a: 1, tx: 1, ty: 1 },
      };
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.nextDrawingViewport({ nextDrawingViewport: drawingViewport }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

      expect(effects.nextDrawingViewport$).toSatisfyOnFlush(() => {
        expect(canvasManager.setDrawingView).toHaveBeenCalled();
        expect(drawingsApi.selectDrawing).toHaveBeenCalledExactlyOnceWith('another-drawing-id');

        expect(canvasManager.setDrawingView).toHaveBeenCalledBefore(drawingsApi.selectDrawing as jest.Mock);
      });
    });
    it('should set drawing view port on canvasManager and not change the selected drawing if loadedDrawing is the same', () => {
      const drawingViewport: DrawingViewport = {
        drawingId: 'loaded-drawing-Id',
        viewport: { a: 1, tx: 1, ty: 1 },
      };
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.nextDrawingViewport({ nextDrawingViewport: drawingViewport }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

      expect(effects.nextDrawingViewport$).toSatisfyOnFlush(() => {
        expect(canvasManager.setDrawingView).toHaveBeenCalled();
        expect(drawingsApi.selectDrawing).not.toHaveBeenCalled();
      });
    });
  });

  describe('downloadActiveDrawing$', () => {
    it('should call exportService.exportDrawingWithAnnotations successfully', () => {
      const ungroupedAnnotations = [
        { id: '1', groupId: 'group-id-1' },
        { id: '2', groupId: 'group-id-2' },
      ] as UngroupedAnnotation[];
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.downloadActiveDrawing({ annotations: ungroupedAnnotations }),
      });

      jest.spyOn(drawingsApi, 'selectedDrawing$', 'get').mockReturnValue(of({ id: 'testDrawing' } as Drawing));
      jest.spyOn(annotationSerializer, 'group').mockImplementation((annotations) => {
        return { id: annotations[0].groupId } as AnnotationGroup;
      });
      jest.spyOn(exportService, 'exportDrawingWithAnnotations').mockResolvedValue(undefined);

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

      expect(effects.downloadActiveDrawing$).toSatisfyOnFlush(async () => {
        expect(annotationSerializer.group).toHaveBeenCalledTimes(2);
        expect(annotationSerializer.group).toHaveBeenCalledWith([ungroupedAnnotations[0]]);
        expect(annotationSerializer.group).toHaveBeenCalledWith([ungroupedAnnotations[1]]);

        expect(exportService.exportDrawingWithAnnotations).toHaveBeenCalledWith('testDrawing', [
          { id: 'group-id-1' } as AnnotationGroup,
          { id: 'group-id-2' } as AnnotationGroup,
        ]);
        await TestBed.inject(ApplicationRef).whenStable();
        expect(translocoService.translate).toHaveBeenCalledWith('drawings.drawingExportSuccess');
        expect(toastService.success).toHaveBeenCalled();
      });
    });

    it('should call exportService.exportDrawingWithAnnotations with errors', async () => {
      const ungroupedAnnotations = [{ id: '1' }] as UngroupedAnnotation[];
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.downloadActiveDrawing({ annotations: ungroupedAnnotations }),
      });

      jest.spyOn(drawingsApi, 'selectedDrawing$', 'get').mockReturnValue(of({ id: 'testDrawing' } as Drawing));
      jest.spyOn(annotationSerializer, 'group').mockReturnValue({ id: 'testGroup' } as AnnotationGroup);
      jest.spyOn(exportService, 'exportDrawingWithAnnotations').mockResolvedValue(Promise.reject('error'));

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.downloadActiveDrawing$).toSatisfyOnFlush(async () => {
        expect(annotationSerializer.group).toHaveBeenCalledWith(ungroupedAnnotations);
        expect(exportService.exportDrawingWithAnnotations).toHaveBeenCalledWith('testDrawing', [
          { id: 'testGroup' } as AnnotationGroup,
        ]);
        await TestBed.inject(ApplicationRef).whenStable();
        expect(translocoService.translate).toHaveBeenCalledWith('drawings.drawingExportError');
        expect(toastService.error).toHaveBeenCalled();
      });
    });
  });

  describe('endRun$', () => {
    it('should end the run with false parameter', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.endRun(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.endRun$).toSatisfyOnFlush(() => {
        expect(canvasManager.endRun).toHaveBeenCalledWith(false);
      });
    });
  });

  describe('highlightMeasurementOnHover$', () => {
    it('should highlight measurement on canvas when objects are found', () => {
      const measurementId = 'test-measurement-id';
      const mockObjects = [{ id: measurementId, selectable: true }];

      const selectorGetObjectsByMeasurementIdSpy = jest
        .spyOn(Selector, 'getObjectsByMeasurementId')
        .mockImplementation((id) => {
          return mockObjects as any;
        });

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.highlightMeasurementOnHover({ measurementId }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.highlightMeasurementOnHover$).toSatisfyOnFlush(() => {
        expect(selectorGetObjectsByMeasurementIdSpy).toHaveBeenCalledWith(measurementId);
        expect(annotationOutlineManager.create).toHaveBeenCalledWith([mockObjects]);
      });
    });

    it('should not highlight measurement when no objects are found', () => {
      const measurementId = 'test-measurement-id';

      const selectorGetObjectsByMeasurementIdSpy = jest
        .spyOn(Selector, 'getObjectsByMeasurementId')
        .mockImplementation(() => {
          return [];
        });

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.highlightMeasurementOnHover({ measurementId }),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.highlightMeasurementOnHover$).toSatisfyOnFlush(() => {
        expect(selectorGetObjectsByMeasurementIdSpy).toHaveBeenCalledWith(measurementId);
        expect(annotationOutlineManager.create).not.toHaveBeenCalled();
      });
    });
  });

  describe('clearMeasurementHighlight$', () => {
    it('should clear measurement highlight', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.clearMeasurementHighlight(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.clearMeasurementHighlight$).toSatisfyOnFlush(() => {
        expect(annotationOutlineManager.clear).toHaveBeenCalled();
      });
    });
  });
});
