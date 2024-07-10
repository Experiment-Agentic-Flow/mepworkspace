import { TestBed } from '@angular/core/testing';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { EMPTY, ReplaySubject, of } from 'rxjs';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import * as EstimateTakeoffBroadcastActions from './estimate-takeoff-broadcast.actions';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import * as EstimateTakeoffSelectors from './estimate-takeoff.selectors';
import { provideMockActions } from '@ngrx/effects/testing';

describe('EstimateTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [EstimateTakeoffFacade, provideMockStore(), provideMockActions(() => actions$)],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(EstimateTakeoffFacade);
    expect(subject).toBeTruthy();
  });

  it('setSelectedLineItem() should dispatch a setSelectedLineItem() action to set a new estimateLineItem in state so that it can be displayed in the slider', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const estimateItem: EstimateLineItem = <any>{};
    subject.setSelectedLineItem(estimateItem);

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.setSelectedLineItem({ item: estimateItem }));
  });

  it('clearSelectedLineItem() should dispatch a clearSelectedLineItem() action to clear the currently displayed item in the slider', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.clearSelectedLineItem();

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.clearSelectedLineItem());
  });

  it('duplicateAssembly() should dispatch a duplicateAssembly() action to duplicate the AssemblyLineItem', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const assembly: EstimateLineItem = <EstimateLineItem>{ id: '1234', isAssembly: true, children: [] };
    subject.duplicateAssembly(assembly);

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.duplicateAssembly({ assembly: assembly }));
  });

  it('duplicateEstimateLineItem() should dispatch a duplicateEstimateLineItem() action to duplicate the LineItem', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const lineItem: EstimateLineItem = <EstimateLineItem>{ id: '1234' };
    subject.duplicateEstimateLineItem(lineItem);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.duplicateEstimateLineItem({ lineItem: lineItem })
    );
  });

  describe('editAssemblySuccess$', () => {
    it('should emit when edit assembly was successful', () => {
      const subject = TestBed.inject(EstimateTakeoffFacade);
      const emits = [];

      subject.editAssemblySuccess$.subscribe((emit) => emits.push(emit));

      actions$.next(EstimateTakeoffActions.editAssemblySuccess(<any>{}));

      expect(emits.length).toEqual(1);
    });
  });

  it('updateLineItemQuantity() should dispatch an updateLineItemQuantity() action to update the EstimateLineItem', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.updateLineItemQuantity('123456', 194.34);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.updateLineItemQuantity({ itemId: '123456', quantity: 194.34 })
    );
  });

  it('deleteLineItem() should dispatch a deleteLineItem() action to update the EstimateLineItem', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const estimateItem: EstimateLineItem = <any>{};
    subject.deleteLineItem('123456');

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.deleteLineItem({ itemId: '123456' }));
  });

  it('deleteLineItemsByAnnotationGroup() should dispatch a deleteLineItemsByAnnotationGroup() action to update the EstimateLineItems and annotations', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.deleteLineItemsByAnnotationGroup(['id1', 'id2'], 'id');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.deleteLineItemsByAnnotationGroup({ itemIds: ['id1', 'id2'], fittingId: 'id' })
    );
  });

  it('deleteLineItemsByAnnotations() should dispatch a deleteLineItemsByAnnotations() action to update the EstimateLineItems', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const annotationGroup = {
      id: 'test-group-id',
      estimateLineItemId: 'test-takeoff-id',
      annotations: [],
    } as AnnotationGroup;

    const annotationDetails = {
      annotationGroup: annotationGroup,
      countedCount: 5,
      countedLength: 2,
    };

    subject.deleteLineItemsByAnnotations(['id1', 'id2'], annotationDetails);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.deleteLineItemsByAnnotations({
        itemIds: ['id1', 'id2'],
        annotationDetails: annotationDetails,
      })
    );
  });

  it('isLineItemCreated$ should return true if estimateLineItem has been created', () => {
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === EstimateTakeoffSelectors.getIsLineItemCreated) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(EstimateTakeoffFacade);

    const emits = [];
    subject.isLineItemCreated$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('isLineItemQuantityUpdated$ should return true if estimateLineItem has been updated', () => {
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === EstimateTakeoffSelectors.getIsLineItemQuantityUpdated) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(EstimateTakeoffFacade);

    const emits = [];
    subject.isLineItemQuantityUpdated$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('isLineItemError$ should return true if an error occurs', () => {
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === EstimateTakeoffSelectors.getIsLineItemError) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(EstimateTakeoffFacade);

    const emits = [];
    subject.isLineItemError$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('setAvailableLineItemSizes should dispatch an action to set the available sizes', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.setAvailableLineItemSizes([<any>{ size: 'size' }]);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.setAvailableLineItemSizes({ sizes: [<any>{ size: 'size' }] })
    );
  });

  it('setSelectedLineItemSize should dispatch an action to set the size for selected estimate line item', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.setSelectedLineItemSize('size 1');

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.setSelectedLineItemSize({ size: 'size 1' }));
  });

  it('isAuditTrailLoaded$ should return true if audit trail loaded success has been called', () => {
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === EstimateTakeoffSelectors.getIsAuditTrailLoaded) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(EstimateTakeoffFacade);

    const emits = [];
    subject.isAuditTrailLoaded$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('isLineItemQuantitiesUpdated$ should return true if line item has been updated', () => {
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === EstimateTakeoffSelectors.getIsLineItemQuantitiesUpdated) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(EstimateTakeoffFacade);

    const emits = [];
    subject.isLineItemQuantitiesUpdated$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(true);
  });

  it('updateLineItemQuantities() should dispatch an updateLineItemQuantities() action to update the EstimateLineItem', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.updateLineItemQuantities('123456', 15, 2.36);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.updateLineItemQuantities({ itemId: '123456', count: 15, length: 2.36 })
    );
  });

  it('replaceEstimateLineItem() should dispatch a replaceEstimateLineItem() action to replace the LineItem', () => {
    const estimateId: string = 'estimateId';
    const itemToReplace: EstimateLineItem = <any>{
      estimateId: estimateId,
      itemDescription: 'itemToReplace',
    };
    const selectedLineItem: EstimateLineItem = <any>{
      estimateId: estimateId,
      itemDescription: 'selectedLineItem',
    };
    const isReplaceAllEnabled: boolean = true;

    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.replaceEstimateLineItem(estimateId, itemToReplace, selectedLineItem, isReplaceAllEnabled);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.replaceEstimateLineItem({
        estimateId,
        itemToReplace,
        selectedLineItem,
        isReplaceAllEnabled,
      })
    );
  });

  it('isLineItemReplaced$ should return true if estimateLineItem has been replaced', () => {
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === EstimateTakeoffSelectors.getIsLineItemReplaced) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(EstimateTakeoffFacade);

    const emits = [];
    subject.isLineItemReplaced$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(true);
  });

  it('selectAnnotationByEstimateLineItemId should dispatch an action to select the annotations corresponding to the selected audit trail item id', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);
    const selectedLineItemId = 'id';

    subject.selectAnnotationByEstimateLineItemId(selectedLineItemId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.selectAnnotationByEstimateLineItemId({ selectedLineItemId })
    );
  });

  describe('linkAnnotation', () => {
    it('should emit link annotation', () => {
      const subject = TestBed.inject(EstimateTakeoffFacade);
      const emits = [];
      const selectedLineItemId = '1';
      const itemDescription = 'item';
      const lineItemType = AnnotationGroupType.manualCountTakeoff;

      const mockPayload = {
        selectedLineItemId,
        itemDescription,
        lineItemType,
      };

      subject.linkAnnotation$.subscribe((emit) => emits.push(emit));

      actions$.next(EstimateTakeoffActions.linkAnnotation(mockPayload));

      expect(emits[0]).toEqual({
        selectedLineItemId: '1',
        itemDescription: 'item',
        lineItemType: AnnotationGroupType.manualCountTakeoff,
        type: '[EstimateTakeoff] Link Annotation',
      });
    });

    it('should dispatch an action to link annotation', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(EstimateTakeoffFacade);
      const selectedLineItemId = '1';
      const itemDescription = 'item';
      const lineItemType = AnnotationGroupType.manualCountTakeoff;

      subject.linkAnnotation(selectedLineItemId, itemDescription, lineItemType);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        EstimateTakeoffActions.linkAnnotation({ selectedLineItemId, itemDescription, lineItemType })
      );
    });
  });

  describe('broadcastRefreshAuditTrailGrid$', () => {
    it('should dispatch an action to refresh audit trail grid', () => {
      const subject = TestBed.inject(EstimateTakeoffFacade);
      const emits = [];

      subject.broadcastRefreshAuditTrailGrid$.subscribe((emit) => emits.push(emit));

      actions$.next(EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid());

      expect(emits[0]).toEqual({ type: '[EstimateTakeoff Broadcast] Refresh Audit Trail Grid' });
    });
  });

  describe('toggleTakeoff$', () => {
    [true, false].forEach((toggleTakeoff) => {
      it('should emit when EstimateTakeoffActions.toggleTakeoff is called', () => {
        const subject = TestBed.inject(EstimateTakeoffFacade);
        const emits = [];

        subject.toggleTakeoff$.subscribe((emit) => emits.push(emit));

        actions$.next(EstimateTakeoffActions.toggleTakeoff({ toggleTakeoff }));

        expect(emits.length).toEqual(1);
      });
    });
  });

  describe('setIsPrimaryDrawingDisabled', () => {
    [true, false].forEach((testCase) => {
      it('should dispach EstimateTakeoffActions.setIsPrimaryDrawingDisabled with correct data when called', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');
        const subject = TestBed.inject(EstimateTakeoffFacade);
    
        subject.setIsPrimaryDrawingDisabled(testCase);
    
        expect(storeMock.dispatch).toHaveBeenCalledWith(
          EstimateTakeoffActions.setIsPrimaryDrawingDisabled({ isPrimaryDrawingDisabled: testCase })
        );
      });
    });
  });

  [true, false].forEach((testCase) => {
    it('should subscribe to EstimateTakeoffActions.setIsPrimaryDrawingLoaded and broadcastedSetIsPrimaryDrawingLoaded$ should return the action payload', () => {
      const subject = TestBed.inject(EstimateTakeoffFacade);
      const emits = [];
  
      subject.broadcastedSetIsPrimaryDrawingLoaded$.subscribe((primaryDrawingLoaded) =>
        emits.push(primaryDrawingLoaded)
      );
  
      const mockPayload = {
        isPrimaryDrawingLoaded: testCase,
      };
      actions$.next(EstimateTakeoffActions.setIsPrimaryDrawingLoaded(mockPayload));
  
      expect(emits[0]).toEqual({
        type: '[EstimateTakeoff] Set Is Primary Drawing Loaded',
        payload: mockPayload,
      });
    });
  });
});
