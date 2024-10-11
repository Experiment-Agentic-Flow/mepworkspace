import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  CountTakeoffAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { ISO_IMPERIAL_SCALE_ID, MODES, MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, NEVER, Observable, of, Subject } from 'rxjs';
import { ActiveCanvasService } from '../framework/+state/active.canvas.service';

import { signal } from '@angular/core';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  activateAddToRunTool,
  activateAutoCountMissedSymbolsTool,
  activateAutoCountTool,
  activateAutoRenameDrawingTool,
  cancelRun,
  changeCanvasMode,
  copy,
  disableTakeoffEditing,
  disconnect,
  drawSearchResults,
  getExistingCounts,
  getExistingCountsResults,
  openLayerSelector,
  openStyleSelector,
  paste,
  resetActiveTool,
  selectAnnotationsByGroupIds,
  selectAnnotationsByTakeoffIds,
  setDpi,
  setLoadedDrawing,
  setPendingCalibration,
  setPolarMode,
  toggleAddersAndElevations,
  toggleAddImageNoProjectPopup,
  toggleIsCanvasViewportSet,
  toggleIsCrossHairEnabled,
  toggleIsInitializedCanvasManager,
  togglePolarOverride,
  uncountAnnotation,
  undoInRun,
} from './shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffFacade } from './shared-graphical-takeoff.facade';
import { PendingCalibration } from './shared-graphical-takeoff.reducer';

