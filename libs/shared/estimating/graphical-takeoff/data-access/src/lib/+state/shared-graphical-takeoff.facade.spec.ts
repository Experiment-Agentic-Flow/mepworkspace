import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  CountTakeoffAnnotation,
  LengthTakeoffAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { Count, ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import {
  CancelRunData,
  TakeoffInProgress,
  WorkspaceToCreate,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasTooltipInfo,
  DrawingViewport,
  ISO_IMPERIAL_SCALE_ID,
  LeftCanvasPanelType,
  MODES,
  MultiPageRunInfo,
  PendingCalibrationScale,
  RightCanvasPanelData,
  SelectionInfo,
  SelectionRectangleStatus,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import {
  CanvasSettings,
  UserCompanySettings,
  verticalLength,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { provideMockActions } from '@ngrx/effects/testing';
import { MemoizedSelector, Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Observable, of, Subject } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { AutoBranchingRoutesInfo } from '../framework/auto-branching/auto-branching.manager';
import { SharedGraphicalTakeoffActions } from './shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffFacade } from './shared-graphical-takeoff.facade';
import * as SharedGraphicalTakeoffSelectors from './shared-graphical-takeoff.selectors';

describe('SharedGraphicalTakeoffFacade', () => {
  let facade: SharedGraphicalTakeoffFacade;
  let actions$: Observable<any>;
  let annotationsApi: AnnotationsApi;
  let annotationObjectInfo: AnnotationObjectInfo;
  let estimatesApi: EstimatesApi;
  let featureFlagsApi: FeatureFlagsApi;
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;
  let stateService: StateService;

  beforeEach(() => {
    annotationsApi = MockService(AnnotationsApi, {
      get annotationQtyOrLinkChanged$() {
        return EMPTY;
      },
      get annotationGroups$() {
        return EMPTY;
      },
      get annotationGroups() {
        return signal([] as AnnotationGroup[]);
      },
      get currentAnnotation$() {
        return EMPTY;
      },
      get selectedAnnotationGroups$() {
        return EMPTY;
      },
      get selectedAnnotationGroups() {
        return signal([]);
      },
      get selectedAnnotationIds() {
        return signal([]);
      },
      get currentAdderOrElevationValue() {
        return signal(null as number);
      },
      resetCurrentAnnotationGroup: jest.fn().mockName('resetCurrentAnnotationGroup'),
      setCurrentAnnotationGroup: jest.fn().mockName('setCurrentAnnotationGroup'),
      discardPendingAnnotationGroupsByMultiPageId: jest.fn().mockName('discardPendingAnnotationGroupsByMultiPageId'),
      clearSelectedAnnotations: jest.fn().mockName('clearSelection'),
      setSelectedAnnotations: jest.fn().mockName('setSelectedAnnotations'),
      linkAnnotationGroup: jest.fn().mockName('linkAnnotationGroup'),
    });

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    estimatesApi = MockService(EstimatesApi, {
      selectedSubJob$: of(null),
      selectedSubJob: signal(null),
      selectedEstimate$: of({ id: 'estimate-id' } as Estimate),
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      canvasSettings$: of({} as CanvasSettings),
      canvasSettings: signal({} as CanvasSettings),

      userCompanySettings$: of({} as UserCompanySettings),
      userCompanySettings: signal({} as UserCompanySettings),
    });

    spyOnAllFunctions(sharedUserCompanySettingsApi);

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: SharedUserCompanySettingsApi, useValue: sharedUserCompanySettingsApi },
        { provide: StateService, useValue: stateService },
        provideMockStore(),
        provideMockActions(() => actions$),
      ],
    });
  });

  function fakeSelector<T>(selector: MemoizedSelector<any, T>, fakeResult: Observable<T>) {
    fakeSelectors([[selector, fakeResult]]);
  }

  function fakeSelectors(selectorAndResultsPair: SelectorAndResultsPair<any>[]) {
    const mockStore = TestBed.inject(Store);
    (mockStore.select as jest.Mock).mockImplementation((_selector) => {
      const item = selectorAndResultsPair.find((x) => x[0] === _selector);
      if (item) {
        return item[1];
      }
      return EMPTY;
    });
  }

  type SelectorAndResultsPair<T> = [selector: MemoizedSelector<any, T>, fakeResult: Observable<T>];

  beforeEach(() => {
    const mockStore = TestBed.inject(Store);
    jest.spyOn(mockStore, 'select');

    // ensure that selectors return an EMPTY observable rather than undefined
    fakeSelectors([]);
  });

  it('should exist', async () => {
    facade = TestBed.inject(SharedGraphicalTakeoffFacade);
    expect(facade).toBeDefined();
  });

  describe('adderOrElevationValue', () => {
    it('should return the current adder or elevation value', () => {
      jest
        .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
        .mockImplementation(signal({ verticalLength: verticalLength.adder, adderValue: 5 } as CanvasSettings));
      jest.spyOn(annotationsApi, 'currentAdderOrElevationValue').mockImplementation(signal(10));

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      expect(subject.adderOrElevationValue()).toBe(10);
    });

    it('should return the adder value from settings if current adder or elevation value is not defined and adder is enabled', () => {
      jest
        .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
        .mockImplementation(signal({ verticalLength: verticalLength.adder, adderValue: 5 } as CanvasSettings));
      jest.spyOn(annotationsApi, 'currentAdderOrElevationValue').mockImplementation(signal(null));

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      expect(subject.adderOrElevationValue()).toBe(5);
    });

    it('should return 0 if current adder value is 0, even if adder default is available', () => {
      jest
        .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
        .mockImplementation(signal({ verticalLength: verticalLength.adder, adderValue: 5 } as CanvasSettings));
      jest.spyOn(annotationsApi, 'currentAdderOrElevationValue').mockImplementation(signal(0));

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      expect(subject.adderOrElevationValue()).toBe(0);
    });

    it('should return 0 if current adder or elevation value is not defined and elevation is enabled', () => {
      jest
        .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
        .mockImplementation(signal({ verticalLength: verticalLength.elevation, adderValue: 5 } as CanvasSettings));
      jest.spyOn(annotationsApi, 'currentAdderOrElevationValue').mockImplementation(signal(null));

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      expect(subject.adderOrElevationValue()).toBe(0);
    });
  });

  describe('isAdderEnabled', () => {
    [
      { verticalLengthEnabled: true, verticalLength: verticalLength.adder, expectedValue: true },
      { verticalLengthEnabled: false, verticalLength: verticalLength.adder, expectedValue: false },
      { verticalLengthEnabled: true, verticalLength: verticalLength.elevation, expectedValue: false },
    ].forEach(({ verticalLengthEnabled, verticalLength, expectedValue }) => {
      it(`should return ${expectedValue} if vertical length is ${verticalLengthEnabled} and vertical length is ${verticalLength}`, () => {
        fakeSelector(SharedGraphicalTakeoffSelectors.getVerticalLengthEnabled, of(verticalLengthEnabled));
        jest
          .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
          .mockImplementation(signal({ verticalLength } as CanvasSettings));

        const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

        expect(subject.isAdderEnabled()).toBe(expectedValue);
      });
    });
  });

  describe('isElevationEnabled', () => {
    [
      { verticalLengthEnabled: true, verticalLength: verticalLength.elevation, expectedValue: true },
      { verticalLengthEnabled: false, verticalLength: verticalLength.elevation, expectedValue: false },
      { verticalLengthEnabled: true, verticalLength: verticalLength.adder, expectedValue: false },
    ].forEach(({ verticalLengthEnabled, verticalLength, expectedValue }) => {
      it(`should return ${expectedValue} if vertical length is ${verticalLengthEnabled} and vertical length is ${verticalLength}`, () => {
        fakeSelector(SharedGraphicalTakeoffSelectors.getVerticalLengthEnabled, of(verticalLengthEnabled));
        jest
          .spyOn(sharedUserCompanySettingsApi, 'canvasSettings')
          .mockImplementation(signal({ verticalLength } as CanvasSettings));

        const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

        expect(subject.isElevationEnabled()).toBe(expectedValue);
      });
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
      fakeSelector(SharedGraphicalTakeoffSelectors.getMultiPageRunInfo, of({ isNew: false } as MultiPageRunInfo));
      const annotationQtyOrLinkChanged$ = of({
        changedAnnotationGroupIds: ['group-id-changed'],
      });
      const annotationGroups$ = of([
        { id: 'group-id-changed', estimateLineItemId: 'estimate-line-item-id', multiPageId: 'multi-page-id' },
      ] as AnnotationGroup[]);
      jest.spyOn(annotationsApi, 'annotationQtyOrLinkChanged$', 'get').mockReturnValue(annotationQtyOrLinkChanged$);
      jest.spyOn(annotationsApi, 'annotationGroups$', 'get').mockReturnValue(annotationGroups$);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.takeoffQtyOrLinkChanged$.subscribe((result) => {
        expect(result).toEqual({ takeoffIds: ['estimate-line-item-id'] });
        done();
      });
    });

    it('should return the takeoff ids when annotation groups that contain multiPageId are saved and quantities or linked/unlinked status changed and currentMultiPageRunInfo is null', (done) => {
      fakeSelector(SharedGraphicalTakeoffSelectors.getMultiPageRunInfo, of(null));
      const annotationQtyOrLinkChanged$ = of({
        changedAnnotationGroupIds: ['group-id-changed'],
      });
      const annotationGroups$ = of([
        { id: 'group-id-changed', estimateLineItemId: 'estimate-line-item-id', multiPageId: 'multi-page-id' },
      ] as AnnotationGroup[]);
      jest.spyOn(annotationsApi, 'annotationQtyOrLinkChanged$', 'get').mockReturnValue(annotationQtyOrLinkChanged$);
      jest.spyOn(annotationsApi, 'annotationGroups$', 'get').mockReturnValue(annotationGroups$);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.takeoffQtyOrLinkChanged$.subscribe((result) => {
        expect(result).toEqual({ takeoffIds: ['estimate-line-item-id'] });
        done();
      });
    });

    it('should not return the takeoff ids when annotation groups are saved and quantities or linked/unlinked status changed and the annotation groups do contain the current multiPageId', (done) => {
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getMultiPageRunInfo,
        of({
          isNew: true,
          multiPageId: 'current-multi-page-id',
        } as MultiPageRunInfo)
      );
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

  describe('canLinkToEstimating', () => {
    it('should allow to link', () => {
      jest.spyOn(annotationsApi, 'annotationGroups').mockReturnValue([
        {
          id: 'annotation-group-id',
          annotations: [{ id: 'annotation-id' } as Annotation] as Annotation[],
        } as AnnotationGroup,
      ] as AnnotationGroup[]);
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          takeoffId: 'takeoff-id',
          isLinkToEstimatingStep: true,
          annotationGroupType: AnnotationGroupType.lengthTakeoff,
        } as TakeoffInProgress)
      );
      jest.spyOn(annotationObjectInfo, 'canBeLinkedWithEstimating').mockReturnValue(true);

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.setSelectionInfo({
        groupId: 'annotation-group-id',
        coords: { x: 150, y: 200 },
      } as SelectionInfo);

      expect(facade.canLinkToEstimating()).toEqual(true);
    });

    it('should NOT allow to link if the takeoff in progress step is not isLinkToEstimatingStep', () => {
      jest.spyOn(annotationsApi, 'annotationGroups').mockReturnValue([
        {
          id: 'annotation-group-id',
          annotations: [{ id: 'annotation-id' } as Annotation] as Annotation[],
        } as AnnotationGroup,
      ] as AnnotationGroup[]);
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          takeoffId: 'takeoff-id',
          isLinkToEstimatingStep: false,
          annotationGroupType: AnnotationGroupType.lengthTakeoff,
        } as TakeoffInProgress)
      );
      jest.spyOn(annotationObjectInfo, 'canBeLinkedWithEstimating').mockReturnValue(true);

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.setSelectionInfo({
        groupId: 'annotation-group-id',
        coords: { x: 150, y: 200 },
      } as SelectionInfo);

      expect(facade.canLinkToEstimating()).toEqual(false);
    });

    it('should NOT allow to link if the group based on selection info cannot be linked', () => {
      jest.spyOn(annotationsApi, 'annotationGroups').mockReturnValue([
        {
          id: 'annotation-group-id',
          annotations: [{ id: 'annotation-id' } as Annotation] as Annotation[],
        } as AnnotationGroup,
      ] as AnnotationGroup[]);
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          takeoffId: 'takeoff-id',
          isLinkToEstimatingStep: true,
          annotationGroupType: AnnotationGroupType.lengthTakeoff,
        } as TakeoffInProgress)
      );
      jest.spyOn(annotationObjectInfo, 'canBeLinkedWithEstimating').mockReturnValue(false);

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.setSelectionInfo({
        groupId: 'annotation-group-id',
        coords: { x: 150, y: 200 },
      } as SelectionInfo);

      expect(facade.canLinkToEstimating()).toEqual(false);
    });
  });

  describe('toggleAddImageNoProjectPopup', () => {
    it('should dispatch action to toggle show add image without connect popup', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleAddImageNoProjectPopup(true);
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.toggleAddImageNoProjectPopup(true));
    });
  });

  describe('selectAnnotationsByTakeoffIds', () => {
    it('should dispatch action to select annotations by takeoff ids', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.selectAnnotationsByTakeoffIds({ takeoffIds: ['1', '2'], isExternal: false, drawingId: 'drawing-id' });
      expect(dispatchSpy).toHaveBeenCalledExactlyOnceWith(
        SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds({
          takeoffIds: ['1', '2'],
          isExternal: false,
          drawingId: 'drawing-id',
        })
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
        SharedGraphicalTakeoffActions.selectAnnotationsByGroupIds({ groupIds: ['1', '2'], isExternal: false })
      );
    });
  });

  describe('selectAnnotationsByMeasurementIdsOnDrawing', () => {
    it('should dispatch action to select annotations by measurement ids on drawing', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.selectAnnotationsByMeasurementIdsOnDrawing(['1', '2'], 'drawing-id', true);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.selectAnnotationsByMeasurementIdsOnDrawing({
          measurementIds: ['1', '2'],
          drawingId: 'drawing-id',
          isExternal: true,
        })
      );
    });
  });

  describe('highlightAnnotationGroupOnHover', () => {
    it('should dispatch action to highlight annotation group on hover', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      const id = 'test-id';

      subject.highlightAnnotationGroupOnHover(id);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.highlightAnnotationGroupOnHover({ id }));
    });
  });

  describe('clearAnnotationGroupHighlight', () => {
    it('should dispatch action to clear annotation group highlight', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.clearAnnotationGroupHighlight();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.clearAnnotationGroupHighlight());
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
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.drawSearchResults({ resultsToDraw }));
    });
  });

  describe('getExistingCounts', () => {
    it('should dispatch action to get existing counts and return the result', async () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      actions$ = new Subject();

      const countableAnnotations = [{ id: '1' }] as CountTakeoffAnnotation[];

      const expectedCounts = [{ centerX: 5 }] as Count[];

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      const resultPromise = subject.getExistingCounts(countableAnnotations);

      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.getExistingCounts({ countableAnnotations })
      );
      (actions$ as Subject<any>).next(
        SharedGraphicalTakeoffActions.successfullyCalculatedExistingCounts({ counts: expectedCounts })
      );

      const result = await resultPromise;

      expect(result).toEqual(expectedCounts);
    });
  });

  describe('copy', () => {
    it('should dispatch action to copy', () => {
      const store = TestBed.inject(Store);
      const copySpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.copy();
      expect(copySpy).toHaveBeenCalledTimes(1);
      expect(copySpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.copy());
    });
  });

  describe('paste', () => {
    it('should dispatch action to paste', () => {
      const store = TestBed.inject(Store);
      const pasteSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.paste();
      expect(pasteSpy).toHaveBeenCalledTimes(1);
      expect(pasteSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.paste());
    });
  });

  describe('undoInRun', () => {
    it('should dispatch action to undo in run', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.undoInRun();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.undoInRun());
    });
  });

  describe('paste', () => {
    it('should dispatch action to paste', () => {
      const store = TestBed.inject(Store);
      const pasteSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.paste();
      expect(pasteSpy).toHaveBeenCalledTimes(1);
      expect(pasteSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.paste());
    });
  });

  describe('undoInRun', () => {
    it('should dispatch action to undo in run', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.undoInRun();
      expect(dispatchSpy).toHaveBeenCalledExactlyOnceWith(SharedGraphicalTakeoffActions.undoInRun());
    });
  });

  describe('commit', () => {
    it('should link to estimating if takeoff is in progress and in link to estimating step', () => {
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          isLinkToEstimatingStep: true,
        } as TakeoffInProgress)
      );

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'linkToEstimating').mockImplementation();
      jest.spyOn(subject, 'endRun').mockImplementation();

      subject.commit();

      expect(subject.endRun).not.toHaveBeenCalled();
      expect(subject.linkToEstimating).toHaveBeenCalled();
    });

    it('should end run if takeoff is in progress and not in link to estimating step', () => {
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          isLinkToEstimatingStep: false,
        } as TakeoffInProgress)
      );

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'linkToEstimating').mockImplementation();
      jest.spyOn(subject, 'endRun').mockImplementation();

      subject.commit();

      expect(subject.endRun).toHaveBeenCalled();
      expect(subject.linkToEstimating).not.toHaveBeenCalled();
    });

    it('should end run if takeoff is not in progress', () => {
      fakeSelector(SharedGraphicalTakeoffSelectors.getTakeoffInProgress, of(undefined));

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'linkToEstimating').mockImplementation();
      jest.spyOn(subject, 'endRun').mockImplementation();

      subject.commit();

      expect(subject.endRun).toHaveBeenCalled();
      expect(subject.linkToEstimating).not.toHaveBeenCalled();
    });
  });

  describe('endRun', () => {
    it('should dispatch action to end run', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.endRun();
      expect(dispatchSpy).toHaveBeenCalledExactlyOnceWith(SharedGraphicalTakeoffActions.endRun());
    });
  });

  describe('cancelRun', () => {
    [true, false].forEach((isExternal) => {
      it('should dispatch action to cancel run', () => {
        const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
        const store = TestBed.inject(Store);
        const dispatchSpy = jest.spyOn(store, 'dispatch').mockClear();

        subject.cancelRun(isExternal);
        expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.cancelRun({ isExternal }));
      });
    });
  });

  describe('cancelRunSuccess', () => {
    it('should clear the takeoff in progress, dispatch action to cancel run success, discard pending groups and clear the multi-page run info', () => {
      const data = {} as CancelRunData;
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      subject.multiPageRunInfo = signal({ isNew: false, multiPageId: 'multi-page-id' } as MultiPageRunInfo);

      subject.cancelRunSuccess(data);

      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.clearTakeoffInProgress());
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.cancelRunSuccess(data));
      expect(annotationsApi.discardPendingAnnotationGroupsByMultiPageId).toHaveBeenCalledWith('multi-page-id');
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.clearMultiPageRunInfo());
    });

    describe('clearSelectedAnnotations', () => {
      it('should call annotationsApi.clearSelection', () => {
        const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

        subject.clearSelectedAnnotations();

        expect(annotationsApi.clearSelectedAnnotations).toHaveBeenCalled();
      });
    });

    describe('setSelectedAnnotations', () => {
      it('should call annotationsApi.setSelectedAnnotations', () => {
        const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
        const annotationIds = ['id-1', 'id-2'];

        subject.setSelectedAnnotations(annotationIds, false);

        expect(annotationsApi.setSelectedAnnotations).toHaveBeenCalledWith(annotationIds, false);
      });
    });

    it('should delete the annotation group when cancel run success and new multi-page run', () => {
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getMultiPageRunInfo,
        of({ groupId: 'group-id', isNew: true, multiPageId: 'multi-page-id' } as MultiPageRunInfo)
      );
      const data = {} as CancelRunData;
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.cancelRunSuccess(data);

      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.clearTakeoffInProgress());
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.cancelRunSuccess(data));
      expect(annotationsApi.discardPendingAnnotationGroupsByMultiPageId).toHaveBeenCalledWith('multi-page-id');
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.clearMultiPageRunInfo());
      expect(annotationsApi.discardPendingAnnotationGroupsByMultiPageId).toHaveBeenCalled();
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
      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.setCanvasTool({ canvasTool: { name: AnnotationGroupType.arrow } })
      );
    });

    it('should not cancel run before setting if the same tool is already set', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      subject.canvasTool = signal({
        name: AnnotationGroupType.linkedView,
        currentStep: LinkedViewStep.addingSecondLink,
        paused: false,
      });
      jest.spyOn(subject, 'cancelRun');

      subject.setCanvasTool(
        { name: AnnotationGroupType.linkedView, currentStep: LinkedViewStep.addingSecondLink },
        false
      );

      expect(subject.cancelRun).not.toHaveBeenCalled();
      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.setCanvasTool({
          canvasTool: {
            name: AnnotationGroupType.linkedView,
            currentStep: LinkedViewStep.addingSecondLink,
          },
        })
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
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.resetCanvasTool());
      expect(annotationsApi.resetCurrentAnnotationGroup).toHaveBeenCalled();
    });
  });

  describe('closeSearchText', () => {
    it('should clear highlights and hide search when search is visible', () => {
      // Arrange
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      subject.isSearchTextVisible.set(true);
      jest.spyOn(subject, 'clearTextSearchHighlights');

      // Act
      subject.closeSearchText();

      // Assert
      expect(subject.clearTextSearchHighlights).toHaveBeenCalled();
      expect(subject.isSearchTextVisible()).toBe(false);
    });

    it('should be a no-op when search is not visible', () => {
      // Arrange
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      subject.isSearchTextVisible.set(false);
      jest.spyOn(subject, 'clearTextSearchHighlights');

      // Act
      subject.closeSearchText();

      // Assert
      expect(subject.clearTextSearchHighlights).not.toHaveBeenCalled();
      expect(subject.isSearchTextVisible()).toBe(false);
    });
  });

  describe('startTakeoff', () => {
    it('should close search text when starting takeoff and search is visible', () => {
      // Arrange
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'cancelRun').mockImplementation();
      jest.spyOn(subject, 'closeSearchText');
      subject.isSearchTextVisible.set(true);

      const takeoff: TakeoffInProgress = {
        takeoffId: 'test-takeoff-id',
        itemDescription: 'Test Description',
        annotationGroupType: AnnotationGroupType.lengthTakeoff,
        isLinkToEstimatingStep: false,
        presentation: 'primary',
      };

      // Act
      subject.startTakeoff(takeoff);

      // Assert
      expect(subject.closeSearchText).toHaveBeenCalled();
    });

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
        presentation: 'primary',
      };
      subject.startTakeoff(takeoff);

      expect(subject.cancelRun).toHaveBeenCalled();

      // should await a microtask before setting the canvas tool
      expect(dispatchSpy).not.toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.setCanvasTool({ canvasTool: { name: AnnotationGroupType.lengthTakeoff } })
      );
      expect(dispatchSpy).not.toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.setTakeoffInProgress({ takeoffInProgress: takeoff })
      );
      await TestBed.inject(ApplicationRef).whenStable();

      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.setCanvasTool({ canvasTool: { name: AnnotationGroupType.lengthTakeoff } })
      );
      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.setTakeoffInProgress({ takeoffInProgress: takeoff })
      );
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
        presentation: 'primary',
      };
      subject.startTakeoff(takeoff);

      expect(subject.cancelRun).toHaveBeenCalled();

      // should await a microtask before setting the canvas tool
      expect(dispatchSpy).not.toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.setCanvasTool({ canvasTool: { name: AnnotationGroupType.lengthTakeoff } })
      );
      expect(dispatchSpy).not.toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.setTakeoffInProgress({ takeoffInProgress: takeoff })
      );
      await TestBed.inject(ApplicationRef).whenStable();

      expect(dispatchSpy).not.toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.setCanvasTool({ canvasTool: { name: AnnotationGroupType.lengthTakeoff } })
      );
      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.setTakeoffInProgress({ takeoffInProgress: takeoff })
      );
    });
  });

  describe('clearTakeoffInProgress', () => {
    it('should clear the takeoff in progress', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.clearTakeoffInProgress();
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.clearTakeoffInProgress());
    });
  });

  describe('changeCanvasMode', () => {
    it('should change canvas mode', () => {
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      expect(subject.canvasMode()).toEqual(MODES.select);

      subject.changeCanvasMode(MODES.pan);
      expect(subject.canvasMode()).toEqual(MODES.pan);

      subject.changeCanvasMode(MODES.select);
      expect(subject.canvasMode()).toEqual(MODES.select);
    });
  });

  describe('zoomCanvasToActualSize', () => {
    it('should dispatch', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.zoomCanvasToActualSize();
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.zoomCanvasToActualSize());
    });
  });

  describe('zoomCanvasToFitViewport', () => {
    it('should dispatch', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.zoomCanvasToFitViewport();
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.zoomCanvasToFitViewport());
    });
  });

  describe('zoomCanvasToActualSize', () => {
    it('should dispatch', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.zoomCanvasWithStep(1.25);
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.zoomCanvasWithStep({ step: 1.25 }));
    });
  });

  describe('setMultiPageRunInfo', () => {
    it('should dispatch action to set multi-page run info', () => {
      const multiPageRunInfo = {} as MultiPageRunInfo;
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.setMultiPageRunInfo(multiPageRunInfo);
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.setMultiPageRunInfo({ multiPageRunInfo }));
    });
  });

  describe('clearMultiPageRunInfo', () => {
    it('should dispatch action to clear multi-page run info', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.clearMultiPageRunInfo();
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.clearMultiPageRunInfo());
    });
  });

  describe('setPendingCalibrationScale', () => {
    it('should dispatch action to set the pending calibration scale', () => {
      const pendingCalibrationScale = {
        drawingUoM: {
          isMetric: false,
        },
        drawingLength: 12.34,
      } as PendingCalibrationScale;
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.setPendingCalibrationScale(pendingCalibrationScale);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.setPendingCalibrationScale({ pendingCalibrationScale })
      );
    });
  });

  describe('enableTakeoffEditing', () => {
    it('should dispatch action to disable takeoff editing', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.enableTakeoffEditing();
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.enableTakeoffEditing());
    });
  });

  describe('disableTakeoffEditing', () => {
    it('should dispatch action to disable takeoff editing', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.disableTakeoffEditing();
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.disableTakeoffEditing());
    });
  });

  describe('toggleIsInitializedCanvasManager', () => {
    it('should dispatch action to toggle isInitializedCanvasManager', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleIsInitializedCanvasManager(true);
      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.toggleIsInitializedCanvasManager({ initialize: true })
      );
    });
  });

  describe('toggleIsCanvasViewportSet', () => {
    it('should dispatch action to toggle isCanvasViewportSet', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleIsCanvasViewportSet(true);
      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.toggleIsCanvasViewportSet({ isSet: true })
      );
    });
  });

  describe('setPointText', () => {
    it('should dispatch action to set point text', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.setPointText('always');
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.setPointText({ showPointText: 'always' }));
    });
  });

  describe('setSegmentLength', () => {
    it('should dispatch action to set segment length', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.setSegmentLength('always');
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.setSegmentLength({ showSegmentLengths: 'always' }));
    });
  });

  describe('setVerticalLength', () => {
    it('should dispatch action to set vertical length', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.setVerticalLength('always');
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.setVerticalLength({ showVerticalLengths: 'always' }));
    });
  });
  
  describe('toggleAnnotations', () => {
    it('should dispatch action to show the annotations', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleAnnotations();
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.toggleAnnotations());
    });
  });

  describe('openLayerSelector', () => {
    it('should dispatch action to open layer selector', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.openLayerSelector();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.openLayerSelector());
    });
  });

  describe('openStyleSelector', () => {
    it('should dispatch action to open style selector', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.openStyleSelector();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.openStyleSelector());
    });
  });

  describe('activateAddToRunTool', () => {
    it('should not activate add to run tool if are selected multiple annotations groups', async () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      jest
        .spyOn(annotationsApi, 'selectedAnnotationGroups')
        .mockImplementation(
          signal([{ annotations: [], id: '1' } as AnnotationGroup, { annotations: [], id: '2' } as AnnotationGroup])
        );
      jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'setCanvasTool');
      await subject.activateAddToRunTool();

      expect(subject.setCanvasTool).not.toHaveBeenCalled();
    });

    it('should not activate add to run tool if there is an annotation in progress', async () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));

      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(
        signal([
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
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          isLinkToEstimatingStep: true,
        } as TakeoffInProgress)
      );
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(
        signal([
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

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'setCanvasTool');
      await subject.activateAddToRunTool();

      expect(subject.setCanvasTool).not.toHaveBeenCalled();
    });

    it('should not activate add to run tool if the annotation does not support add to run', async () => {
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          isLinkToEstimatingStep: false,
        } as TakeoffInProgress)
      );
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(
        signal([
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
      jest.spyOn(AnnotationObjectInfo, 'supportAddToRun').mockReturnValue(false);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'setCanvasTool');
      await subject.activateAddToRunTool();

      expect(subject.setCanvasTool).not.toHaveBeenCalled();
    });

    it('should activate add to run tool for lengthTakeoff', async () => {
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          isLinkToEstimatingStep: false,
        } as TakeoffInProgress)
      );
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(
        signal([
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
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          isLinkToEstimatingStep: false,
        } as TakeoffInProgress)
      );
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(
        signal([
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
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          isLinkToEstimatingStep: false,
        } as TakeoffInProgress)
      );
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(
        signal([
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

    it('should activate add to run tool for pathway', async () => {
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          isLinkToEstimatingStep: false,
        } as TakeoffInProgress)
      );
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(
        signal([
          {
            id: 'groupId',
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.line,
                groupType: AnnotationGroupType.pathway,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));
      jest.spyOn(AnnotationObjectInfo, 'supportAddToRun').mockReturnValue(true);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'setCanvasTool').mockImplementation();
      await subject.activateAddToRunTool();

      expect(subject.setCanvasTool).toHaveBeenCalledWith(
        {
          name: AnnotationGroupType.pathway,
          addToGroupId: 'groupId',
        },
        false
      );
    });

    it('should activate add to run tool for pathway with additionStartId if selected annotation is circle', async () => {
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          isLinkToEstimatingStep: false,
        } as TakeoffInProgress)
      );
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(
        signal([
          {
            id: 'groupId',
            annotations: [
              {
                id: 'annotationId',
                type: AnnotationType.circle,
                groupType: AnnotationGroupType.pathway,
                groupId: 'groupId',
              },
            ],
          } as AnnotationGroup,
        ])
      );
      jest.spyOn(annotationsApi, 'currentAnnotation$', 'get').mockReturnValue(of(undefined));
      jest.spyOn(annotationsApi, 'selectedAnnotationIds').mockImplementation(signal(['annotationId']));
      jest.spyOn(AnnotationObjectInfo, 'supportAddToRun').mockReturnValue(true);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(subject, 'setCanvasTool').mockImplementation();
      await subject.activateAddToRunTool();

      expect(subject.setCanvasTool).toHaveBeenCalledWith(
        {
          name: AnnotationGroupType.pathway,
          addToGroupId: 'groupId',
          additionStartId: 'annotationId',
        },
        false
      );
    });

    it('should activate add to run tool without additionStartId if the "TruEst_LC_BranchLengthTakeoff" feature flag is disabled', async () => {
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          isLinkToEstimatingStep: false,
        } as TakeoffInProgress)
      );
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));
      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(
        signal([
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
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          isLinkToEstimatingStep: false,
        } as TakeoffInProgress)
      );
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      jest.spyOn(annotationsApi, 'selectedAnnotationGroups').mockImplementation(
        signal([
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

  describe('setMergeMode', () => {
    it('should dispatch action to set merge mode', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.setMergeMode(true);
      expect(dispatchSpy).toHaveBeenCalledExactlyOnceWith(
        SharedGraphicalTakeoffActions.setMergeMode({ isMerged: true })
      );
    });
  });

  describe('setSplitMode', () => {
    it('should dispatch action to set merge mode', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.setSplitMode(true);
      expect(dispatchSpy).toHaveBeenCalledExactlyOnceWith(
        SharedGraphicalTakeoffActions.setSplitMode({ isSplit: true })
      );
    });
  });

  describe('requestIsoInput', () => {
    it('should dispatch action request Iso length Input', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      const annotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as LengthTakeoffAnnotationGroup;

      subject.requestIsoInput(annotationGroup);

      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.requestIsoInput({ group: annotationGroup })
      );
    });
  });

  describe('togglePolarOverride', () => {
    it('should dispatch action to toggle polar override', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.togglePolarOverride();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.togglePolarOverride());
    });
  });

  describe('toggleAddersAndElevations', () => {
    it('should dispatch action to toggle adders and elevations', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleAddersAndElevations();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.toggleAddersAndElevations());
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
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.setLoadedDrawing({ drawing }));
    });
  });

  describe('annotationGroupsLoaded', () => {
    it('should dispatch action to notify that annotation groups are loaded', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.annotationGroupsLoaded([{ id: 'test', annotations: [] }] as AnnotationGroup[]);

      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.annotationGroupsLoaded({
          annotationGroups: [{ id: 'test', annotations: [] }] as AnnotationGroup[],
        })
      );
    });
  });

  describe('setDpi', () => {
    it('should dispatch action to set dpi', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.setDpi(96);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.setDpi({ dpi: 96 }));
    });
  });

  describe('setWorkspaceToCreate', () => {
    it('should set the workspace to create', () => {
      const data = {} as WorkspaceToCreate;
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.setWorkspaceToCreate(data);

      expect(subject.workspaceToCreate()).toEqual(data);
    });
  });

  describe('resetWorkspaceToCreate', () => {
    it('should reset the workspace to create', () => {
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.resetWorkspaceToCreate();

      expect(subject.workspaceToCreate()).toEqual(undefined);
    });
  });

  describe('setAutoBranchingRoutesInfo()', () => {
    it('should set AutoBranchingRoutesInfo', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      expect(facade.autoBranchingRoutesInfo()).toBe(undefined);

      const autoBranchInfo = {
        allRoutes: {},
        defaultRouteType: 'mix',
      } as AutoBranchingRoutesInfo;
      facade.setAutoBranchingRoutesInfo(autoBranchInfo);
      expect(facade.autoBranchingRoutesInfo()).toEqual(autoBranchInfo);

      facade.setAutoBranchingRoutesInfo(undefined);
      expect(facade.autoBranchingRoutesInfo()).toBe(undefined);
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
      const annotations = [] as AnnotationGroup[];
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
      ] as AnnotationGroup[];

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.loadedDrawingId$ = of('drawing-id');
      const drawingLoaded = await facade.waitDrawingLoadedForAnnotations(annotations);

      expect(drawingLoaded).toEqual(true);
    });

    it('should return true after drawing is loaded if not already loaded, but not before', async () => {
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
      ] as AnnotationGroup[];

      const loadedDrawingIdSubject = new Subject<string>();
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.loadedDrawingId$ = loadedDrawingIdSubject.asObservable();

      loadedDrawingIdSubject.next('drawing-b');

      let loaded = undefined;
      facade.waitDrawingLoadedForAnnotations(annotations).then((_loaded) => {
        loaded = _loaded;
      });

      await jest.runAllTimersAsync();

      expect(loaded).toBe(undefined);

      loadedDrawingIdSubject.next('drawing-a');

      await jest.runAllTimersAsync();

      expect(loaded).toBe(true);

      jest.useRealTimers();
    });

    it('should only return true if waiting after load annotations was requested', async () => {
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
      ] as AnnotationGroup[];

      const loadedDrawingIdSubject = new Subject<string>();
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.loadedDrawingId$ = loadedDrawingIdSubject.asObservable();

      const firstLoadPromise = facade.waitDrawingLoadedForAnnotations(annotations);

      // this should
      // - cause the first load to return false
      // - still return true when the drawing is loaded, because it started waiting after load was requested
      const secondLoadPromise = facade.waitDrawingLoadedForAnnotations(annotations);

      const firstLoad = await firstLoadPromise;
      expect(firstLoad).toEqual(false);

      loadedDrawingIdSubject.next('drawing-id');
      const secondLoad = await secondLoadPromise;
      expect(secondLoad).toEqual(true);
    });
  });

  describe('whenCanvasManagerIsInitialized', () => {
    it('should only call the given callback when canvas manager is initialized', () => {
      const callback = jest.fn().mockName('callback');
      const isInitializedCanvasManager = new BehaviorSubject<boolean>(false);

      facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.isInitializedCanvasManager$ = isInitializedCanvasManager;

      facade.whenCanvasManagerIsInitialized(callback);

      expect(callback).not.toHaveBeenCalled();

      isInitializedCanvasManager.next(true);
      expect(callback).toHaveBeenCalled();
    });

    it('should only call the given callback immediately if canvas manager is already initialized', () => {
      const callback = jest.fn().mockName('callback');

      facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.isInitializedCanvasManager$ = of(true);

      facade.whenCanvasManagerIsInitialized(callback);

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('whenViewportIsSet', () => {
    it('should call the given callback when viewport is set', () => {
      const callback = jest.fn().mockName('callback');

      facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.isCanvasViewportSet$ = of(true);

      facade.whenViewportIsSet(callback);

      expect(callback).toHaveBeenCalled();
    });

    it('should not call the given callback when viewport is set', () => {
      const callback = jest.fn().mockName('callback');

      facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.isCanvasViewportSet$ = of(false);

      facade.whenViewportIsSet(callback);

      expect(callback).not.toHaveBeenCalled();
    });
  });

  describe('isDigitalDrawingLoaded$', () => {
    it('should return true if the loaded drawing is digital', (done) => {
      const store = TestBed.inject(Store);
      jest.spyOn(store, 'select').mockReturnValue(of({ id: 'drawing-id', isDigitalDrawing: true } as Drawing));

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.isDigitalDrawingLoaded$.subscribe((result) => {
        expect(result).toEqual(true);
        done();
      });
    });

    it('should return false if the loaded drawing is not digital', (done) => {
      const store = TestBed.inject(Store);
      jest.spyOn(store, 'select').mockReturnValue(of({ id: 'drawing-id', isDigitalDrawing: false } as Drawing));

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.isDigitalDrawingLoaded$.subscribe((result) => {
        expect(result).toEqual(false);
        done();
      });
    });

    it('should return false if the loaded drawing is undefined', (done) => {
      const store = TestBed.inject(Store);
      jest.spyOn(store, 'select').mockReturnValue(of(undefined));

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.isDigitalDrawingLoaded$.subscribe((result) => {
        expect(result).toEqual(false);
        done();
      });
    });
  });

  describe('calculateCanvasViewPort()', () => {
    it('should dispatch action to calculate canvas viewport', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);

      facade.calculateCanvasViewPort();
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.calculateCanvasViewPort());
    });
  });

  describe('cancelSelectionRectangle()', () => {
    it('should dispatch action to cancel selection rectangle', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);

      facade.cancelSelectionRectangle('12345');

      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.cancelSelectionRectangle({ rectangleId: '12345' })
      );
    });
  });

  describe('cancelAllSelectionRectangles()', () => {
    it('should dispatch action to cancel all selection rectangles', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);

      facade.cancelAllSelectionRectangles();

      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.cancelAllSelectionRectangles());
    });
  });

  describe('updateSelectionRectangleStatus()', () => {
    it('should dispatch action to update the status of a selection rectangle', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);

      facade.updateSelectionRectangleStatus(SelectionRectangleStatus.InProgress, '12345', 'Schedule 1', 'item1234');

      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.updateSelectionRectangleStatus({
          status: SelectionRectangleStatus.InProgress,
          rectangleId: '12345',
          text: 'Schedule 1',
          itemId: 'item1234',
        })
      );
    });
  });

  describe('saveSelectionRectangle()', () => {
    it('should dispatch action to save the selection rectangle', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      const selectionRectangle = <any>{
        id: 'rect-1',
      };

      facade.saveSelectionRectangle(selectionRectangle);

      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.saveSelectionRectangle({
          rectangleToSave: selectionRectangle,
        })
      );
    });
  });

  describe('setNextDrawingViewport()', () => {
    it('should dispatch action to set next drawing viewport', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);

      const nextDrawingViewport = { drawingId: 'drawingId' } as DrawingViewport;
      facade.setNextDrawingViewport(nextDrawingViewport);

      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.nextDrawingViewport({ nextDrawingViewport })
      );
    });
  });
  describe('renameCurrentDrawing()', () => {
    it('should dispatch action to rename current drawing', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);

      facade.renameCurrentDrawing();

      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(SharedGraphicalTakeoffActions.renameCurrentDrawing());
    });
  });

  describe('downloadActiveDrawing()', () => {
    it('should dispatch action to download active drawing with annotation groups', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);

      jest.spyOn(facade, 'areAnnotationsHidden').mockImplementation(() => false);
      jest
        .spyOn(facade, 'loadedAnnotationGroups')
        .mockImplementation(() => [{ id: '1', annotations: [] }] as AnnotationGroup[]);

      facade.downloadActiveDrawing();

      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      expect(dispatchSpy).toHaveBeenCalledWith(
        SharedGraphicalTakeoffActions.downloadActiveDrawing({
          annotationGroups: [{ id: '1', annotations: [] }] as AnnotationGroup[],
        })
      );
    });
  });

  describe('displayCanvasTooltip()', () => {
    it('should set canvasTooltip', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      expect(facade.canvasTooltip()).toBe(null);

      const canvasTooltip: CanvasTooltipInfo = {
        display: true,
        coords: new fabric.Point(0, 0),
        groupType: AnnotationGroupType.linkedView,
      };
      facade.displayCanvasTooltip(canvasTooltip);

      expect(facade.canvasTooltip()).toBe(canvasTooltip);
    });
  });

  describe('setSelectionInfo', () => {
    [{ groupId: 'annotation-group-id', coords: { x: 150, y: 200 } } as SelectionInfo, undefined].forEach(
      (selectionInfo) => {
        it('should set selection info', () => {
          const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
          facade.setSelectionInfo(selectionInfo);

          expect(facade.selectionInfo()).toEqual(selectionInfo);
        });
      }
    );
  });

  describe('linkToEstimating', () => {
    it('should link the annotation group to estimating', () => {
      jest
        .spyOn(annotationsApi, 'selectedAnnotationGroups')
        .mockImplementation(signal([{ id: 'annotation-group-id' } as AnnotationGroup]));
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          takeoffId: 'takeoff-id',
          isLinkToEstimatingStep: true,
        } as TakeoffInProgress)
      );

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.setSelectionInfo({
        groupId: 'annotation-group-id',
        coords: { x: 150, y: 200 },
      } as SelectionInfo);
      facade.linkToEstimating();

      expect(annotationsApi.linkAnnotationGroup).toHaveBeenCalledWith('annotation-group-id', 'takeoff-id');
    });

    it('should optimistically remove the setSelectionInfo info', () => {
      jest
        .spyOn(annotationsApi, 'selectedAnnotationGroups')
        .mockImplementation(signal([{ id: 'annotation-group-id' } as AnnotationGroup]));
      fakeSelector(
        SharedGraphicalTakeoffSelectors.getTakeoffInProgress,
        of({
          takeoffId: 'takeoff-id',
          isLinkToEstimatingStep: true,
        } as TakeoffInProgress)
      );

      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      facade.setSelectionInfo({
        groupId: 'annotation-group-id',
        coords: { x: 150, y: 200 },
      } as SelectionInfo);
      facade.linkToEstimating();

      expect(facade.selectionInfo()).toEqual(undefined);
    });
  });

  describe('toggleLeftCanvasPanel()', () => {
    it('should reset left navigation context for the same value', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      expect(facade.leftCanvasPanelContext()).toEqual({ type: LeftCanvasPanelType.None });

      facade.toggleLeftCanvasPanel({ type: LeftCanvasPanelType.Drawings });
      expect(facade.leftCanvasPanelContext()).toEqual({ type: LeftCanvasPanelType.Drawings });

      facade.toggleLeftCanvasPanel({ type: LeftCanvasPanelType.Drawings });
      expect(facade.leftCanvasPanelContext()).toEqual({ type: LeftCanvasPanelType.None });
    });

    it('should set left navigation context for different value', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      expect(facade.leftCanvasPanelContext()).toEqual({ type: LeftCanvasPanelType.None });

      facade.toggleLeftCanvasPanel({ type: LeftCanvasPanelType.Drawings });
      expect(facade.leftCanvasPanelContext()).toEqual({ type: LeftCanvasPanelType.Drawings });
    });
  });

  describe('setRightCanvasPanel()', () => {
    it('should set right canvas panel', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      const mockOnClose = jest.fn();
      const panelData = {
        id: 'test-panel',
        title: 'Test Panel',
        templateRef: null,
        onClose: () => mockOnClose,
      } as RightCanvasPanelData;
      const updateSpy = jest.spyOn(facade.rightCanvasPanelData, 'update');

      facade.setRightCanvasPanel(panelData);

      expect(updateSpy).toHaveBeenCalled();
      expect(facade.rightCanvasPanelData()).toEqual(panelData);
    });
  });

  describe('closeRightCanvasPanel()', () => {
    it('should close right canvas panel', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      const mockOnClose = jest.fn();
      const initialPanelData = {
        id: 'test-panel',
        title: 'Test Panel',
        templateRef: null,
        onClose: () => mockOnClose,
      } as RightCanvasPanelData;
      const id = 'test-panel';
      facade.setRightCanvasPanel(initialPanelData);
      const updateSpy = jest.spyOn(facade.rightCanvasPanelData, 'update');

      facade.closeRightCanvasPanel(id);

      expect(updateSpy).toHaveBeenCalled();
      expect(facade.rightCanvasPanelData()).toBeUndefined();
    });

    it('should close right canvas panel without id', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      const mockOnClose = jest.fn();
      const initialPanelData = {
        id: 'test-panel',
        title: 'Test Panel',
        templateRef: null,
        onClose: () => mockOnClose,
      } as RightCanvasPanelData;
      facade.setRightCanvasPanel(initialPanelData);
      const updateSpy = jest.spyOn(facade.rightCanvasPanelData, 'update');

      facade.closeRightCanvasPanel();

      expect(updateSpy).toHaveBeenCalled();
      expect(facade.rightCanvasPanelData()).toBeUndefined();
    });

    it('should not close right canvas panel if the id does not match', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      const mockOnClose = jest.fn();
      const initialPanelData = {
        id: 'test-panel',
        title: 'Test Panel',
        templateRef: null,
        onClose: () => mockOnClose,
      } as RightCanvasPanelData;
      const id = 'test-panel-wrong';
      facade.setRightCanvasPanel(initialPanelData);
      const updateSpy = jest.spyOn(facade.rightCanvasPanelData, 'update');

      facade.closeRightCanvasPanel(id);

      expect(facade.rightCanvasPanelData()).toBe(initialPanelData);
    });
  });

  describe('setShowAddEndpointPopup()', () => {
    it('should set showAddEndpointPopup', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      expect(facade.showAddEndpointPopup()).toBe(false);
      facade.setShowAddEndpointPopup(true);
      expect(facade.showAddEndpointPopup()).toBe(true);
      facade.setShowAddEndpointPopup(false);
      expect(facade.showAddEndpointPopup()).toBe(false);
    });
  });

  describe('endPoints()', () => {
    it('should return endPoints sorted by name', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(facade, 'loadedAnnotationGroups').mockImplementation(() => {
        return [
          { id: 'group-1', annotations: [{ id: 'endpoint-2' } as Annotation] } as AnnotationGroup,
          {
            id: 'group-2',
            annotations: [{ id: 'endpoint-3', endPoint: { name: 'Endpoint 3' } } as Annotation],
          } as AnnotationGroup,
          {
            id: 'group-3',
            annotations: [{ id: 'endpoint-1', endPoint: { name: 'Endpoint 1' } } as Annotation],
          } as AnnotationGroup,
        ];
      });
      expect(facade.endPoints()).toEqual([
        { annotationId: 'endpoint-1', name: 'Endpoint 1' },
        { annotationId: 'endpoint-3', name: 'Endpoint 3' },
      ]);
    });
  });

  describe('activateSelectEndpointMode()', () => {
    it('should set isSelectingEndpointOnDrawing to true and store start point IDs', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      const startPointIds = ['start-point-1', 'start-point-2'];

      expect(facade.isSelectingEndpointOnDrawing()).toBe(false);
      expect(facade.startPointsForConnection()).toEqual([]);

      facade.activateSelectEndpointMode(startPointIds);

      expect(facade.isSelectingEndpointOnDrawing()).toBe(true);
      expect(facade.startPointsForConnection()).toEqual(startPointIds);
    });
  });

  describe('cancelSelectEndpointMode()', () => {
    it('should set isSelectingEndpointOnDrawing to false and clear start point IDs', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      const startPointIds = ['start-point-1', 'start-point-2'];

      // activate
      facade.activateSelectEndpointMode(startPointIds);
      expect(facade.isSelectingEndpointOnDrawing()).toBe(true);
      expect(facade.startPointsForConnection()).toEqual(startPointIds);

      // cancel
      facade.cancelSelectEndpointMode();

      expect(facade.isSelectingEndpointOnDrawing()).toBe(false);
      expect(facade.startPointsForConnection()).toEqual([]);
    });
  });

  describe('activateCreateEndpointMode()', () => {
    it('should set isCreatingEndpointOnDrawing to true, store start point IDs, and set canvas tool', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(facade, 'setCanvasTool').mockImplementation();
      const startPointIds = ['start-point-1', 'start-point-2'];

      expect(facade.isCreatingEndpointOnDrawing()).toBe(false);
      expect(facade.startPointsForConnection()).toEqual([]);

      facade.activateCreateEndpointOnDrawing(startPointIds);

      expect(facade.isCreatingEndpointOnDrawing()).toBe(true);
      expect(facade.startPointsForConnection()).toEqual(startPointIds);
      expect(facade.setCanvasTool).toHaveBeenCalledWith({ name: AnnotationGroupType.manualCountTakeoff }, false);
    });
  });

  describe('createEndpointOnDrawingNextStep', () => {
    it('should advance to the next step in creating endpoint on drawing process', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(facade, 'setCanvasTool').mockImplementation();
      jest.spyOn(facade, 'selectAnnotationsByMeasurementIdsOnDrawing').mockImplementation();
      jest.spyOn(facade, 'loadedDrawingId').mockReturnValue('loadedDrawingId');
      const startPointIds = ['start-point-1', 'start-point-2'];

      // activate
      facade.activateCreateEndpointOnDrawing(startPointIds);
      expect(facade.isCreatingEndpointOnDrawing()).toBe(true);
      expect(facade.startPointsForConnection()).toEqual(startPointIds);

      // next step
      facade.createEndpointOnDrawingNextStep('group-id-123');

      expect(facade.isCreatingEndpointOnDrawing()).toBe(false);
      expect(facade.selectAnnotationsByMeasurementIdsOnDrawing).toHaveBeenCalledWith(
        ['group-id-123'],
        'loadedDrawingId',
        false
      );
      expect(facade.showAddEndpointPopup()).toBe(true);
    });
  });

  describe('cancelCreateEndpointOnDrawing()', () => {
    it('should set isCreatingNewEndpointOnDrawing to false, clear start point IDs, and reset active tool', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      jest.spyOn(facade, 'resetActiveTool').mockImplementation();
      jest.spyOn(facade, 'setCanvasTool').mockImplementation();
      const startPointIds = ['start-point-1', 'start-point-2'];

      // activate
      facade.activateCreateEndpointOnDrawing(startPointIds);
      expect(facade.isCreatingEndpointOnDrawing()).toBe(true);
      expect(facade.startPointsForConnection()).toEqual(startPointIds);

      // cancel
      facade.cancelCreateEndpointOnDrawing();

      expect(facade.isCreatingEndpointOnDrawing()).toBe(false);
      expect(facade.startPointsForConnection()).toEqual([]);
      expect(facade.resetActiveTool).toHaveBeenCalled();
    });
  });

  describe('toggleSearchText()', () => {
    it('should start as false', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);

      expect(facade.isSearchTextVisible()).toBe(false);
    });

    it('should set isSearchTextVisible to true', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);

      facade.toggleSearchText();

      expect(facade.isSearchTextVisible()).toBe(true);
    });
  });

  describe('highlightTextSearchResults()', () => {
    it('should set textSearchHighlights and activeTextHighlightIndex', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      const highlights = [{ boundingBox: [10, 20, 50, 60] as [number, number, number, number], pageNumber: 1 }];

      facade.highlightTextSearchResults(highlights, 0);

      expect(facade.textSearchHighlights()).toEqual(highlights);
      expect(facade.activeTextHighlightIndex()).toBe(0);
    });

    it('should update activeTextHighlightIndex when called again', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      const highlights = [
        { boundingBox: [10, 20, 50, 60] as [number, number, number, number], pageNumber: 1 },
        { boundingBox: [70, 80, 100, 110] as [number, number, number, number], pageNumber: 1 },
      ];

      facade.highlightTextSearchResults(highlights, 0);
      facade.highlightTextSearchResults(highlights, 1);

      expect(facade.textSearchHighlights()).toEqual(highlights);
      expect(facade.activeTextHighlightIndex()).toBe(1);
    });
  });

  describe('clearTextSearchHighlights()', () => {
    it('should reset textSearchHighlights to empty array and activeTextHighlightIndex to -1', () => {
      const facade = TestBed.inject(SharedGraphicalTakeoffFacade);
      const highlights = [{ boundingBox: [10, 20, 50, 60] as [number, number, number, number], pageNumber: 1 }];
      facade.highlightTextSearchResults(highlights, 0);

      facade.clearTextSearchHighlights();

      expect(facade.textSearchHighlights()).toEqual([]);
      expect(facade.activeTextHighlightIndex()).toBe(-1);
    });
  });
});
