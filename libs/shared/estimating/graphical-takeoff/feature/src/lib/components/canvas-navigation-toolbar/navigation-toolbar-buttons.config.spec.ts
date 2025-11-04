import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingViewsApi } from '@hcworkspace/shared/estimating/drawing-views/api';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { LeftCanvasPanelType, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, firstValueFrom, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { NavigationToolbarButtonsConfig } from './navigation-toolbar-buttons.config';
import { act } from '@ngrx/effects';

describe('NavigationToolbarButtonsConfig', () => {
  let annotationsApi: AnnotationsApi;
  let drawingsApi: DrawingsApi;
  let drawingCompareApi: DrawingCompareApi;
  let drawingViewsApi: DrawingViewsApi;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let stateService: StateService;
  let translocoService: TranslocoService;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      get annotationGroups$() {
        return of([]);
      },
    });

    drawingsApi = MockService(DrawingsApi, {
      rotateSelectedDrawing() {},
    });
    spyOnAllFunctions(drawingsApi);

    drawingCompareApi = MockService(DrawingCompareApi, {
      isAlignmentInProgress: signal(false),
    });

    drawingViewsApi = MockService(DrawingViewsApi, {});

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      canvasMode: signal(MODES.select),
      leftCanvasPanelContext: signal({ type: LeftCanvasPanelType.None }),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    stateService = MockService(StateService, {
      keyboardShortcuts$: of({
        pan: {key: 'space'},
        actualSize: {key: 'a'},
        fitToWindow: {key: 'f'},
      }),
    });

    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => key as any);

    TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: DrawingViewsApi, useValue: drawingViewsApi },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: StateService, useValue: stateService },
        { provide: TranslocoService, useValue: translocoService },
      ],
    });
  });

  function config() {
    return TestBed.inject(NavigationToolbarButtonsConfig);
  }

  describe('select', () => {
    it('should change canvas mode to select on click', () => {
      const { select } = config();
      select.onClick();
      expect(sharedGraphicalTakeoffFacade.changeCanvasMode).toHaveBeenCalledWith(MODES.select);
    });

    it('should be active when canvas mode is select', async () => {
      const canvasMode = signal(MODES.select);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockImplementation(canvasMode);

      const { select } = config();
      expect(await firstValueFrom(select.isActive$)).toBe(true);

      canvasMode.set(MODES.pan);
      await TestBed.inject(ApplicationRef).whenStable();

      expect(await firstValueFrom(select.isActive$)).toBe(false);
    });

    it('should be disabled if selected drawing is not loaded on canvas and drawing compare alignment is not in progress', async () => {
      drawingsApi.selectedDrawing$ = of({ id: 'test-drawing-id' } as Drawing);
      const loadedDrawingId$ = new BehaviorSubject('test-drawing-id');
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = loadedDrawingId$;
      const isAlignmentInProgress = signal(false);
      jest.spyOn(drawingCompareApi, 'isAlignmentInProgress').mockImplementation(isAlignmentInProgress);

      const { select } = config();
      expect(await firstValueFrom(select.isDisabled$)).toBe(false);

      loadedDrawingId$.next('another-drawing-id');
      expect(await firstValueFrom(select.isDisabled$)).toBe(true);

      loadedDrawingId$.next('test-drawing-id');
      isAlignmentInProgress.set(true);
      expect(await firstValueFrom(select.isDisabled$)).toBe(false);
    });
  });

  describe('pan', () => {
    it('should change canvas mode to pan on click', () => {
      const { pan } = config();
      pan.onClick();
      expect(sharedGraphicalTakeoffFacade.changeCanvasMode).toHaveBeenCalledWith(MODES.pan);
    });

    it('should be active when canvas mode is pan', async () => {
      const canvasMode = signal(MODES.pan);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockImplementation(canvasMode);

      const { pan } = config();
      expect(await firstValueFrom(pan.isActive$)).toBe(true);

      canvasMode.set(MODES.select);
      await TestBed.inject(ApplicationRef).whenStable();

      expect(await firstValueFrom(pan.isActive$)).toBe(false);
    });

    it('should be disabled if selected drawing is not loaded on canvas and drawing compare alignment is not in progress', async () => {
      drawingsApi.selectedDrawing$ = of({ id: 'test-drawing-id' } as Drawing);
      const loadedDrawingId$ = new BehaviorSubject('test-drawing-id');
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = loadedDrawingId$;
      const isAlignmentInProgress = signal(false);
      jest.spyOn(drawingCompareApi, 'isAlignmentInProgress').mockImplementation(isAlignmentInProgress);

      const { pan } = config();
      expect(await firstValueFrom(pan.isDisabled$)).toBe(false);

      loadedDrawingId$.next('another-drawing-id');
      expect(await firstValueFrom(pan.isDisabled$)).toBe(true);

      loadedDrawingId$.next('test-drawing-id');
      isAlignmentInProgress.set(true);
      expect(await firstValueFrom(pan.isDisabled$)).toBe(false);
    });

     it('should set the keyboard shortcut', async () => {
       drawingsApi.selectedDrawing$ = of({ id: 'test-drawing-id' } as Drawing);
      const loadedDrawingId$ = new BehaviorSubject('test-drawing-id');
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = loadedDrawingId$;
      const { pan } = config();
      
      expect(await firstValueFrom(pan.keyboardShortcut.combo$)).toEqual('space');
      expect(pan.keyboardShortcut.description).toEqual('sharedGraphicalTakeoffFeature.takeoff.pan');
    });

  });

  describe('zoomIn', () => {
    it('should zoom canvas with positive step', () => {
      const { zoomIn } = config();
      zoomIn.onClick();
      expect(sharedGraphicalTakeoffFacade.zoomCanvasWithStep).toHaveBeenCalledWith(1.25);
    });

    it('should be disabled if selected drawing is not loaded on canvas and drawing compare alignment is not in progress', async () => {
      drawingsApi.selectedDrawing$ = of({ id: 'test-drawing-id' } as Drawing);
      const loadedDrawingId$ = new BehaviorSubject('test-drawing-id');
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = loadedDrawingId$;
      const isAlignmentInProgress = signal(false);
      jest.spyOn(drawingCompareApi, 'isAlignmentInProgress').mockImplementation(isAlignmentInProgress);

      const { zoomIn } = config();
      expect(await firstValueFrom(zoomIn.isDisabled$)).toBe(false);

      loadedDrawingId$.next('another-drawing-id');
      expect(await firstValueFrom(zoomIn.isDisabled$)).toBe(true);

      loadedDrawingId$.next('test-drawing-id');
      isAlignmentInProgress.set(true);
      expect(await firstValueFrom(zoomIn.isDisabled$)).toBe(false);
    });
  });

  describe('zoomOut', () => {
    it('should zoom canvas with negative step', () => {
      const { zoomOut } = config();
      zoomOut.onClick();
      expect(sharedGraphicalTakeoffFacade.zoomCanvasWithStep).toHaveBeenCalledWith(-1.25);
    });

    it('should be disabled if selected drawing is not loaded on canvas and drawing compare alignment is not in progress', async () => {
      drawingsApi.selectedDrawing$ = of({ id: 'test-drawing-id' } as Drawing);
      const loadedDrawingId$ = new BehaviorSubject('test-drawing-id');
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = loadedDrawingId$;
      const isAlignmentInProgress = signal(false);
      jest.spyOn(drawingCompareApi, 'isAlignmentInProgress').mockImplementation(isAlignmentInProgress);

      const { zoomOut } = config();
      expect(await firstValueFrom(zoomOut.isDisabled$)).toBe(false);

      loadedDrawingId$.next('another-drawing-id');
      expect(await firstValueFrom(zoomOut.isDisabled$)).toBe(true);

      loadedDrawingId$.next('test-drawing-id');
      isAlignmentInProgress.set(true);
      expect(await firstValueFrom(zoomOut.isDisabled$)).toBe(false);
    });
  });

  describe('actualSize', () => {
    it('should zoom canvas to actual size', () => {
      const { actualSize } = config();
      actualSize.onClick();
      expect(sharedGraphicalTakeoffFacade.zoomCanvasToActualSize).toHaveBeenCalled();
    });

    it('should be disabled if selected drawing is not loaded on canvas', async () => {
      drawingsApi.selectedDrawing$ = of({ id: 'test-drawing-id' } as Drawing);
      const loadedDrawingId$ = new BehaviorSubject('test-drawing-id');
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = loadedDrawingId$;

      const { actualSize } = config();
      expect(await firstValueFrom(actualSize.isDisabled$)).toBe(false);

      loadedDrawingId$.next('another-drawing-id');
      expect(await firstValueFrom(actualSize.isDisabled$)).toBe(true);
    });

    it('should set the keyboard shortcut', async () => {
      drawingsApi.selectedDrawing$ = of({ id: 'test-drawing-id' } as Drawing);
      const loadedDrawingId$ = new BehaviorSubject('test-drawing-id');
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = loadedDrawingId$;

      const { actualSize } = config();
      
      expect(await firstValueFrom(actualSize.keyboardShortcut.combo$)).toEqual('a');
      expect(actualSize.keyboardShortcut.description).toEqual('sharedGraphicalTakeoffFeature.takeoff.actualSize');
    });
  });

  describe('fitToWindow', () => {
    it('should zoom canvas to fit viewport', () => {
      const { fitToWindow } = config();
      fitToWindow.onClick();
      expect(sharedGraphicalTakeoffFacade.zoomCanvasToFitViewport).toHaveBeenCalled();
    });

    it('should be disabled if selected drawing is not loaded on canvas', async () => {
      drawingsApi.selectedDrawing$ = of({ id: 'test-drawing-id' } as Drawing);
      const loadedDrawingId$ = new BehaviorSubject('test-drawing-id');
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = loadedDrawingId$;

      const { fitToWindow } = config();
      expect(await firstValueFrom(fitToWindow.isDisabled$)).toBe(false);

      loadedDrawingId$.next('another-drawing-id');
      expect(await firstValueFrom(fitToWindow.isDisabled$)).toBe(true);
    });

     it('should set the keyboard shortcut', async () => {
      drawingsApi.selectedDrawing$ = of({ id: 'test-drawing-id' } as Drawing);
      const loadedDrawingId$ = new BehaviorSubject('test-drawing-id');
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = loadedDrawingId$;

       const { fitToWindow } = config();
      
      expect(await firstValueFrom(fitToWindow.keyboardShortcut.combo$)).toEqual('f');
      expect(fitToWindow.keyboardShortcut.description).toEqual('sharedGraphicalTakeoffFeature.takeoff.fitToWindow');
    });
  });

  describe('rotateDrawingLeft', () => {
    it('should rotate selected drawing by -90 deg', () => {
      const { rotateDrawingLeft } = config();
      rotateDrawingLeft.onClick();
      expect(drawingsApi.rotateSelectedDrawing).toHaveBeenCalledWith(-90);
    });

    it('should be disabled if selected drawing is not loaded, it has annotations, it has views or uses a transform matrix', async () => {
      const loadedDrawingId$ = new BehaviorSubject('test-drawing-id');
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = loadedDrawingId$;
      const selectedDrawing$ = new BehaviorSubject({ id: 'test-drawing-id' } as Drawing);
      drawingsApi.selectedDrawing$ = selectedDrawing$;
      const annotationGroups$ = new BehaviorSubject<AnnotationGroup[]>([]);
      jest.spyOn(annotationsApi, 'annotationGroups$', 'get').mockReturnValue(annotationGroups$);
      const allViews$ = new BehaviorSubject<View[]>([]);
      drawingViewsApi.allViews$ = allViews$;

      const { rotateDrawingLeft } = config();

      const enabledText = 'drawingsFeature.takeoff.footer.rotateLeft';
      const disabledText = 'drawingsFeature.takeoff.footer.unableToRotate';

      // enabled
      expect(await firstValueFrom(rotateDrawingLeft.isDisabled$)).toBe(false);
      expect(await firstValueFrom(rotateDrawingLeft.tooltipText$)).toBe(enabledText);

      // disabled: drawing not loaded
      loadedDrawingId$.next('another-drawing-id');
      expect(await firstValueFrom(rotateDrawingLeft.isDisabled$)).toBe(true);
      expect(await firstValueFrom(rotateDrawingLeft.tooltipText$)).toBe(enabledText);
      loadedDrawingId$.next('test-drawing-id');

      // disabled: drawing has annotations
      annotationGroups$.next([{ id: 'test-annotation-group' } as AnnotationGroup]);
      expect(await firstValueFrom(rotateDrawingLeft.isDisabled$)).toBe(true);
      expect(await firstValueFrom(rotateDrawingLeft.tooltipText$)).toBe(disabledText);
      annotationGroups$.next([]);

      // disabled: drawing has views
      allViews$.next([{ drawingId: 'test-drawing-id' } as View]);
      expect(await firstValueFrom(rotateDrawingLeft.isDisabled$)).toBe(true);
      expect(await firstValueFrom(rotateDrawingLeft.tooltipText$)).toBe(disabledText);
      allViews$.next([]);

      // disabled: drawing has transform matrix
      selectedDrawing$.next({
        id: 'test-drawing-id',
        transformMatrix: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 },
      } as Drawing);
      expect(await firstValueFrom(rotateDrawingLeft.isDisabled$)).toBe(true);
      expect(await firstValueFrom(rotateDrawingLeft.tooltipText$)).toBe(disabledText);
    });
  });

  describe('rotateDrawingRight', () => {
    it('should rotate selected drawing by 90 deg', () => {
      const { rotateDrawingRight } = config();
      rotateDrawingRight.onClick();
      expect(drawingsApi.rotateSelectedDrawing).toHaveBeenCalledWith(90);
    });

    it('should be disabled if selected drawing is not loaded, it has annotations, it has views or uses a transform matrix', async () => {
      const loadedDrawingId$ = new BehaviorSubject('test-drawing-id');
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = loadedDrawingId$;
      const selectedDrawing$ = new BehaviorSubject({ id: 'test-drawing-id' } as Drawing);
      drawingsApi.selectedDrawing$ = selectedDrawing$;
      const annotationGroups$ = new BehaviorSubject<AnnotationGroup[]>([]);
      jest.spyOn(annotationsApi, 'annotationGroups$', 'get').mockReturnValue(annotationGroups$);
      const allViews$ = new BehaviorSubject<View[]>([]);
      drawingViewsApi.allViews$ = allViews$;

      const { rotateDrawingRight } = config();

      const enabledText = 'drawingsFeature.takeoff.footer.rotateRight';
      const disabledText = 'drawingsFeature.takeoff.footer.unableToRotate';

      // enabled
      expect(await firstValueFrom(rotateDrawingRight.isDisabled$)).toBe(false);
      expect(await firstValueFrom(rotateDrawingRight.tooltipText$)).toBe(enabledText);

      // disabled: drawing not loaded
      loadedDrawingId$.next('another-drawing-id');
      expect(await firstValueFrom(rotateDrawingRight.isDisabled$)).toBe(true);
      expect(await firstValueFrom(rotateDrawingRight.tooltipText$)).toBe(enabledText);
      loadedDrawingId$.next('test-drawing-id');

      // disabled: drawing has annotations
      annotationGroups$.next([{ id: 'test-annotation-group' } as AnnotationGroup]);
      expect(await firstValueFrom(rotateDrawingRight.isDisabled$)).toBe(true);
      expect(await firstValueFrom(rotateDrawingRight.tooltipText$)).toBe(disabledText);
      annotationGroups$.next([]);

      // disabled: drawing has views
      allViews$.next([{ drawingId: 'test-drawing-id' } as View]);
      expect(await firstValueFrom(rotateDrawingRight.isDisabled$)).toBe(true);
      expect(await firstValueFrom(rotateDrawingRight.tooltipText$)).toBe(disabledText);
      allViews$.next([]);

      // disabled: drawing has transform matrix
      selectedDrawing$.next({
        id: 'test-drawing-id',
        transformMatrix: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 },
      } as Drawing);
      expect(await firstValueFrom(rotateDrawingRight.isDisabled$)).toBe(true);
      expect(await firstValueFrom(rotateDrawingRight.tooltipText$)).toBe(disabledText);
    });
  });

  describe('drawingsPanel', () => {
    it('should toggle left navigation to drawings panel', () => {
      const { drawingsPanel } = config();
      drawingsPanel.onClick();
      expect(sharedGraphicalTakeoffFacade.toggleLeftCanvasPanel).toHaveBeenCalledWith({
        type: LeftCanvasPanelType.Drawings,
      });
    });

    it('should be disabled if selected drawing is not loaded', async () => {
      const loadedDrawingId$ = new BehaviorSubject('test-drawing-id');
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = loadedDrawingId$;
      const selectedDrawing$ = new BehaviorSubject({ id: 'test-drawing-id' } as Drawing);
      drawingsApi.selectedDrawing$ = selectedDrawing$;

      const { drawingsPanel } = config();
      expect(await firstValueFrom(drawingsPanel.isDisabled$)).toEqual(false);

      loadedDrawingId$.next('another-drawing-id');
      expect(await firstValueFrom(drawingsPanel.isDisabled$)).toEqual(true);
    });

    it(`should be active when left navigation context is ${LeftCanvasPanelType.Drawings}`, async () => {
      const leftCanvasPanelContext = signal({ type: LeftCanvasPanelType.Drawings });
      jest.spyOn(sharedGraphicalTakeoffFacade, 'leftCanvasPanelContext').mockImplementation(leftCanvasPanelContext);

      const { drawingsPanel } = config();

      expect(await firstValueFrom(drawingsPanel.isActive$)).toBe(true);

      leftCanvasPanelContext.set({ type: LeftCanvasPanelType.None });
      await TestBed.inject(ApplicationRef).whenStable();
      expect(await firstValueFrom(drawingsPanel.isActive$)).toEqual(false);
    });
  });

  describe('annotationFiltersPanel', () => {
    it('should toggle left navigation to annotation filters panel', () => {
      const { annotationFiltersPanel } = config();
      annotationFiltersPanel.onClick();
      expect(sharedGraphicalTakeoffFacade.toggleLeftCanvasPanel).toHaveBeenCalledWith({
        type: LeftCanvasPanelType.AnnotationFilters,
      });
    });

    it('should be disabled if selected drawing is not loaded', async () => {
      const loadedDrawingId$ = new BehaviorSubject('test-drawing-id');
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = loadedDrawingId$;
      const selectedDrawing$ = new BehaviorSubject({ id: 'test-drawing-id' } as Drawing);
      drawingsApi.selectedDrawing$ = selectedDrawing$;

      const { annotationFiltersPanel } = config();
      expect(await firstValueFrom(annotationFiltersPanel.isDisabled$)).toEqual(false);

      loadedDrawingId$.next('another-drawing-id');
      expect(await firstValueFrom(annotationFiltersPanel.isDisabled$)).toEqual(true);
    });

    it(`should be active when left navigation context is ${LeftCanvasPanelType.AnnotationFilters}`, async () => {
      const leftCanvasPanelContext = signal({ type: LeftCanvasPanelType.AnnotationFilters });
      jest.spyOn(sharedGraphicalTakeoffFacade, 'leftCanvasPanelContext').mockImplementation(leftCanvasPanelContext);

      const { annotationFiltersPanel } = config();

      expect(await firstValueFrom(annotationFiltersPanel.isActive$)).toBe(true);

      leftCanvasPanelContext.set({ type: LeftCanvasPanelType.None });
      await TestBed.inject(ApplicationRef).whenStable();
      expect(await firstValueFrom(annotationFiltersPanel.isActive$)).toEqual(false);
    });
  });

  describe('viewsPanel', () => {
    it('should toggle left navigation to views panel', () => {
      const { viewsPanel } = config();
      viewsPanel.onClick();
      expect(sharedGraphicalTakeoffFacade.toggleLeftCanvasPanel).toHaveBeenCalledWith({
        type: LeftCanvasPanelType.Views,
      });
    });

    it('should be disabled if selected drawing is not loaded', async () => {
      const loadedDrawingId$ = new BehaviorSubject('test-drawing-id');
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = loadedDrawingId$;
      const selectedDrawing$ = new BehaviorSubject({ id: 'test-drawing-id' } as Drawing);
      drawingsApi.selectedDrawing$ = selectedDrawing$;

      const { viewsPanel } = config();
      expect(await firstValueFrom(viewsPanel.isDisabled$)).toEqual(false);

      loadedDrawingId$.next('another-drawing-id');
      expect(await firstValueFrom(viewsPanel.isDisabled$)).toEqual(true);
    });

    it(`should be active when left navigation context is ${LeftCanvasPanelType.Views}`, async () => {
      const leftCanvasPanelContext = signal({ type: LeftCanvasPanelType.Views });
      jest.spyOn(sharedGraphicalTakeoffFacade, 'leftCanvasPanelContext').mockImplementation(leftCanvasPanelContext);

      const { viewsPanel } = config();

      expect(await firstValueFrom(viewsPanel.isActive$)).toBe(true);

      leftCanvasPanelContext.set({ type: LeftCanvasPanelType.None });
      await TestBed.inject(ApplicationRef).whenStable();
      expect(await firstValueFrom(viewsPanel.isActive$)).toEqual(false);
    });
  });
});
