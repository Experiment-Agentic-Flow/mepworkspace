import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupType,
  CountTakeoffAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { Count, ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CanvasSettings, verticalLength } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { ExportService, StateService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { DrawingViewport } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, Observable, of } from 'rxjs';
import { SharedGraphicalTakeoffActions } from '../../+state/shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { CanvasManager } from '../canvas-manager';
import { AnnotationClipboard } from '../clipboard/annotation.clipboard';
import { AnnotationSelectionManager } from '../core/annotation-selection.manager';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';
import { LegendProcessor } from '../legend/legend.processor';
import ActiveCanvas from './active-canvas';
import { SharedGraphicalTakeoffFrameworkEffects } from './shared-graphical-takeoff-framework.effects';

describe('SharedGraphicalTakeoffFrameworkEffects', () => {
  let actions$: Observable<Action>;
  let annotationClipboard: AnnotationClipboard;
  let annotationsApi: AnnotationsApi;
  let annotationSelectionManager: AnnotationSelectionManager;
  let annotationSerializer: AnnotationSerializer;
  let canvasManager: CanvasManager;
  let drawingsApi: DrawingsApi;
  let effects: SharedGraphicalTakeoffFrameworkEffects;
  let exportService: ExportService;
  let featureFlagsApi: FeatureFlagsApi;
  let legendProcessor: LegendProcessor;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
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
      getDrawingIdsByTakeoffIds: jest.fn().mockName('annotationsApi.getDrawingIdsByTakeoffIds'),
    });

    annotationClipboard = MockService(AnnotationClipboard);
    spyOnAllFunctions(annotationClipboard);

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

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn(() => signal(false)),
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

    stateService = MockService(StateService, {
      canvasSettings$: EMPTY,
    });

    annotationSerializer = MockService(AnnotationSerializer);

    exportService = MockService(ExportService);

    translocoService = MockService(TranslocoService);
    spyOnAllFunctions(translocoService);

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    TestBed.configureTestingModule({
      providers: [
        SharedGraphicalTakeoffFrameworkEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: AnnotationClipboard, useValue: annotationClipboard },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationSelectionManager, useValue: annotationSelectionManager },
        { provide: AnnotationSerializer, useValue: annotationSerializer },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: ExportService, useValue: exportService },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: LegendProcessor, useValue: legendProcessor },
        { provide: MepToastService, useValue: toastService },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: StateService, useValue: stateService },
        { provide: TranslocoService, useValue: translocoService },
      ],
    });
  });

  beforeEach(() => {
    DisconnectUtils.isDisconnectIsActive = false;
    PolarUtils.override = false;
    UncountUtils.isUncountedIsActive = false;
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
      await Promise.resolve();
      expect(legendProcessor.refreshLegend).toHaveBeenCalledWith(undefined, [], canvas);

      loadedDrawing.set({ id: 'test-drawing-id' } as Drawing);
      await Promise.resolve();
      expect(legendProcessor.refreshLegend).toHaveBeenCalledWith({ id: 'test-drawing-id' } as Drawing, [], canvas);

      loadedAnnotations.set([{ id: 'test-annotation-id' } as UngroupedAnnotation]);
      await Promise.resolve();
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

      it('should NOT select annotations by takeoff ids on canvas if returned drawingIds are not from current job', async () => {
        actions$ = of(
          SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({
            takeoffIds: ['1', '2'],
            isExternal: false,
          }) as any
        );

        jest
          .spyOn(featureFlagsApi, 'getFlagStatus')
          .mockImplementation((flag) => signal(flag === 'TruEst_LC_SelectTakeoffDrawing'));
        (annotationsApi.getDrawingIdsByTakeoffIds as jest.Mock).mockResolvedValue(['drawingId-from different-job']);
        jest.spyOn(drawingsApi, 'allActiveDrawings$', 'get').mockReturnValue(of([{ id: 'drawingId' } as Drawing]));
        jest.spyOn(sharedGraphicalTakeoffFacade, 'annotationsLoaded$', 'get').mockReturnValue(
          of({
            type: '[SharedGraphicalTakeoff Page] Annotations Loaded',
          } as Action<'[SharedGraphicalTakeoff Page] Annotations Loaded'> & { annotations: UngroupedAnnotation[] })
        );

        effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

        await firstValueFrom(effects.selectAnnotationsByTakeoffIds$);
        await jest.runAllTimersAsync();

        expect(annotationsApi.getDrawingIdsByTakeoffIds).toHaveBeenCalledExactlyOnceWith(['1', '2']);
        expect(drawingsApi.selectDrawing).not.toHaveBeenCalled();
        expect(annotationSelectionManager.selectAnnotationsByTakeoffIds).not.toHaveBeenCalled();
      });

      it('should not select annotations by takeoff ids on canvas if annotations are not loaded on canvas', async () => {
        actions$ = of(
          SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({
            takeoffIds: ['1', '2'],
            isExternal: false,
          }) as any
        );

        jest
          .spyOn(featureFlagsApi, 'getFlagStatus')
          .mockImplementation((flag) => signal(flag === 'TruEst_LC_SelectTakeoffDrawing'));
        (annotationsApi.getDrawingIdsByTakeoffIds as jest.Mock).mockReturnValue(['drawingId']);
        jest.spyOn(drawingsApi, 'allActiveDrawings$', 'get').mockReturnValue(of([{ id: 'drawingId' } as Drawing]));
        jest.spyOn(sharedGraphicalTakeoffFacade, 'annotationsLoaded$', 'get').mockReturnValue(EMPTY);

        effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

        await firstValueFrom(effects.selectAnnotationsByTakeoffIds$);
        await jest.runAllTimersAsync();

        expect(annotationsApi.getDrawingIdsByTakeoffIds).toHaveBeenCalledExactlyOnceWith(['1', '2']);
        expect(drawingsApi.selectDrawing).toHaveBeenCalledExactlyOnceWith('drawingId');
        expect(annotationSelectionManager.selectAnnotationsByTakeoffIds).not.toHaveBeenCalled();
      });

      it('should select drawing then annotations by takeoff ids on canvas', async () => {
        actions$ = of(
          SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({
            takeoffIds: ['1', '2'],
            isExternal: false,
          }) as any
        );

        jest
          .spyOn(featureFlagsApi, 'getFlagStatus')
          .mockImplementation((flag) => signal(flag === 'TruEst_LC_SelectTakeoffDrawing'));
        (annotationsApi.getDrawingIdsByTakeoffIds as jest.Mock).mockReturnValue(['drawingId']);
        jest.spyOn(drawingsApi, 'allActiveDrawings$', 'get').mockReturnValue(of([{ id: 'drawingId' } as Drawing]));
        jest.spyOn(sharedGraphicalTakeoffFacade, 'annotationsLoaded$', 'get').mockReturnValue(
          of({
            type: '[SharedGraphicalTakeoff Page] Annotations Loaded',
          } as Action<'[SharedGraphicalTakeoff Page] Annotations Loaded'> & { annotations: UngroupedAnnotation[] })
        );

        effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

        await firstValueFrom(effects.selectAnnotationsByTakeoffIds$);
        await jest.runAllTimersAsync();

        expect(annotationsApi.getDrawingIdsByTakeoffIds).toHaveBeenCalledExactlyOnceWith(['1', '2']);
        expect(drawingsApi.selectDrawing).toHaveBeenCalledExactlyOnceWith('drawingId');
        expect(annotationSelectionManager.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith(['1', '2'], false);
      });

      it('should not select drawing if ff TruEst_LC_SelectTakeoffDrawing is not available', async () => {
        actions$ = of(
          SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({
            takeoffIds: ['1', '2'],
            isExternal: false,
          }) as any
        );

        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation(() => signal(false));
        (annotationsApi.getDrawingIdsByTakeoffIds as jest.Mock).mockReturnValue(['drawingId']);
        jest.spyOn(drawingsApi, 'allActiveDrawings$', 'get').mockReturnValue(of([{ id: 'drawingId' } as Drawing]));
        jest.spyOn(sharedGraphicalTakeoffFacade, 'annotationsLoaded$', 'get').mockReturnValue(
          of({
            type: '[SharedGraphicalTakeoff Page] Annotations Loaded',
          } as Action<'[SharedGraphicalTakeoff Page] Annotations Loaded'> & { annotations: UngroupedAnnotation[] })
        );

        effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

        await firstValueFrom(effects.selectAnnotationsByTakeoffIds$);
        await jest.runAllTimersAsync();

        expect(annotationsApi.getDrawingIdsByTakeoffIds).not.toHaveBeenCalledExactlyOnceWith(['1', '2']);
        expect(drawingsApi.selectDrawing).not.toHaveBeenCalledExactlyOnceWith('drawingId');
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

  describe('uncountAnnotation$', () => {
    it('should set is uncounted active to true', () => {
      UncountUtils.isUncountedIsActive = false;

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.uncountAnnotation(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.uncountAnnotation$).toSatisfyOnFlush(() => {
        expect(UncountUtils.isUncountedIsActive).toBeTrue();
      });
    });
  });

  describe('disconnect$', () => {
    it('should set DisconnectUtils.isDisconnectIsActive to true', () => {
      expect(DisconnectUtils.isDisconnectIsActive).toBeFalse();

      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.disconnect(),
      });

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.disconnect$).toSatisfyOnFlush(() => {
        expect(DisconnectUtils.isDisconnectIsActive).toBeTrue();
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

  describe('toggleAddersAndElevations$', () => {
    it('should not toggle the adders and elevation pane and set the adder mode on canvas if the active drawing scale is Isometric', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.toggleAddersAndElevations(),
      });

      jest.spyOn(drawingsApi, 'activeDrawingScale$', 'get').mockReturnValue(
        of({
          scaleType: ScaleType.NoScale,
        } as Scale)
      );
      stateService.canvasSettings$ = of({ verticalLength: verticalLength.adder } as CanvasSettings);

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.toggleAddersAndElevations$).toSatisfyOnFlush(() => {
        expect(sharedGraphicalTakeoffFacade.toggleAdderElevationPane).not.toHaveBeenCalled();
        expect(canvasManager.setAdderModeOnCanvas).not.toHaveBeenCalled();
      });
    });

    it('should not toggle the adders and elevation pane and set the adder mode on canvas if the active tool is not length takeoff', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.toggleAddersAndElevations(),
      });

      jest.spyOn(drawingsApi, 'activeDrawingScale$', 'get').mockReturnValue(
        of({
          scaleType: ScaleType.Imperial,
        } as Scale)
      );
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockReturnValue({ name: AnnotationGroupType.arrow });
      stateService.canvasSettings$ = of({ verticalLength: verticalLength.adder } as CanvasSettings);

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.toggleAddersAndElevations$).toSatisfyOnFlush(() => {
        expect(sharedGraphicalTakeoffFacade.toggleAdderElevationPane).not.toHaveBeenCalled();
        expect(canvasManager.setAdderModeOnCanvas).not.toHaveBeenCalled();
      });
    });

    it('should toggle the adders and elevation pane if the active drawing scale is not Isometric and the active tool is length takeoff', () => {
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.toggleAddersAndElevations(),
      });

      jest.spyOn(drawingsApi, 'activeDrawingScale$', 'get').mockReturnValue(
        of({
          scaleType: ScaleType.Imperial,
        } as Scale)
      );
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
        .mockReturnValue({ name: AnnotationGroupType.lengthTakeoff });
      stateService.canvasSettings$ = of({ verticalLength: verticalLength.adder } as CanvasSettings);

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.toggleAddersAndElevations$).toSatisfyOnFlush(() => {
        expect(sharedGraphicalTakeoffFacade.toggleAdderElevationPane).toHaveBeenCalled();
      });
    });

    [
      { adderOrElevationMode: verticalLength.adder, enabled: !ActiveCanvas.isInAdderMode },
      { adderOrElevationMode: verticalLength.elevation, enabled: false },
    ].forEach(({ adderOrElevationMode, enabled }) => {
      it('should set the adder mode on canvas if the active drawing scale is not Isometric and the active tool is length takeoff', () => {
        actions$ = hot('-a', {
          a: SharedGraphicalTakeoffActions.toggleAddersAndElevations(),
        });

        jest.spyOn(drawingsApi, 'activeDrawingScale$', 'get').mockReturnValue(
          of({
            scaleType: ScaleType.Imperial,
          } as Scale)
        );
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'canvasTool')
          .mockReturnValue({ name: AnnotationGroupType.lengthTakeoff });
        stateService.canvasSettings$ = of({ verticalLength: adderOrElevationMode } as CanvasSettings);

        effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
        expect(effects.toggleAddersAndElevations$).toSatisfyOnFlush(() => {
          expect(canvasManager.setAdderModeOnCanvas).toHaveBeenCalledWith(enabled);
        });
      });
    });
  });

  describe('updateCurrentAdderOrElevationValue$', () => {
    it('should set adder value when adder or elevation mode is Adder', () => {
      const currentAdderOrElevationValue = 5;
      actions$ = hot('-a', {
        a: AnnotationsActions.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue),
      });
      stateService.canvasSettings$ = of({ verticalLength: verticalLength.adder } as CanvasSettings);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'isInitializedCanvasManager$', 'get').mockReturnValue(of(true));

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

      expect(effects.updateCurrentAdderOrElevationValue$).toSatisfyOnFlush(() => {
        expect(canvasManager.setAdderValue).toHaveBeenCalledWith(currentAdderOrElevationValue);
      });
    });

    it('should set elevation value when adder or elevation mode is Elevation', () => {
      const currentAdderOrElevationValue = 5;
      actions$ = hot('-a', {
        a: AnnotationsActions.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue),
      });
      stateService.canvasSettings$ = of({ verticalLength: verticalLength.elevation } as CanvasSettings);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'isInitializedCanvasManager$', 'get').mockReturnValue(of(true));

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
      stateService.canvasSettings$ = of({ verticalLength: verticalLength.elevation } as CanvasSettings);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'isInitializedCanvasManager$', 'get').mockReturnValue(of(false));

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);

      expect(effects.updateCurrentAdderOrElevationValue$).toSatisfyOnFlush(() => {
        expect(canvasManager.setAdderValue).not.toHaveBeenCalled();
        expect(canvasManager.setElevation).not.toHaveBeenCalled();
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
      const ungroupedAnnotations = [{ id: '1' }] as UngroupedAnnotation[];
      actions$ = hot('-a', {
        a: SharedGraphicalTakeoffActions.downloadActiveDrawing({ annotations: ungroupedAnnotations }),
      });

      jest.spyOn(drawingsApi, 'selectedDrawing$', 'get').mockReturnValue(of({ id: 'testDrawing' } as Drawing));
      jest.spyOn(annotationSerializer, 'group').mockReturnValue({ id: 'testGroup' } as AnnotationGroup);
      jest.spyOn(exportService, 'exportDrawingWithAnnotations').mockResolvedValue(undefined);

      effects = TestBed.inject(SharedGraphicalTakeoffFrameworkEffects);
      expect(effects.downloadActiveDrawing$).toSatisfyOnFlush(async () => {
        expect(annotationSerializer.group).toHaveBeenCalledWith(ungroupedAnnotations);
        expect(exportService.exportDrawingWithAnnotations).toHaveBeenCalledWith('testDrawing', [
          { id: 'testGroup' } as AnnotationGroup,
        ]);
        await Promise.resolve();
        expect(translocoService.translate).toHaveBeenCalledWith('drawings.drawingExportSuccess');
        expect(toastService.success).toHaveBeenCalled();
      });
    });

    it('should call exportService.exportDrawingWithAnnotations with errors', () => {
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
        await Promise.resolve();
        expect(translocoService.translate).toHaveBeenCalledWith('drawings.drawingExportError');
        expect(toastService.error).toHaveBeenCalled();
      });
    });
  });
});
