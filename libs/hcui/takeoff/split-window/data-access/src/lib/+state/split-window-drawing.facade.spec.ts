import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import { ActionType, AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { UpdateTakeoffSagaRequest } from 'libs/hcui/takeoff/orchestrator/model/src/lib/models/update-takeoff-saga-request';
import { EMPTY, ReplaySubject, of } from 'rxjs';
import * as SplitWindowDrawingBroadcastedActions from './split-window-drawing-broadcast.actions';
import { SplitWindowBroadcastActions } from './split-window-drawing-broadcast.actions';
import * as SplitWindowDrawingActions from './split-window-drawing.actions';
import { SplitWindowDrawingFacade } from './split-window-drawing.facade';
import { WindowDrawingPartialState, initialState } from './split-window-drawing.reducer';
import { windowDrawingQuery } from './split-window-drawing.selector';

describe('WindowDrawingFacade', () => {
  let facade: SplitWindowDrawingFacade;
  let store: MockStore<WindowDrawingPartialState>;
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [SplitWindowDrawingFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<WindowDrawingPartialState>;
  });

  it('should be created', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    expect(facade).toBeTruthy();
  });

  it('should select isWindowDrawingDetached$', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === windowDrawingQuery.getIsWindowDrawingDetached) {
        return of(true);
      }
      return EMPTY;
    });
    facade = TestBed.inject(SplitWindowDrawingFacade);

    const emits = [];
    facade.isWindowDrawingDetached$.subscribe((isDetached) => {
      emits.push(isDetached);
    });

    expect(emits[0]).toEqual(true);
  });

  it('should select activeTakeoff$', () => {
    const activeTakeoff = {
      estimateLineItemId: '1',
      measureType: ItemMeasureType.Count,
      itemDescription: 'description',
      takeoffIdValue: '2',
    };

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === windowDrawingQuery.getActiveTakeoff) {
        return of(activeTakeoff);
      }
      return EMPTY;
    });
    facade = TestBed.inject(SplitWindowDrawingFacade);

    const emits = [];
    facade.activeTakeoff$.subscribe((activeTakeoff) => {
      emits.push(activeTakeoff);
    });

    expect(emits[0]).toEqual(activeTakeoff);
  });

  it('should subscribe to SplitWindowDrawingActions.linkLineItemAnnotationCompleted and linkLineItemAnnotationCompleted$ should return the action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const emits = [];

    facade.linkLineItemAnnotationCompleted$.subscribe((completed) => emits.push(completed));

    actions$.next(SplitWindowDrawingActions.linkLineItemAnnotationCompleted());

    expect(emits[0]).toEqual({
      type: '[Split Window Drawing] Link LineItem Annotation Completed',
    });
  });

  it('should subscribe to SplitWindowDrawingBroadcastedActions.broadcastLinkLineItemAnnotationFailed and linkLineItemAnnotationFailed$ should return the action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const emits = [];

    facade.linkLineItemAnnotationFailed$.subscribe((failure) => emits.push(failure));

    actions$.next(SplitWindowDrawingBroadcastedActions.broadcastLinkLineItemAnnotationFailed());

    expect(emits[0]).toEqual({
      type: '[Split Window Drawing Broadcast] Link LineItem Annotation Failed',
    });
  });

  it('should subscribe to SplitWindowDrawingBroadcastedActions.broadcastLinkAnnotation and selectedLineItemToBeLinked$ should return the action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const emits = [];
    const selectedLineItemId = '1';
    const itemDescription = 'item';
    const lineItemType = AnnotationGroupType.manualCountTakeoff;

    const mockPayload = {
      selectedLineItemId,
      itemDescription,
      lineItemType,
    };
    facade.selectedLineItemToBeLinked$.subscribe((selectedLineItemToBeLinked) =>
      emits.push(selectedLineItemToBeLinked)
    );

    actions$.next(SplitWindowDrawingBroadcastedActions.broadcastLinkAnnotation(mockPayload));

    expect(emits[0]).toEqual({
      payload: mockPayload,
      type: '[Split Window Drawing Broadcast] Link Annotation',
    });
  });

  it('should subscribe to SplitWindowDrawingBroadcastedActions.broadcastSelectAnnotationByEstimateLineItemId and broadcastedSelectAnnotationByEstimateLineItemId$ should return the action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const emits = [];

    facade.broadcastedSelectAnnotationByEstimateLineItemId$.subscribe((selectedLineItem) =>
      emits.push(selectedLineItem)
    );

    const mockPayload = {
      selectedLineItemId: '1',
    };
    actions$.next(SplitWindowDrawingBroadcastedActions.broadcastSelectAnnotationByEstimateLineItemId(mockPayload));

    expect(emits[0]).toEqual({
      type: '[Split Window Drawing Broadcast] Select Annotation By Estimate Line Item Id',
      payload: mockPayload,
    });
  });

  it('should dispatch splitWindowDrawing action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const spy = jest.spyOn(store, 'dispatch');

    facade.splitWindowDrawing();

    expect(spy).toHaveBeenCalledWith(SplitWindowDrawingActions.splitWindowDrawing());
  });

  it('should dispatch combineWindowDrawing action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const spy = jest.spyOn(store, 'dispatch');

    facade.combineWindowDrawing();

    expect(spy).toHaveBeenCalledWith(SplitWindowDrawingActions.combineWindowDrawing());
  });

  it('should dispatch setIsWindowDrawingDetached action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const spy = jest.spyOn(store, 'dispatch');

    facade.setIsWindowDrawingDetached();

    expect(spy).toHaveBeenCalledWith(SplitWindowDrawingActions.setIsWindowDrawingDetached());
  });

  it('should dispatch linkLineItemAnnotation action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const spy = jest.spyOn(store, 'dispatch');
    const linkItem = {
      measurementId: 'measurementId1',
      count: 3,
      estimateId: 'estId1',
      estimateLineItemId: 'estimateLineItemId1',
      length: 0,
      itemDescription: 'itemDescription',
      annotationSourceName: 'Recepticle',
      drawingId: 'drawingId',
    };

    facade.linkLineItemAnnotation(linkItem);

    expect(spy).toHaveBeenCalledWith(SplitWindowDrawingActions.linkLineItemAnnotation({ linkItem }));
  });

  it('should dispatch startDeleteTakeoff action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const spy = jest.spyOn(store, 'dispatch');

    facade.startDeleteTakeoff(['estimateLineItemId'], ['annotationGroupId'], 'estimateId');

    expect(spy).toHaveBeenCalledWith(
      SplitWindowDrawingActions.startDeleteTakeoff({
        estimateLineItemIdList: ['estimateLineItemId'],
        annotationGroupIdList: ['annotationGroupId'],
        estimateId: 'estimateId',
      })
    );
  });

  it('should subscribe to SplitWindowDrawingActions.deleteTakeoffCompleted and deleteTakeoffCompleted$ should return the action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const emits = [];

    facade.deleteTakeoffCompleted$.subscribe((completed) => emits.push(completed));

    actions$.next(SplitWindowDrawingActions.deleteTakeoffCompleted());

    expect(emits[0]).toEqual({
      type: '[Split Window Drawing] Delete Takeoff Completed',
    });
  });

  it('should subscribe to SplitWindowDrawingBroadcastedActions.broadcastFinishTakeoff and finishTakeoff$ should return the action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const emits = [];

    facade.finishTakeoffFromSplitTakeoff$.subscribe((completed) => emits.push(completed));

    actions$.next(SplitWindowDrawingBroadcastedActions.broadcastFinishTakeoffFromSplitTakeoff());

    expect(emits[0]).toEqual({
      type: '[Split Window Drawing Broadcast] Finish Takeoff From Split Takeoff',
    });
  });

  it('should subscribe to SplitWindowDrawingBroadcastedActions.broadcastDeleteTakeoffFailed and deleteTakeoffFailed$ should return the action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const emits = [];

    facade.deleteTakeoffFailed$.subscribe((failure) => emits.push(failure));

    const mockPayload = {
      annotationGroupIdList: ['1'],
    };
    actions$.next(SplitWindowDrawingBroadcastedActions.broadcastDeleteTakeoffFailed(mockPayload));

    expect(emits[0]).toEqual({
      payload: mockPayload,
      type: '[Split Window Drawing Broadcast] Delete Takeoff Failed',
    });
  });

  it('should dispatch updateLineItemsByChangingAnnotationGroups action with batch array', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const spy = jest.spyOn(store, 'dispatch');
    const actionType = ActionType.addToRun;

    const batchToSend = [
      {
        annotationDetails: {
          annotationGroup: null,
          countedCount: 10,
          countedLength: 0,
        },
      },
      {
        annotationDetails: {
          annotationGroup: {} as AnnotationGroup,
          countedCount: 5,
          countedLength: 15,
        },
      },
    ];

    facade.updateLineItemsByChangingAnnotationGroups(batchToSend);

    expect(spy).toHaveBeenCalledWith(
      SplitWindowDrawingActions.updateLineItemsByChangingAnnotationGroups({
        batchToSend,
      })
    );
  });

  it('should dispatch updateTakeoffWithSaga action with correct parameters', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const spy = jest.spyOn(store, 'dispatch');
    const updateTakeoffInformation = {
      estimateId: 'estId1',
      annotationGroups: [],
      userId: 'userId1',
      additionalData: {},
    } as UpdateTakeoffSagaRequest;

    facade.updateTakeoffWithSaga(updateTakeoffInformation);

    expect(spy).toHaveBeenCalledWith(
      SplitWindowDrawingActions.updateTakeoffWithSaga({
        updateTakeoffInformation,
      })
    );
  });

  describe('takeoffQuantityCleared$', () => {
    it('should subscribe to SplitWindowDrawingBroadcastedActions.broadcastCountCleared and takeoffQuantityCleared$ should return the action', () => {
      facade = TestBed.inject(SplitWindowDrawingFacade);
      const emits = [];

      facade.takeoffQuantityCleared$.subscribe((completed) => emits.push(completed));

      actions$.next(SplitWindowDrawingBroadcastedActions.broadcastCountCleared());

      expect(emits[0]).toEqual({
        type: '[Split Window Drawing Broadcast Takeoff Measure] Count Cleared',
      });
    });

    it('should subscribe to SplitWindowDrawingBroadcastedActions.broadcastLengthCleared and takeoffQuantityCleared$ should return the action', () => {
      facade = TestBed.inject(SplitWindowDrawingFacade);
      const emits = [];

      facade.takeoffQuantityCleared$.subscribe((completed) => emits.push(completed));

      actions$.next(SplitWindowDrawingBroadcastedActions.broadcastLengthCleared());

      expect(emits[0]).toEqual({
        type: '[Split Window Drawing Broadcast Takeoff Measure] Length Cleared',
      });
    });
  });

  it('setTakeoffInProgressQty should dispatch SplitWindowDrawingActions.setTakeoffInProgressQty action', () => {
    const qty = {
      countedCount: 4,
    } as Quantities;

    facade = TestBed.inject(SplitWindowDrawingFacade);
    const spy = jest.spyOn(store, 'dispatch');

    facade.setTakeoffInProgressQty(qty);

    expect(spy).toHaveBeenCalledWith(
      SplitWindowDrawingActions.setTakeoffInProgressQty({
        qty,
      })
    );
  });

  it('should dispatch cancelTakeoff action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const spy = jest.spyOn(store, 'dispatch');

    facade.cancelTakeoff();

    expect(spy).toHaveBeenCalledWith(SplitWindowDrawingActions.cancelTakeoff());
  });

  it('should dispatch cancelLinkAnnotation action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const spy = jest.spyOn(store, 'dispatch');

    facade.cancelLinkAnnotation();

    expect(spy).toHaveBeenCalledWith(SplitWindowDrawingActions.cancelLinkAnnotation());
  });

  it('should dispatch toggleTakeoff action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const spy = jest.spyOn(store, 'dispatch');

    facade.toggleTakeoff(true);

    expect(spy).toHaveBeenCalledWith(SplitWindowDrawingActions.toggleTakeoffOnDrawingCompare({ toggleTakeoff: true }));
  });

  describe('commitTakeoff$', () => {
    it('should dispatch commitTakeoff action', () => {
      const annotationGroups = [{ id: 'test_id' }] as AnnotationGroup[];
      const annotationGroupPersistenceData: AnnotationGroupPersistenceData = {
        groupsToSave: annotationGroups,
        groupIdsToDelete: [],
        annotationsToDeleteInfo: [],
        actionType: ActionType.commitPendingAnnotations,
      };

      facade = TestBed.inject(SplitWindowDrawingFacade);
      const spy = jest.spyOn(store, 'dispatch');

      facade.commitTakeoff(annotationGroupPersistenceData);

      expect(spy).toHaveBeenCalledWith(SplitWindowDrawingActions.commitTakeoff({ annotationGroupPersistenceData }));
    });
  });

  [true, false].forEach((testCase) => {
    it('should subscribe to SplitWindowDrawingBroadcastedActions.broadcastSetIsWindowDrawingDisabled and broadcastedSetIsWindowDrawingDisabled$ should return the action payload', () => {
      facade = TestBed.inject(SplitWindowDrawingFacade);
      const emits = [];

      facade.broadcastedSetIsWindowDrawingDisabled$.subscribe((windowDrawingStatus) => emits.push(windowDrawingStatus));

      actions$.next(
        SplitWindowDrawingBroadcastedActions.broadcastSetIsWindowDrawingDisabled({
          isWindowDrawingDisabled: testCase,
        })
      );

      expect(emits[0]).toEqual({
        type: '[Split Window Drawing Broadcast] Set Is Window Drawing Disabled',
        isWindowDrawingDisabled: testCase,
      });
    });
  });

  describe('setIsWindowDrawingLoaded', () => {
    [true, false].forEach((testCase) => {
      it('should dispatch SplitWindowDrawingActions.setIsWindowDrawingLoaded with correct data when called', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jest.fn();
        const subject = TestBed.inject(SplitWindowDrawingFacade);

        subject.setIsWindowDrawingLoaded(testCase);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          SplitWindowDrawingActions.setIsWindowDrawingLoaded({ isWindowDrawingLoaded: testCase })
        );
      });
    });
  });

  it('selectAnnotationByEstimateLineItemId should dispatch an action to select the annotations corresponding to the selected audit trail item id', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(SplitWindowDrawingFacade);
    const selectedLineItemId = 'id';

    subject.selectAnnotationByEstimateLineItemId(selectedLineItemId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      SplitWindowDrawingActions.selectAnnotationByEstimateLineItemId({ selectedLineItemId })
    );
  });

  describe('setIsWindowDrawingDisabled', () => {
    [true, false].forEach((testCase) => {
      it('should dispatch EstimateTakeoffActions.setIsWindowDrawingDisabled with correct data when called', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jest.fn();
        const subject = TestBed.inject(SplitWindowDrawingFacade);

        subject.setIsWindowDrawingDisabled(testCase);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          SplitWindowDrawingActions.setIsWindowDrawingDisabled({ isWindowDrawingDisabled: testCase })
        );
      });
    });
  });

  [true, false].forEach((testCase) => {
    it('should subscribe to SplitWindowDrawingActions.setIsWindowDrawingLoaded and broadcastedSetIsWindowDrawingLoaded$ should return the action payload', () => {
      const subject = TestBed.inject(SplitWindowDrawingFacade);
      const emits = [];

      subject.broadcastedSetIsWindowDrawingLoaded$.subscribe((windowDrawingLoaded) => emits.push(windowDrawingLoaded));

      actions$.next(
        SplitWindowDrawingBroadcastedActions.broadcastSetIsWindowDrawingLoaded({ isWindowDrawingLoaded: testCase })
      );

      expect(emits[0]).toEqual({
        type: '[Split Window Drawing Broadcast] Set Is Window Drawing Loaded',
        isWindowDrawingLoaded: testCase,
      });
    });
  });

  it('should subscribe to SplitWindowBroadcastActions.broadcastCommitGraphicalTakeoff and return the action', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const emits = [];

    facade.broadcastCommitGraphicalTakeoff$.subscribe((action) => emits.push(action));

    actions$.next(SplitWindowBroadcastActions.broadcastCommitGraphicalTakeoff());

    expect(emits[0]).toEqual(SplitWindowBroadcastActions.broadcastCommitGraphicalTakeoff());
  });

  it('commitGraphicalTakeoff() should dispatch commitGraphicalTakeoff', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const spy = jest.spyOn(store, 'dispatch');

    facade.commitGraphicalTakeoff();

    expect(spy).toHaveBeenCalledWith(SplitWindowDrawingActions.commitGraphicalTakeoff());
  });

  it('should dispatch selectDrawing action with the correct drawingId', () => {
    facade = TestBed.inject(SplitWindowDrawingFacade);
    const spy = jest.spyOn(store, 'dispatch');
    const drawingId = 'test-drawing-id';

    facade.selectDrawing(drawingId);

    expect(spy).toHaveBeenCalledWith(SplitWindowDrawingActions.selectDrawing({ drawingId }));
  });
});
