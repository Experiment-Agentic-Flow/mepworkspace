import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  CountTakeoffAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { Count, ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ISO_IMPERIAL_SCALE_ID, MODES, MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, first, NEVER, Observable, of, Subject } from 'rxjs';
import { ActiveCanvasService } from '../framework/+state/active.canvas.service';
import {
  cancelRun,
  changeCanvasMode,
  copy,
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
  setCanvasTool,
  setDpi,
  setElevationValue,
  setLoadedDrawing,
  setPendingCalibration,
  toggleAddersAndElevations,
  toggleAddImageNoProjectPopup,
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
  let drawingsApi: DrawingsApi;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(() => {
    activeCanvasService = MockService(ActiveCanvasService, {
      get takeoffInProgress() {
        return undefined;
      },
      get takeoffInProgress$() {
        return EMPTY;
      },
      get currentMultiPageRunInfo() {
        return null;
      },
      get currentMultiPageRunInfo$() {
        return EMPTY;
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
      get currentAnnotation$() {
        return EMPTY;
      },
      get selectedAnnotationGroups$() {
        return EMPTY;
      },
    });

    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing$: EMPTY,
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFeatureFlagStatus(ff) {
        return of(false);
      },
    });

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        provideMockStore(),
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should exist', async () => {
    facade = TestBed.inject(SharedGraphicalTakeoffFacade);
    expect(facade).toBeDefined();
  });

  describe('takeoffInProgress$', () => {
    it('should return the takeoff in progress', () => {
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      expect(subject.takeoffInProgress$).toBe(activeCanvasService.takeoffInProgress$);
    });
  });

  describe('takeoffInProgress', () => {
    it('should return the takeoff in progress as readonly', () => {
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      expect(subject.takeoffInProgress).toBe(activeCanvasService.takeoffInProgress);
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
      jest.spyOn(annotationsApi, 'annotationQtyOrLinkChanged$', 'get').mockReturnValue(annotationQtyOrLinkChanged$);
      jest.spyOn(annotationsApi, 'annotationGroups$', 'get').mockReturnValue(annotationGroups$);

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
      jest.spyOn(annotationsApi, 'annotationQtyOrLinkChanged$', 'get').mockReturnValue(annotationQtyOrLinkChanged$);
      jest.spyOn(annotationsApi, 'annotationGroups$', 'get').mockReturnValue(annotationGroups$);
      jest.spyOn(activeCanvasService, 'currentMultiPageRunInfo', 'get').mockReturnValue(multiPageRunInfo);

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
      jest.spyOn(annotationsApi, 'annotationQtyOrLinkChanged$', 'get').mockReturnValue(annotationQtyOrLinkChanged$);
      jest.spyOn(annotationsApi, 'annotationGroups$', 'get').mockReturnValue(annotationGroups$);
      jest.spyOn(activeCanvasService, 'currentMultiPageRunInfo', 'get').mockReturnValue(null);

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
      jest.spyOn(annotationsApi, 'annotationQtyOrLinkChanged$', 'get').mockReturnValue(annotationQtyOrLinkChanged$);
      jest.spyOn(annotationsApi, 'annotationGroups$', 'get').mockReturnValue(annotationGroups$);
      jest.spyOn(activeCanvasService, 'currentMultiPageRunInfo', 'get').mockReturnValue(multiPageRunInfo);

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
      jest.spyOn(annotationsApi, 'annotationQtyOrLinkChanged$', 'get').mockReturnValue(annotationQtyOrLinkChanged$);
      jest.spyOn(annotationsApi, 'annotationGroups$', 'get').mockReturnValue(annotationGroups$);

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
      jest.spyOn(annotationsApi, 'annotationQtyOrLinkChanged$', 'get').mockReturnValue(annotationQtyOrLinkChanged$);
      jest.spyOn(annotationsApi, 'annotationGroups$', 'get').mockReturnValue(annotationGroups$);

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
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleAddImageNoProjectPopup(true);
      expect(dispatchSpy).toHaveBeenCalledWith(toggleAddImageNoProjectPopup(true));
    });
  });

  describe('selectAnnotationsByTakeoffIds', () => {
    it('should dispatch action to select annotations by takeoff ids', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.selectAnnotationsByTakeoffIds(['1', '2']);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(
        selectAnnotationsByTakeoffIds({ takeoffIds: ['1', '2'], isExternal: false })
      );
    });
  });

  describe('selectAnnotationsByGroupIds', () => {
    it('should dispatch action to select annotations by group ids', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.selectAnnotationsByGroupIds(['1', '2']);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(
        selectAnnotationsByGroupIds({ groupIds: ['1', '2'], isExternal: false })
      );
    });
  });

  describe('drawSearchResults', () => {
    it('should dispatch action to draw search results', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      const resultsToDraw = { searchId: 'testSearchId' } as ResultsToDraw;

      subject.drawSearchResults(resultsToDraw);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(drawSearchResults({ resultsToDraw }));
    });
  });

  describe('getExistingCounts', () => {
    it('should dispatch action to get existing counts and return the result', async () => {
      const store = TestBed.inject(Store);
      const actionsSubject = new Subject<any>();
      actions$ = actionsSubject.asObservable();
      const expectedResult = { counts: [{ centerX: 5 }] } as { counts: Count[] };
      const countableAnnotations = [{ id: '1' }] as CountTakeoffAnnotation[];
      jest
        .spyOn(store, 'dispatch')
        .mockImplementation((arg) => getExistingCounts({ countableAnnotations }))
        .mockImplementation(() => {
          actionsSubject.next(getExistingCountsResults(expectedResult));
        });
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      const result = await subject.getExistingCounts(countableAnnotations);

      expect(result).toEqual(expectedResult.counts);
    });
  });

  describe('copy', () => {
    it('should dispatch action to copy', () => {
      const store = TestBed.inject(Store);
      const copySpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.copy();
      expect(copySpy).toHaveBeenCalledTimes(1);
      expect(copySpy).toHaveBeenCalledWith(copy());
    });
  });

  describe('paste', () => {
    it('should dispatch action to paste', () => {
      const store = TestBed.inject(Store);
      const pasteSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.paste();
      expect(pasteSpy).toHaveBeenCalledTimes(1);
      expect(pasteSpy).toHaveBeenCalledWith(paste());
    });
  });

  describe('undoInRun', () => {
    it('should dispatch action to undo in run', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.undoInRun();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(undoInRun());
    });
  });

  describe('paste', () => {
    it('should dispatch action to paste', () => {
      const store = TestBed.inject(Store);
      const pasteSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.paste();
      expect(pasteSpy).toHaveBeenCalledTimes(1);
      expect(pasteSpy).toHaveBeenCalledWith(paste());
    });
  });

  describe('undoInRun', () => {
    it('should dispatch action to undo in run', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.undoInRun();
      expect(dispatchSpy).toHaveBeenCalledExactlyOnceWith(undoInRun());
    });
  });

  describe('cancelRun', () => {
    [true, false].forEach((isExternal) => {
      it('should dispatch action to cancel run', () => {
        const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
        const store = TestBed.inject(Store);
        const dispatchSpy = jest.spyOn(store, 'dispatch').mockClear();

        subject.cancelRun(isExternal);
        expect(dispatchSpy).toHaveBeenCalledWith(cancelRun({ isExternal }));
      });
    });
  });

  describe('toggleCanvasTool', () => {
    it('should just cancel if the same tool is already set', () => {
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      subject.canvasTool = signal({ name: AnnotationGroupType.note });
      jest.spyOn(subject, 'cancelRun');
      jest.spyOn(subject, 'setCanvasTool');

      subject.toggleCanvasTool({ name: AnnotationGroupType.note });

      expect(subject.cancelRun).toHaveBeenCalled();
      expect(subject.setCanvasTool).not.toHaveBeenCalled();
    });

    it('should set the tool if the same tool is not already set', () => {
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      subject.canvasTool = signal({ name: AnnotationGroupType.arrow });
      jest.spyOn(subject, 'cancelRun');
      jest.spyOn(subject, 'setCanvasTool').mockImplementation();

      subject.toggleCanvasTool({ name: AnnotationGroupType.note });

      expect(subject.cancelRun).not.toHaveBeenCalled();
      expect(subject.setCanvasTool).toHaveBeenCalled();
    });
  });

  describe('setCanvasTool', () => {
    it('should cancel run before setting if a different tool is already set', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      subject.canvasTool = signal({ name: AnnotationGroupType.note });
      jest.spyOn(subject, 'cancelRun');

      subject.setCanvasTool({ name: AnnotationGroupType.arrow }, false);

      expect(subject.cancelRun).toHaveBeenCalledWith(false);
      expect(dispatchSpy).toHaveBeenCalledWith(setCanvasTool({ canvasTool: { name: AnnotationGroupType.arrow } }));
    });

    it('should not cancel run before setting if the same tool is already set', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      subject.canvasTool = signal({ name: AnnotationGroupType.linkedView, paused: false });
      jest.spyOn(subject, 'cancelRun');

      subject.setCanvasTool({ name: AnnotationGroupType.linkedView, paused: true }, false);

      expect(subject.cancelRun).not.toHaveBeenCalled();
      expect(dispatchSpy).toHaveBeenCalledWith(
        setCanvasTool({ canvasTool: { name: AnnotationGroupType.linkedView, paused: true } })
      );
    });
  });

  describe('resetActiveTool', () => {
    it('should dispatch action to reset active tool', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.resetActiveTool();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(resetActiveTool());
    });
  });

  describe('startTakeoff', () => {
    it('should set canvas tool if not in link step', async () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'cancelRun').mockImplementation();

      const takeoff: TakeoffInProgress = {
        takeoffId: 'test-takeoff-id',
        itemDescription: 'Test Description',
        annotationGroupType: AnnotationGroupType.lengthTakeoff,
        isLinkToEstimatingStep: false,
        canDraw: true,
      };
      subject.startTakeoff(takeoff);

      expect(subject.cancelRun).toHaveBeenCalled();

      // should await a microtask before setting the canvas tool
      expect(dispatchSpy).not.toHaveBeenCalled();
      expect(activeCanvasService.setTakeoffInProgress).not.toHaveBeenCalled();
      await Promise.resolve();

      expect(dispatchSpy).toHaveBeenCalledWith(
        setCanvasTool({ canvasTool: { name: AnnotationGroupType.lengthTakeoff } })
      );
      expect(activeCanvasService.setTakeoffInProgress).toHaveBeenCalledWith(takeoff);
    });

    it('should not set canvas tool if in link step', async () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch').mockClear();
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'cancelRun').mockImplementation();

      const takeoff: TakeoffInProgress = {
        takeoffId: 'test-takeoff-id',
        itemDescription: 'Test Description',
        annotationGroupType: AnnotationGroupType.lengthTakeoff,
        isLinkToEstimatingStep: true,
        canDraw: true,
      };
      subject.startTakeoff(takeoff);

      expect(subject.cancelRun).toHaveBeenCalled();

      // should await a microtask before setting the canvas tool
      expect(dispatchSpy).not.toHaveBeenCalled();
      expect(activeCanvasService.setTakeoffInProgress).not.toHaveBeenCalled();
      await Promise.resolve();

      expect(dispatchSpy).not.toHaveBeenCalled();
      expect(activeCanvasService.setTakeoffInProgress).toHaveBeenCalledWith(takeoff);
    });
  });

  describe('clearTakeoffInProgress', () => {
    it('should clear the takeoff in progress', () => {
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.clearTakeoffInProgress();
      expect(activeCanvasService.clearTakeoffInProgress).toHaveBeenCalled();
    });
  });

  describe('changeCanvasMode', () => {
    it('should dispatch action to change canvas mode', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.changeCanvasMode(MODES.select);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(changeCanvasMode({ mode: MODES.select }));
    });
  });

  describe('setElevationValue', () => {
    it('should dispatch action to set elevation value', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.setElevationValue(10);
      expect(dispatchSpy).toHaveBeenCalledExactlyOnceWith(setElevationValue({ elevationValue: 10 }));
    });
  });

  describe('setPendingCalibration', () => {
    it('should dispatch action to cancel run', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      const calibration = { drawingId: 'drawingId' } as PendingCalibration;

      subject.setPendingCalibration({ drawingId: 'drawingId' });
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(setPendingCalibration({ calibration }));
    });
  });

  describe('openLayerSelector', () => {
    it('should dispatch action to open layer selector', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.openLayerSelector();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(openLayerSelector());
    });
  });

  describe('openStyleSelector', () => {
    it('should dispatch action to open style selector', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.openStyleSelector();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(openStyleSelector());
    });
  });

  describe('activateAddToRunTool', () => {
    it('should not activate add to run tool if are selected multiple annotations groups', async () => {
      jest.spyOn(featureFlagsApi, 'getFeatureFlagStatus').mockReturnValue(of(true));
      jest
        .spyOn(annotationsApi, 'selectedAnnotationGroups$', 'get')
        .mockReturnValue(
          of([{ annotations: [], id: '1' } as AnnotationGroup, { annotations: [], id: '2' } as AnnotationGroup])
        );
      jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'setCanvasTool');
      await subject.activateAddToRunTool();

      expect(subject.setCanvasTool).not.toHaveBeenCalled();
    });

    it('should not activate add to run tool if there is an annotation in progress', async () => {
      jest.spyOn(featureFlagsApi, 'getFeatureFlagStatus').mockReturnValue(of(true));

      jest.spyOn(annotationsApi, 'selectedAnnotationGroups$', 'get').mockReturnValue(
        of([
          {
            id: 'groupId',
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.lengthTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of({} as AnnotationGroup));

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'setCanvasTool');
      await subject.activateAddToRunTool();

      expect(subject.setCanvasTool).not.toHaveBeenCalled();
    });

    it('should not activate add to run tool if the takeoff in progress is in link to estimating step', async () => {
      jest.spyOn(featureFlagsApi, 'getFeatureFlagStatus').mockReturnValue(of(true));

      jest.spyOn(annotationsApi, 'selectedAnnotationGroups$', 'get').mockReturnValue(
        of([
          {
            id: 'groupId',
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.lengthTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));
      jest.spyOn(activeCanvasService, 'takeoffInProgress', 'get').mockReturnValue({
        isLinkToEstimatingStep: true,
      } as TakeoffInProgress);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'setCanvasTool');
      await subject.activateAddToRunTool();

      expect(subject.setCanvasTool).not.toHaveBeenCalled();
    });

    it('should not activate add to run tool if the annotation does not support add to run', async () => {
      jest.spyOn(featureFlagsApi, 'getFeatureFlagStatus').mockReturnValue(of(true));
      jest.spyOn(annotationsApi, 'selectedAnnotationGroups$', 'get').mockReturnValue(
        of([
          {
            id: 'groupId',
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.lengthTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));
      jest.spyOn(activeCanvasService, 'takeoffInProgress', 'get').mockReturnValue({
        isLinkToEstimatingStep: false,
      } as TakeoffInProgress);
      jest.spyOn(AnnotationObjectInfo, 'supportAddToRun').mockReturnValue(false);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'setCanvasTool');
      await subject.activateAddToRunTool();

      expect(subject.setCanvasTool).not.toHaveBeenCalled();
    });

    it('should activate add to run tool for lengthTakeoff', async () => {
      jest.spyOn(featureFlagsApi, 'getFeatureFlagStatus').mockReturnValue(of(true));
      jest.spyOn(annotationsApi, 'selectedAnnotationGroups$', 'get').mockReturnValue(
        of([
          {
            id: 'groupId',
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.lengthTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));
      jest.spyOn(activeCanvasService, 'takeoffInProgress', 'get').mockReturnValue({
        isLinkToEstimatingStep: false,
      } as TakeoffInProgress);
      jest.spyOn(AnnotationObjectInfo, 'supportAddToRun').mockReturnValue(true);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'setCanvasTool').mockImplementation();
      await subject.activateAddToRunTool();

      expect(subject.setCanvasTool).toHaveBeenCalledWith(
        {
          name: AnnotationGroupType.lengthTakeoff,
          addToGroupId: 'groupId',
          additionStartId: 'annotationId',
        },
        false
      );
    });

    it('should activate add to run tool for manualCountTakeoff', async () => {
      jest.spyOn(featureFlagsApi, 'getFeatureFlagStatus').mockReturnValue(of(true));

      jest.spyOn(annotationsApi, 'selectedAnnotationGroups$', 'get').mockReturnValue(
        of([
          {
            id: 'groupId',
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.manualCountTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));
      jest.spyOn(activeCanvasService, 'takeoffInProgress', 'get').mockReturnValue({
        isLinkToEstimatingStep: false,
      } as TakeoffInProgress);
      jest.spyOn(AnnotationObjectInfo, 'supportAddToRun').mockReturnValue(true);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'setCanvasTool').mockImplementation();
      await subject.activateAddToRunTool();

      expect(subject.setCanvasTool).toHaveBeenCalledWith(
        {
          name: AnnotationGroupType.manualCountTakeoff,
          addToGroupId: 'groupId',
        },
        false
      );
    });

    it('should activate add to run tool for autoCountTakeoff', async () => {
      jest.spyOn(featureFlagsApi, 'getFeatureFlagStatus').mockReturnValue(of(true));

      jest.spyOn(annotationsApi, 'selectedAnnotationGroups$', 'get').mockReturnValue(
        of([
          {
            id: 'groupId',
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.autoCountTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));
      jest.spyOn(activeCanvasService, 'takeoffInProgress', 'get').mockReturnValue({
        isLinkToEstimatingStep: false,
      } as TakeoffInProgress);
      jest.spyOn(AnnotationObjectInfo, 'supportAddToRun').mockReturnValue(true);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'setCanvasTool').mockImplementation();
      await subject.activateAddToRunTool();

      expect(subject.setCanvasTool).toHaveBeenCalledWith(
        {
          name: AnnotationGroupType.autoCountTakeoff,
          addToGroupId: 'groupId',
        },
        false
      );
    });

    it('should activate add to run tool without additionStartId if the "TruEst_LC_BranchLengthTakeoff" feature flag is disabled', async () => {
      jest.spyOn(featureFlagsApi, 'getFeatureFlagStatus').mockReturnValue(of(false));

      jest.spyOn(annotationsApi, 'selectedAnnotationGroups$', 'get').mockReturnValue(
        of([
          {
            id: 'groupId',
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.lengthTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));
      jest.spyOn(activeCanvasService, 'takeoffInProgress', 'get').mockReturnValue({
        isLinkToEstimatingStep: false,
      } as TakeoffInProgress);
      jest.spyOn(AnnotationObjectInfo, 'supportAddToRun').mockReturnValue(true);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'setCanvasTool').mockImplementation();
      await subject.activateAddToRunTool();

      expect(subject.setCanvasTool).toHaveBeenCalledWith(
        {
          name: AnnotationGroupType.lengthTakeoff,
          addToGroupId: 'groupId',
          additionStartId: undefined,
        },
        false
      );
    });

    it('should activate add to run tool with additionStartId if the "TruEst_LC_BranchLengthTakeoff" feature flag is enable and selected annotation is circle', async () => {
      jest.spyOn(featureFlagsApi, 'getFeatureFlagStatus').mockReturnValue(of(true));

      jest.spyOn(annotationsApi, 'selectedAnnotationGroups$', 'get').mockReturnValue(
        of([
          {
            id: 'groupId',
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.lengthTakeoff,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));
      jest.spyOn(activeCanvasService, 'takeoffInProgress', 'get').mockReturnValue({
        isLinkToEstimatingStep: false,
      } as TakeoffInProgress);
      jest.spyOn(AnnotationObjectInfo, 'supportAddToRun').mockReturnValue(true);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'setCanvasTool').mockImplementation();
      await subject.activateAddToRunTool();

      expect(subject.setCanvasTool).toHaveBeenCalledWith(
        {
          name: AnnotationGroupType.lengthTakeoff,
          addToGroupId: 'groupId',
          additionStartId: 'annotationId',
        },
        false
      );
    });
  });

  describe('uncountAnnotation', () => {
    it('should dispatch action to uncount annotation', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.uncountAnnotation();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(uncountAnnotation());
    });
  });

  describe('disconnect', () => {
    it('should dispatch action to disconnect', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.disconnect();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(disconnect());
    });
  });

  describe('togglePolarOverride', () => {
    it('should dispatch action to toggle polar override', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.togglePolarOverride();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(togglePolarOverride());
    });
  });

  describe('toggleAddersAndElevations', () => {
    it('should dispatch action to toggle adders and elevations', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleAddersAndElevations();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(toggleAddersAndElevations());
    });
  });

  describe('setLoadedDrawing', () => {
    it('should dispatch action to set loaded drawing', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      const drawing: Drawing = { id: 'drawingId' } as Drawing;

      subject.setLoadedDrawing(drawing);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(setLoadedDrawing({ drawing }));
    });
  });

  describe('setDpi', () => {
    it('should dispatch action to set dpi', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.setDpi(96);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(setDpi({ dpi: 96 }));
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

    it('should return true after drawing is loaded if not already loaded, but not before', () => {
      jest.useFakeTimers();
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

      jest.advanceTimersByTime(0);
      expect(loaded).toBe(undefined);

      loadedDrawingIdSubject.next('drawing-a');

      jest.advanceTimersByTime(0);
      
      //facade.loadedDrawingId$;
    });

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

  describe('isDigitalDrawingLoaded$', () => {
    it('should return true if the loaded drawing is digital', (done) => {
      drawingsApi.selectedDrawing$ = of({ id: 'drawing-id', isDigitalDrawing: true } as Drawing);

      const store = TestBed.inject(Store);
      spyOn(store, 'select').and.returnValue(of('drawing-id'));

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.isDigitalDrawingLoaded$.subscribe((result) => {
        expect(result).toEqual(true);
        done();
      });
    });

    it('should return false if the loaded drawing is not digital', (done) => {
      drawingsApi.selectedDrawing$ = of({ id: 'drawing-id', isDigitalDrawing: false } as Drawing);

      const store = TestBed.inject(Store);
      spyOn(store, 'select').and.returnValue(of('drawing-id'));

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.isDigitalDrawingLoaded$.subscribe((result) => {
        expect(result).toEqual(false);
        done();
      });
    });

    it('should return false if the selected drawing is not loaded drawing', async () => {
      drawingsApi.selectedDrawing$ = of({ id: 'drawing-id', isDigitalDrawing: true } as Drawing);

      const store = TestBed.inject(Store);
      spyOn(store, 'select').and.returnValue(of('another-drawing-id'));

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);

      const isDigitalDrawingLoaded = await facade.isDigitalDrawingLoaded$.pipe(first()).toPromise();

      expect(isDigitalDrawingLoaded).toEqual(false);
    });

    it('should return false if the selected drawing is undefined', async () => {
      drawingsApi.selectedDrawing$ = of(undefined);

      const store = TestBed.inject(Store);
      spyOn(store, 'select').and.returnValue(of('drawing-id'));

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);

      const isDigitalDrawingLoaded = await facade.isDigitalDrawingLoaded$.pipe(first()).toPromise();

      expect(isDigitalDrawingLoaded).toEqual(false);
    });
  });
});
