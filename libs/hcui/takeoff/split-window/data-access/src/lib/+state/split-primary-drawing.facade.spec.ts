import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import {
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, ReplaySubject, of } from 'rxjs';
import * as SplitPrimaryDrawingBroadcastedActions from './split-primary-drawing-broadcast.actions';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';
import { SplitPrimaryDrawingFacade } from './split-primary-drawing.facade';
import { PrimaryDrawingPartialState, initialState } from './split-primary-drawing.reducer';
import { primaryDrawingQuery } from './split-primary-drawing.selector';

describe('PrimaryDrawingFacade', () => {
  let facade: SplitPrimaryDrawingFacade;
  let store: MockStore<PrimaryDrawingPartialState>;
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [SplitPrimaryDrawingFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<PrimaryDrawingPartialState>;
  });

  it('should be created', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    expect(facade).toBeTruthy();
  });

  it('should select isPrimaryDrawingDetached$', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === primaryDrawingQuery.getIsPrimaryDrawingDetached) {
        return of(true);
      }
      return EMPTY;
    });
    facade = TestBed.inject(SplitPrimaryDrawingFacade);

    const emits = [];
    facade.isPrimaryDrawingDetached$.subscribe((isDetached) => {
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

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === primaryDrawingQuery.getActiveTakeoff) {
        return of(activeTakeoff);
      }
      return EMPTY;
    });
    facade = TestBed.inject(SplitPrimaryDrawingFacade);

    const emits = [];
    facade.activeTakeoff$.subscribe((activeTakeoff) => {
      emits.push(activeTakeoff);
    });

    expect(emits[0]).toEqual(activeTakeoff);
  });

  it('should subscribe to SplitPrimaryDrawingActions.linkLineItemAnnotationCompleted and linkLineItemAnnotationCompleted$ should return the action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const emits = [];

    facade.linkLineItemAnnotationCompleted$.subscribe((completed) => emits.push(completed));

    actions$.next(SplitPrimaryDrawingActions.linkLineItemAnnotationCompleted());

    expect(emits[0]).toEqual({
      type: '[Split Primary Drawing] Link LineItem Annotation Completed',
    });
  });

  it('should subscribe to SplitPrimaryDrawingBroadcastedActions.broadcastLinkLineItemAnnotationFailed and linkLineItemAnnotationFailed$ should return the action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const emits = [];

    facade.linkLineItemAnnotationFailed$.subscribe((failure) => emits.push(failure));

    actions$.next(SplitPrimaryDrawingBroadcastedActions.broadcastLinkLineItemAnnotationFailed());

    expect(emits[0]).toEqual({
      type: '[Split Primary Drawing Broadcast] Link LineItem Annotation Failed',
    });
  });

  it('should subscribe to SplitPrimaryDrawingBroadcastedActions.broadcastLinkAnnotation and selectedLineItemToBeLinked$ should return the action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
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

    actions$.next(SplitPrimaryDrawingBroadcastedActions.broadcastLinkAnnotation(mockPayload));

    expect(emits[0]).toEqual({
      payload: mockPayload,
      type: '[Split Primary Drawing Broadcast] Link Annotation',
    });
  });

  it('should subscribe to SplitPrimaryDrawingBroadcastedActions.broadcastSelectAnnotationByEstimateLineItemId and broadcastedSelectAnnotationByEstimateLineItemId$ should return the action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const emits = [];

    facade.broadcastedSelectAnnotationByEstimateLineItemId$.subscribe((selectedLineItem) =>
      emits.push(selectedLineItem)
    );

    const mockPayload = {
      selectedLineItemId: '1',
    };
    actions$.next(SplitPrimaryDrawingBroadcastedActions.broadcastSelectAnnotationByEstimateLineItemId(mockPayload));

    expect(emits[0]).toEqual({
      type: '[Split Primary Drawing Broadcast] Select Annotation By Estimate Line Item Id',
      payload: mockPayload,
    });
  });

  it('should dispatch splitPrimaryDrawing action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.splitPrimaryDrawing();

    expect(spy).toHaveBeenCalledWith(SplitPrimaryDrawingActions.splitPrimaryDrawing());
  });

  it('should dispatch combinePrimaryDrawing action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.combinePrimaryDrawing();

    expect(spy).toHaveBeenCalledWith(SplitPrimaryDrawingActions.combinePrimaryDrawing());
  });

  it('should dispatch setIsPrimaryDrawingDetached action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.setIsPrimaryDrawingDetached();

    expect(spy).toHaveBeenCalledWith(SplitPrimaryDrawingActions.setIsPrimaryDrawingDetached());
  });

  it('should dispatch linkLineItemAnnotation action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');
    const linkItem = {
      annotationGroupId: 'annotationGroupId1',
      count: 3,
      estimateId: 'estId1',
      estimateLineItemId: 'estimateLineItemId1',
      length: 0,
      itemDescription: 'itemDescription',
      annotationSourceName: 'Recepticle',
    };

    facade.linkLineItemAnnotation(linkItem);

    expect(spy).toHaveBeenCalledWith(SplitPrimaryDrawingActions.linkLineItemAnnotation({ linkItem }));
  });

  it('should dispatch updateScale action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.updateScale('drawingId', 1.4);

    expect(spy).toHaveBeenCalledWith(
      SplitPrimaryDrawingActions.updateScale({ drawingId: 'drawingId', scaleMultiplier: 1.4 })
    );
  });

  it('should dispatch startDeleteTakeoff action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.startDeleteTakeoff('estimateLineItemId', 'annotationGroupId', 'estimateId');

    expect(spy).toHaveBeenCalledWith(
      SplitPrimaryDrawingActions.startDeleteTakeoff({
        estimateLineItemId: 'estimateLineItemId',
        annotationGroupId: 'annotationGroupId',
        estimateId: 'estimateId',
      })
    );
  });

  it('should subscribe to SplitPrimaryDrawingActions.deleteTakeoffCompleted and deleteTakeoffCompleted$ should return the action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const emits = [];

    facade.deleteTakeoffCompleted$.subscribe((completed) => emits.push(completed));

    actions$.next(SplitPrimaryDrawingActions.deleteTakeoffCompleted());

    expect(emits[0]).toEqual({
      type: '[Split Primary Drawing] Delete Takeoff Completed',
    });
  });

  it('should subscribe to SplitPrimaryDrawingBroadcastedActions.broadcastFinishTakeoff and finishTakeoff$ should return the action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const emits = [];

    facade.finishTakeoffFromSplitTakeoff$.subscribe((completed) => emits.push(completed));

    actions$.next(SplitPrimaryDrawingBroadcastedActions.broadcastFinishTakeoffFromSplitTakeoff());

    expect(emits[0]).toEqual({
      type: '[Split Primary Drawing Broadcast] Finish Takeoff From Split Takeoff',
    });
  });

  it('should subscribe to SplitPrimaryDrawingBroadcastedActions.broadcastDeleteTakeoffFailed and deleteTakeoffFailed$ should return the action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const emits = [];

    facade.deleteTakeoffFailed$.subscribe((failure) => emits.push(failure));

    const mockPayload = {
      annotationGroupId: '1',
    };
    actions$.next(SplitPrimaryDrawingBroadcastedActions.broadcastDeleteTakeoffFailed(mockPayload));

    expect(emits[0]).toEqual({
      payload: mockPayload,
      type: '[Split Primary Drawing Broadcast] Delete Takeoff Failed',
    });
  });

  it('should dispatch updateLineItemByChangingAnnotationGroup action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.updateLineItemByChangingAnnotationGroup(['1'], {
      annotationGroup: null,
      countedCount: 10,
      countedLength: 0,
    });

    expect(spy).toHaveBeenCalledWith(
      SplitPrimaryDrawingActions.updateLineItemByChangingAnnotationGroup({
        itemIds: ['1'],
        annotationDetails: { annotationGroup: null, countedCount: 10, countedLength: 0 },
      })
    );
  });

  describe('takeoffQuantityCleared$', () => {
    it('should subscribe to SplitPrimaryDrawingBroadcastedActions.broadcastCountCleared and takeoffQuantityCleared$ should return the action', () => {
      facade = TestBed.inject(SplitPrimaryDrawingFacade);
      const emits = [];

      facade.takeoffQuantityCleared$.subscribe((completed) => emits.push(completed));

      actions$.next(SplitPrimaryDrawingBroadcastedActions.broadcastCountCleared());

      expect(emits[0]).toEqual({
        type: '[Split Primary Drawing Broadcast Takeoff Measure] Count Cleared',
      });
    });

    it('should subscribe to SplitPrimaryDrawingBroadcastedActions.broadcastLengthCleared and takeoffQuantityCleared$ should return the action', () => {
      facade = TestBed.inject(SplitPrimaryDrawingFacade);
      const emits = [];

      facade.takeoffQuantityCleared$.subscribe((completed) => emits.push(completed));

      actions$.next(SplitPrimaryDrawingBroadcastedActions.broadcastLengthCleared());

      expect(emits[0]).toEqual({
        type: '[Split Primary Drawing Broadcast Takeoff Measure] Length Cleared',
      });
    });
  });

  it('setCurrentAnnotationGroup should dispatch SplitPrimaryDrawingActions.setCurrentAnnotationGroup action', () => {
    const annotation = {
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      annotations: [],
    } as AnnotationGroup;

    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.setCurrentAnnotationGroup(annotation);

    expect(spy).toHaveBeenCalledWith(
      SplitPrimaryDrawingActions.setCurrentAnnotationGroup({
        currentAnnotation: annotation,
      })
    );
  });

  it('should dispatch cancelTakeoff action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.cancelTakeoff();

    expect(spy).toHaveBeenCalledWith(SplitPrimaryDrawingActions.cancelTakeoff());
  });

  it('should dispatch cancelLinkAnnotation action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.cancelLinkAnnotation();

    expect(spy).toHaveBeenCalledWith(SplitPrimaryDrawingActions.cancelLinkAnnotation());
  });

  it('should dispatch toggleTakeoff action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.toggleTakeoff(true);

    expect(spy).toHaveBeenCalledWith(SplitPrimaryDrawingActions.toggleTakeoffOnDrawingCompare({ toggleTakeoff: true }));
  });

  describe('commitTakeoff$', () => {
    it('should dispatch commitTakeoff action', () => {
      facade = TestBed.inject(SplitPrimaryDrawingFacade);
      const spy = spyOn(store, 'dispatch');

      facade.commitTakeoff();

      expect(spy).toHaveBeenCalledWith(SplitPrimaryDrawingActions.commitTakeoff());
    });
  });

  it('should dispatch saveAnnotationGroups action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    const linkedGroupToSave1 = {
      id: 'linked-group-to-save-id-1',
      estimateLineItemId: 'takeoff-to-save-id-1',
    } as AnnotationGroup;
    const unlinkedGroupToSave = {
      id: 'unlinked-group-to-save-id-1',
      estimateLineItemId: undefined,
    } as AnnotationGroup;

    const data = [
      {
        annotationGroup: linkedGroupToSave1,
        crudOperation: CrudOperation.save,
      },
      {
        annotationGroup: unlinkedGroupToSave,
        crudOperation: CrudOperation.save,
      },
    ] as AnnotationGroupSaveObject[];

    facade.saveAnnotationGroups(data);

    expect(spy).toHaveBeenCalledWith(SplitPrimaryDrawingActions.saveAnnotationGroups(data));
  });

  [true, false].forEach((testCase) => {
    it('should subscribe to SplitPrimaryDrawingBroadcastedActions.broadcastSetIsPrimaryDrawingDisabled and broadcastedSetIsPrimaryDrawingDisabled$ should return the action payload', () => {
      facade = TestBed.inject(SplitPrimaryDrawingFacade);
      const emits = [];

      facade.broadcastedSetIsPrimaryDrawingDisabled$.subscribe((primaryDrawingStatus) =>
        emits.push(primaryDrawingStatus)
      );

      actions$.next(
        SplitPrimaryDrawingBroadcastedActions.broadcastSetIsPrimaryDrawingDisabled({
          isPrimaryDrawingDisabled: testCase,
        })
      );

      expect(emits[0]).toEqual({
        type: '[Split Primary Drawing Broadcast] Set Is Primary Drawing Disabled',
        isPrimaryDrawingDisabled: testCase,
      });
    });
  });

  describe('setIsPrimaryDrawingLoaded', () => {
    [true, false].forEach((testCase) => {
      it('should dispatch SplitPrimaryDrawingActions.setIsPrimaryDrawingLoaded with correct data when called', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(SplitPrimaryDrawingFacade);

        subject.setIsPrimaryDrawingLoaded(testCase);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          SplitPrimaryDrawingActions.setIsPrimaryDrawingLoaded({ isPrimaryDrawingLoaded: testCase })
        );
      });
    });
  });

  it('selectAnnotationByEstimateLineItemId should dispatch an action to select the annotations corresponding to the selected audit trail item id', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(SplitPrimaryDrawingFacade);
    const selectedLineItemId = 'id';

    subject.selectAnnotationByEstimateLineItemId(selectedLineItemId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      SplitPrimaryDrawingActions.selectAnnotationByEstimateLineItemId({ selectedLineItemId })
    );
  });

  describe('setIsPrimaryDrawingDisabled', () => {
    [true, false].forEach((testCase) => {
      it('should dispatch EstimateTakeoffActions.setIsPrimaryDrawingDisabled with correct data when called', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(SplitPrimaryDrawingFacade);

        subject.setIsPrimaryDrawingDisabled(testCase);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          SplitPrimaryDrawingActions.setIsPrimaryDrawingDisabled({ isPrimaryDrawingDisabled: testCase })
        );
      });
    });
  });

  [true, false].forEach((testCase) => {
    it('should subscribe to SplitPrimaryDrawingActions.setIsPrimaryDrawingLoaded and broadcastedSetIsPrimaryDrawingLoaded$ should return the action payload', () => {
      const subject = TestBed.inject(SplitPrimaryDrawingFacade);
      const emits = [];

      subject.broadcastedSetIsPrimaryDrawingLoaded$.subscribe((primaryDrawingLoaded) =>
        emits.push(primaryDrawingLoaded)
      );

      actions$.next(SplitPrimaryDrawingBroadcastedActions.broadcastSetIsPrimaryDrawingLoaded({ isPrimaryDrawingLoaded: testCase }));

      expect(emits[0]).toEqual({
        type: '[Split Primary Drawing Broadcast] Set Is Primary Drawing Loaded',
        isPrimaryDrawingLoaded: testCase,
      });
    });
  });
});