describe('SharedGraphicalTakeoffFacade', () => {
  let facade: SharedGraphicalTakeoffFacade;
  let actions$: Observable<any>;
  let activeCanvasService: ActiveCanvasService;
  let annotationsApi: AnnotationsApi;

  beforeEach(() => {
    activeCanvasService = MockService(ActiveCanvasService, {
      get nextTakeoff() {
        return undefined;
      },
      get nextTakeoff$() {
        return EMPTY;
      },
      get currentMultiPageRunInfo() {
        return null;
      },
      loadAnnotationsRequested$: NEVER,
    });
    spyOnAllFunctions(activeCanvasService);

    annotationsApi = MockService(AnnotationsApi, {
      get annotationQtyOrLinkChanged$() {
        return EMPTY;
      },
      get annotationGroups$() {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [
        SharedGraphicalTakeoffFacade,
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: AnnotationsApi, useValue: annotationsApi },
        provideMockStore(),
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should exist', async () => {
    facade = TestBed.inject(SharedGraphicalTakeoffFacade);
    expect(facade).toBeDefined();
  });

  describe('nextTakeoff$', () => {
    it('should return the next takeoff', () => {
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      expect(subject.nextTakeoff$).toBe(activeCanvasService.nextTakeoff$);
    });
  });

  describe('nextTakeoff', () => {
    it('should return the next takeoff as readonly', () => {
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      expect(subject.nextTakeoff).toBe(activeCanvasService.nextTakeoff);
    });
  });

  describe('takeoffQtyOrLinkChanged', () => {
    it('should return the takeoff ids when annotation groups are saved and quantities or linked/unlinked status changed', (done) => {
      const annotationQtyOrLinkChanged$ = of({
        changedAnnotationGroupIds: ['group-id-changed'],
      });
      const annotationGroups$ = of([
        { id: 'group-id-changed', estimateLineItemId: 'estimate-line-item-id' },
      ] as AnnotationGroup[]);
      spyOnProperty(annotationsApi, 'annotationQtyOrLinkChanged$').and.returnValue(annotationQtyOrLinkChanged$);
      spyOnProperty(annotationsApi, 'annotationGroups$').and.returnValue(annotationGroups$);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.takeoffQtyOrLinkChanged$.subscribe((result) => {
        expect(result).toEqual({ takeoffIds: ['estimate-line-item-id'] });
        done();
      });
    });

    it('should return the takeoff ids when annotation groups that contain multiPageId are saved and quantities or linked/unlinked status changed and there is not a new multi page info', (done) => {
      const annotationQtyOrLinkChanged$ = of({
        changedAnnotationGroupIds: ['group-id-changed'],
      });
      const annotationGroups$ = of([
        { id: 'group-id-changed', estimateLineItemId: 'estimate-line-item-id', multiPageId: 'multi-page-id' },
      ] as AnnotationGroup[]);
      const multiPageRunInfo = { isNew: false } as MultiPageRunInfo;
      spyOnProperty(annotationsApi, 'annotationQtyOrLinkChanged$').and.returnValue(annotationQtyOrLinkChanged$);
      spyOnProperty(annotationsApi, 'annotationGroups$').and.returnValue(annotationGroups$);
      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo').and.returnValue(multiPageRunInfo);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.takeoffQtyOrLinkChanged$.subscribe((result) => {
        expect(result).toEqual({ takeoffIds: ['estimate-line-item-id'] });
        done();
      });
    });

    it('should return the takeoff ids when annotation groups that contain multiPageId are saved and quantities or linked/unlinked status changed and currentMultiPageRunInfo is null', (done) => {
      const annotationQtyOrLinkChanged$ = of({
        changedAnnotationGroupIds: ['group-id-changed'],
      });
      const annotationGroups$ = of([
        { id: 'group-id-changed', estimateLineItemId: 'estimate-line-item-id', multiPageId: 'multi-page-id' },
      ] as AnnotationGroup[]);
      spyOnProperty(annotationsApi, 'annotationQtyOrLinkChanged$').and.returnValue(annotationQtyOrLinkChanged$);
      spyOnProperty(annotationsApi, 'annotationGroups$').and.returnValue(annotationGroups$);
      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo').and.returnValue(null);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.takeoffQtyOrLinkChanged$.subscribe((result) => {
        expect(result).toEqual({ takeoffIds: ['estimate-line-item-id'] });
        done();
      });
    });

    it('should not return the takeoff ids when annotation groups are saved and quantities or linked/unlinked status changed and the annotation groups do contain the current multiPageId', (done) => {
      const annotationQtyOrLinkChanged$ = of({
        changedAnnotationGroupIds: ['group-id-changed'],
      });
      const annotationGroups$ = of([
        {
          id: 'group-id-changed',
          estimateLineItemId: 'estimate-line-item-id-2',
          multiPageId: 'current-multi-page-id',
        },
      ] as AnnotationGroup[]);
      const multiPageRunInfo = {
        isNew: true,
        multiPageId: 'current-multi-page-id',
      } as MultiPageRunInfo;
      spyOnProperty(annotationsApi, 'annotationQtyOrLinkChanged$').and.returnValue(annotationQtyOrLinkChanged$);
      spyOnProperty(annotationsApi, 'annotationGroups$').and.returnValue(annotationGroups$);
      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo').and.returnValue(multiPageRunInfo);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.takeoffQtyOrLinkChanged$.subscribe((result) => {
        expect(result).toEqual({ takeoffIds: [] });
        done();
      });
    });

    it('should not return the takeoff ids when annotation groups are saved and quantities or linked/unlinked status changed if not estimateLineItemId on annotation groups', (done) => {
      const annotationQtyOrLinkChanged$ = of({
        changedAnnotationGroupIds: ['group-id-changed'],
      });
      const annotationGroups$ = of([{ id: 'group-id-changed', estimateLineItemId: null }] as AnnotationGroup[]);
      spyOnProperty(annotationsApi, 'annotationQtyOrLinkChanged$').and.returnValue(annotationQtyOrLinkChanged$);
      spyOnProperty(annotationsApi, 'annotationGroups$').and.returnValue(annotationGroups$);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.takeoffQtyOrLinkChanged$.subscribe((result) => {
        expect(result).toEqual({ takeoffIds: [] });
        done();
      });
    });

    it('should not return the takeoff ids when no changes on annotations groups', (done) => {
      const annotationQtyOrLinkChanged$ = of({
        changedAnnotationGroupIds: ['group-id-changed'],
      });
      const annotationGroups$ = of([
        { id: 'group-id', estimateLineItemId: 'estimate-line-item-id' },
      ] as AnnotationGroup[]);
      spyOnProperty(annotationsApi, 'annotationQtyOrLinkChanged$').and.returnValue(annotationQtyOrLinkChanged$);
      spyOnProperty(annotationsApi, 'annotationGroups$').and.returnValue(annotationGroups$);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.takeoffQtyOrLinkChanged$.subscribe((result) => {
        expect(result).toEqual({ takeoffIds: [] });
        done();
      });
    });
  });

  describe('toggleAddImageNoProjectPopup', () => {
    it('should dispatch action to toggle show add image without connect popup', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleAddImageNoProjectPopup(true);
      expect(dispatchSpy).toHaveBeenCalledWith(toggleAddImageNoProjectPopup(true));
    });
  });

  describe('selectAnnotationsByTakeoffIds', () => {
    it('should dispatch action to select annotations by takeoff ids', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.selectAnnotationsByTakeoffIds(['1', '2']);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(
        selectAnnotationsByTakeoffIds({ takeoffIds: ['1', '2'], isExternal: false })
      );
    });
  });

  describe('selectAnnotationsByGroupIds', () => {
    it('should dispatch action to select annotations by group ids', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.selectAnnotationsByGroupIds(['1', '2']);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(
        selectAnnotationsByGroupIds({ groupIds: ['1', '2'], isExternal: false })
      );
    });
  });

  describe('drawSearchResults', () => {
    it('should dispatch action to draw search results', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      const resultsToDraw = { searchId: 'testSearchId' } as ResultsToDraw;

      subject.drawSearchResults(resultsToDraw);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(drawSearchResults({ resultsToDraw }));
    });
  });

  describe('getExistingCounts', () => {
    it('should dispatch action to get existing counts and return the result', async () => {
      const store = TestBed.inject(Store);
      const actionsSubject = new Subject<any>();
      actions$ = actionsSubject.asObservable();
      const expectedResult = { counts: [{ centerX: 5 }] } as { counts: Count[] };
      const countableAnnotations = [{ id: '1' }] as CountTakeoffAnnotation[];
      spyOn(store, 'dispatch')
        .withArgs(getExistingCounts({ countableAnnotations }))
        .and.callFake(() => {
          actionsSubject.next(getExistingCountsResults(expectedResult));
        });
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      const result = await subject.getExistingCounts(countableAnnotations);

      expect(result).toEqual(expectedResult.counts);
    });
  });

  describe('activateAutoRenameDrawingTool', () => {
    it('should dispatch action to activate the auto rename drawing tool', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.activateAutoRenameDrawingTool();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(activateAutoRenameDrawingTool());
    });
  });

  describe('activateAutoCountTool', () => {
    it('should dispatch action to activate the autocount tool', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      const secondarySearchArea = { searchId: 'testSearchAreaId' } as SecondarySearchArea;

      subject.activateAutoCountTool(secondarySearchArea);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(activateAutoCountTool({ secondarySearchArea }));
    });
  });

  describe('activateAutoCountMissedSymbolsTool', () => {
    it('should dispatch action to activate the autocount missed symbol tool', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.activateAutoCountMissedSymbolsTool();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(activateAutoCountMissedSymbolsTool());
    });
  });

  describe('copy', () => {
    it('should dispatch action to copy', () => {
      const store = TestBed.inject(Store);
      const copySpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.copy();
      expect(copySpy).toHaveBeenCalledOnceWith(copy());
    });
  });

  describe('paste', () => {
    it('should dispatch action to paste', () => {
      const store = TestBed.inject(Store);
      const pasteSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.paste();
      expect(pasteSpy).toHaveBeenCalledOnceWith(paste());
    });
  });

  describe('undoInRun', () => {
    it('should dispatch action to undo in run', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.undoInRun();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(undoInRun());
    });
  });

  describe('cancelRun', () => {
    [true, false].forEach((isExternal) => {
      it('should dispatch action to cancel run', () => {
        const store = TestBed.inject(Store);
        const dispatchSpy = spyOn(store, 'dispatch');
        const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

        subject.cancelRun(isExternal);
        expect(dispatchSpy).toHaveBeenCalledOnceWith(cancelRun({ isExternal }));
      });
    });
  });

  describe('resetActiveTool', () => {
    it('should dispatch action to reset active tool', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.resetActiveTool();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(resetActiveTool());
    });
  });

  describe('clearNextTakeoff', () => {
    it('should clear next takeoff', () => {
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.clearNextTakeoff();
      expect(activeCanvasService.clearNextTakeoff).toHaveBeenCalled();
    });
  });

  describe('changeCanvasMode', () => {
    it('should dispatch action to change canvas mode', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.changeCanvasMode(MODES.select);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(changeCanvasMode({ mode: MODES.select }));
    });
  });

  describe('setPendingCalibration', () => {
    it('should dispatch action to set pending calibration', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      const calibration = { drawingId: 'drawingId' } as PendingCalibration;

      subject.setPendingCalibration({ drawingId: 'drawingId' });
      expect(dispatchSpy).toHaveBeenCalledOnceWith(setPendingCalibration({ calibration }));
    });
  });

  describe('disableTakeoffEditing', () => {
    it('should dispatch action to disable takeoff editing', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.disableTakeoffEditing(true);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(disableTakeoffEditing({ disable: true }));
    });
  });

  describe('setPolarMode', () => {
    it('should dispatch action to set polar mode', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.setPolarMode(true);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(setPolarMode({ isActive: true }));
    });
  });

  describe('toggleIsInitializedCanvasManager', () => {
    it('should dispatch action to toggle isInitializedCanvasManager', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleIsInitializedCanvasManager(true);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(toggleIsInitializedCanvasManager({ initialize: true }));
    });
  });

  describe('toggleIsCanvasViewportSet', () => {
    it('should dispatch action to toggle isCanvasViewportSet', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleIsCanvasViewportSet(true);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(toggleIsCanvasViewportSet({ isSet: true }));
    });
  });

  describe('toggleIsCrossHairEnabled', () => {
    it('should dispatch action to toggle isCrossHairEnabled', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleIsCrossHairEnabled(true);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(toggleIsCrossHairEnabled({ isEnabled: true }));
    });
  });

  describe('openLayerSelector', () => {
    it('should dispatch action to open layer selector', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.openLayerSelector();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(openLayerSelector());
    });
  });

  describe('openStyleSelector', () => {
    it('should dispatch action to open style selector', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.openStyleSelector();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(openStyleSelector());
    });
  });

  describe('activateAddToRunTool', () => {
    it('should dispatch action to activate add to run tool', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.activateAddToRunTool();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(activateAddToRunTool());
    });
  });

  describe('uncountAnnotation', () => {
    it('should dispatch action to uncount annotation', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.uncountAnnotation();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(uncountAnnotation());
    });
  });

  describe('disconnect', () => {
    it('should dispatch action to disconnect', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.disconnect();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(disconnect());
    });
  });

  describe('togglePolarOverride', () => {
    it('should dispatch action to toggle polar override', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.togglePolarOverride();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(togglePolarOverride());
    });
  });

  describe('toggleAddersAndElevations', () => {
    it('should dispatch action to toggle adders and elevations', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleAddersAndElevations();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(toggleAddersAndElevations());
    });
  });

  describe('setLoadedDrawing', () => {
    it('should dispatch action to set loaded drawing', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      const drawing: Drawing = { id: 'drawingId' } as Drawing;

      subject.setLoadedDrawing(drawing);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(setLoadedDrawing({ drawing }));
    });
  });

  describe('setDpi', () => {
    it('should dispatch action to set dpi', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.setDpi(96);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(setDpi({ dpi: 96 }));
    });
  });

  describe('isIsometric', () => {
    it('should return false for non-iso scale', () => {
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      subject.loadedDrawingScale = signal({
        scaleType: ScaleType.Imperial,
        id: 'test-id',
      } as Scale);
      expect(subject.isIsometric()).toBe(false);
    });

    it('should return true for iso imperial scale', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.loadedDrawingScale = signal({
        scaleType: ScaleType.NoScale,
        id: ISO_IMPERIAL_SCALE_ID,
      } as Scale);

      expect(facade.isIsometric()).toBe(true);
    });

    it('should return true for iso metric scale', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.loadedDrawingScale = signal({
        scaleType: ScaleType.NoScale,
        id: ISO_IMPERIAL_SCALE_ID,
      } as Scale);

      expect(facade.isIsometric()).toBe(true);
    });
  });

  describe('waitDrawingLoadedForAnnotations', () => {
    it('should return true if there are NO annotations', async () => {
      const annotations = [] as UngroupedAnnotation[];
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.loadedDrawingId$ = EMPTY;
      const drawingLoaded = await facade.waitDrawingLoadedForAnnotations(annotations);

      expect(drawingLoaded).toEqual(true);
    });

    it('should return true if drawing is already loaded', async () => {
      const annotations = [
        {
          id: 'circle-id-1',
          drawingId: 'drawing-id',
        },
        {
          id: 'line-id',
          drawingId: 'drawing-id',
        },
        {
          id: 'circle-id-2',
          drawingId: 'drawing-id',
        },
      ] as UngroupedAnnotation[];

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.loadedDrawingId$ = of('drawing-id');
      const drawingLoaded = await facade.waitDrawingLoadedForAnnotations(annotations);

      expect(drawingLoaded).toEqual(true);
    });

    it('should return true after drawing is loaded if not already loaded, but not before', fakeAsync(() => {
      const annotations = [
        {
          id: 'circle-id-1',
          drawingId: 'drawing-a',
        },
        {
          id: 'line-id',
          drawingId: 'drawing-a',
        },
        {
          id: 'circle-id-2',
          drawingId: 'drawing-a',
        },
      ] as UngroupedAnnotation[];

      const loadedDrawingIdSubject = new Subject<string>();
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.loadedDrawingId$ = loadedDrawingIdSubject.asObservable();

      loadedDrawingIdSubject.next('drawing-b');

      let loaded = undefined;
      facade.waitDrawingLoadedForAnnotations(annotations).then((_loaded) => {
        loaded = _loaded;
      });

      tick();
      expect(loaded).toBe(undefined);

      loadedDrawingIdSubject.next('drawing-a');

      tick();
      expect(loaded).toBe(true);
    }));

    it('should return false if another request for load annotations was made', async () => {
      const annotations = [
        {
          id: 'circle-id-1',
          drawingId: 'drawing-id',
        },
        {
          id: 'line-id',
          drawingId: 'drawing-id',
        },
        {
          id: 'circle-id-2',
          drawingId: 'drawing-id',
        },
      ] as UngroupedAnnotation[];

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.loadedDrawingId$ = EMPTY;
      const pWaitDrawingLoaded = facade.waitDrawingLoadedForAnnotations(annotations);
      activeCanvasService.emitLoadAnnotationsRequested();
      const waitDrawingLoaded = await pWaitDrawingLoaded;

      expect(waitDrawingLoaded).toEqual(false);
    });

    it('should still return true if waiting after load annotations was requested', async () => {
      const annotations = [
        {
          id: 'circle-id-1',
          drawingId: 'drawing-id',
        },
        {
          id: 'line-id',
          drawingId: 'drawing-id',
        },
        {
          id: 'circle-id-2',
          drawingId: 'drawing-id',
        },
      ] as UngroupedAnnotation[];

      const loadedDrawingIdSubject = new Subject<string>();
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.loadedDrawingId$ = loadedDrawingIdSubject.asObservable();

      const loadAnnotationsRequestedSubject = new Subject<void>();
      activeCanvasService.loadAnnotationsRequested$ = loadAnnotationsRequestedSubject.asObservable();

      const firstLoadPromise = facade.waitDrawingLoadedForAnnotations(annotations);

      loadAnnotationsRequestedSubject.next(); // this should cause the first load to return false

      const secondLoadPromise = facade.waitDrawingLoadedForAnnotations(annotations); // this should still return true when the drawing is loaded, because it started waiting after load was requested

      const firstLoad = await firstLoadPromise;
      expect(firstLoad).toEqual(false);

      loadedDrawingIdSubject.next('drawing-id');
      const secondLoad = await secondLoadPromise;
      expect(secondLoad).toEqual(true);
    });
  });

  describe('whenCanvasManagerIsInitialized', () => {
    it('should only call the given callback when canvas manager is initialized', () => {
      const callback = jasmine.createSpy('callback');
      const isInitializedCanvasManager = new BehaviorSubject<boolean>(false);

      facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.isInitializedCanvasManager$ = isInitializedCanvasManager;

      facade.whenCanvasManagerIsInitialized(callback);

      expect(callback).not.toHaveBeenCalled();

      isInitializedCanvasManager.next(true);
      expect(callback).toHaveBeenCalled();
    });

    it('should only call the given callback immediately if canvas manager is already initialized', () => {
      const callback = jasmine.createSpy('callback');

      facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.isInitializedCanvasManager$ = of(true);

      facade.whenCanvasManagerIsInitialized(callback);

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('whenViewportIsSet', () => {
    it('should call the given callback when viewport is set', () => {
      const callback = jasmine.createSpy('callback');

      facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.isCanvasViewportSet$ = of(true);

      facade.whenViewportIsSet(callback);

      expect(callback).toHaveBeenCalled();
    });

    it('should not call the given callback when viewport is set', () => {
      const callback = jasmine.createSpy('callback');

      facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.isCanvasViewportSet$ = of(false);
      
      facade.whenViewportIsSet(callback);

      expect(callback).not.toHaveBeenCalled();
    });
  });
});
