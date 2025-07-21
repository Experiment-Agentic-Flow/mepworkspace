import { TestBed } from '@angular/core/testing';
import { ContentItemSize } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as EstimateTakeoffBroadcastActions from './estimate-takeoff-broadcast.actions';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import * as EstimateTakeoffSelectors from './estimate-takeoff.selectors';
import { WbsUpdate, WbsUpdateAction } from '@hcworkspace/hcui/wbs/model';

describe('EstimateTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;
  let storeMock: MockStore;
  let subject: EstimateTakeoffFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [EstimateTakeoffFacade, provideMockStore(), provideMockActions(() => actions$)],
    });
    storeMock = TestBed.inject(MockStore);
    subject = TestBed.inject(EstimateTakeoffFacade);
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  it('setSelectedLineItem() should dispatch a setSelectedLineItem() action to set a new estimateLineItem in state so that it can be displayed in the slider', () => {
    jest.spyOn(storeMock, 'dispatch');

    const estimateItem: EstimateLineItem = {} as EstimateLineItem;
    subject.setSelectedLineItem(estimateItem);

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.setSelectedLineItem({ item: estimateItem }));
  });

  it('getAssemblyLineItemsDetails() should dispatch a getAssemblyLineItemDetails() action to get the child lineitems of an assembly line item', () => {
    jest.spyOn(storeMock, 'dispatch');

    subject.getAssemblyLineItemsDetails('12345', '56789');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.getAssemblyLineItemDetails({ estimateId: '12345', assemblyLineItemId: '56789' })
    );
  });

  it('getTypicalLineItemsDetails() should dispatch a getTypicalLineItemsDetails() action to get the child lineitems of a typical line item', () => {
    jest.spyOn(storeMock, 'dispatch');

    subject.getTypicalLineItemsDetails('12345', '56789');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.getTypicalLineItemDetails({ estimateId: '12345', typicalLineItemId: '56789' })
    );
  });

  it('clearSelectedLineItem() should dispatch a clearSelectedLineItem() action to clear the currently displayed item in the slider', () => {
    jest.spyOn(storeMock, 'dispatch');

    subject.clearSelectedLineItem();

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.clearSelectedLineItem());
  });

  it('duplicateEstimateLineItems() should dispatch a duplicateEstimateLineItems() action to duplicate the LineItems', () => {
    jest.spyOn(storeMock, 'dispatch');

    const lineItems: EstimateLineItem[] = [<EstimateLineItem>{ id: '1234' }];
    const estimateId = '1234';
    subject.duplicateEstimateLineItems(estimateId, lineItems);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.duplicateEstimateLineItems({ estimateId, lineItems })
    );
  });

  it('resetIsDuplicatedSuccessfully() should dispatch a resetIsDuplicatedSuccessfully() action to reset the duplicate success flag', () => {
    jest.spyOn(storeMock, 'dispatch');

    subject.resetIsDuplicatedSuccessfully();

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.resetIsDuplicatedSuccessfully());
  });

  describe('expandedAssemblyLineItems$', () => {
    it('should return the assembly line details', () => {
      storeMock.overrideSelector(EstimateTakeoffSelectors.getAuditTrailExpandedRowDetails, [<any>{ id: '1234' }]);

      const emits = [];
      subject.auditTrailExpandedRowDetails$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual([<any>{ id: '1234' }]);
    });
  });

  describe('editAssemblySuccess$', () => {
    it('should emit when edit assembly was successful', () => {
      const emits = [];

      subject.editAssemblySuccess$.subscribe((emit) => emits.push(emit));

      actions$.next(EstimateTakeoffActions.editAssemblySuccess(<any>{}));

      expect(emits.length).toEqual(1);
    });
  });

  it('updateLineItemQuantity() should dispatch an updateLineItemQuantity() action to update the EstimateLineItem', () => {
    jest.spyOn(storeMock, 'dispatch');

    subject.updateLineItemQuantity('123456', 194.34);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.updateLineItemQuantity({ itemId: '123456', quantity: 194.34 })
    );
  });

  it('deleteLineItem() should dispatch a deleteLineItem() action to update the EstimateLineItem', () => {
    jest.spyOn(storeMock, 'dispatch');

    subject.deleteLineItem('123456');

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.deleteLineItem({ itemId: '123456' }));
  });

  it('auditTrailRowUpdated() should dispatch an auditTrailRowUpdated() action to update the EstimateLineItem', () => {
    jest.spyOn(storeMock, 'dispatch');

    subject.auditTrailRowUpdated('123456');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.auditTrailRowUpdated({ lineItemId: '123456' })
    );
  });

  it('clearAuditTrailExpandedRowDetails() should dispatch an clearAuditTrailExpandedRowDetails() action to clear all cached row details', () => {
    jest.spyOn(storeMock, 'dispatch');

    subject.clearAuditTrailExpandedRowDetails();

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.clearAuditTrailExpandedRowDetails());
  });

  it('deleteLineItemsByAnnotationGroup() should dispatch a deleteLineItemsByAnnotationGroup() action to update the EstimateLineItems and annotations', () => {
    jest.spyOn(storeMock, 'dispatch');

    subject.deleteLineItemsByAnnotationGroup(['id1', 'id2'], 'id');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.deleteLineItemsByAnnotationGroup({ itemIds: ['id1', 'id2'], fittingId: 'id' })
    );
  });

  it('deleteLineItemsByAnnotations() should dispatch a deleteLineItemsByAnnotations() action to update the EstimateLineItems', () => {
    jest.spyOn(storeMock, 'dispatch');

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
    storeMock.overrideSelector(EstimateTakeoffSelectors.getIsLineItemCreated, true);

    const emits = [];
    subject.isLineItemCreated$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('isLineItemQuantityUpdated$ should return true if estimateLineItem has been updated', () => {
    storeMock.overrideSelector(EstimateTakeoffSelectors.getIsLineItemQuantityUpdated, true);

    const emits = [];
    subject.isLineItemQuantityUpdated$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('isLineItemError$ should return true if an error occurs', () => {
    storeMock.overrideSelector(EstimateTakeoffSelectors.getIsLineItemError, true);

    const emits = [];
    subject.isLineItemError$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('setAvailableLineItemSizes should dispatch an action to set the available sizes', () => {
    jest.spyOn(storeMock, 'dispatch');

    subject.setAvailableLineItemSizes([{ size: 'size' }] as ContentItemSize[]);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.setAvailableLineItemSizes({ sizes: [{ size: 'size' }] as ContentItemSize[] })
    );
  });

  it('setSelectedLineItemSize should dispatch an action to set the size for selected estimate line item', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'dispatch');

    subject.setSelectedLineItemSize('size 1');

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.setSelectedLineItemSize({ size: 'size 1' }));
  });

  it('isAuditTrailLoaded$ should return true if audit trail loaded success has been called', () => {
    storeMock.overrideSelector(EstimateTakeoffSelectors.getIsAuditTrailLoaded, true);

    const emits = [];
    subject.isAuditTrailLoaded$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('isLineItemQuantitiesUpdated$ should return true if line item has been updated', () => {
    storeMock.overrideSelector(EstimateTakeoffSelectors.getIsLineItemQuantitiesUpdated, true);

    const emits = [];
    subject.isLineItemQuantitiesUpdated$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(true);
  });

  it('updateLineItemQuantities() should dispatch an updateLineItemQuantities() action to update the EstimateLineItem', () => {
    jest.spyOn(storeMock, 'dispatch');

    subject.updateLineItemQuantities('123456', 15, 2.36);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.updateLineItemQuantities({ itemId: '123456', count: 15, length: 2.36 })
    );
  });

  it('replaceEstimateLineItem() should dispatch a replaceEstimateLineItem() action to replace the LineItem', () => {
    const estimateId: string = 'estimateId';
    const itemToReplace: EstimateLineItem = {
      estimateId: estimateId,
      itemDescription: 'itemToReplace',
    } as EstimateLineItem;
    const selectedLineItem: EstimateLineItem = {
      estimateId: estimateId,
      itemDescription: 'selectedLineItem',
    } as EstimateLineItem;
    const isReplaceAllEnabled: boolean = true;

    jest.spyOn(storeMock, 'dispatch');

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
    storeMock.overrideSelector(EstimateTakeoffSelectors.getIsLineItemReplaced, true);

    const emits = [];
    subject.isLineItemReplaced$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(true);
  });

  describe('linkAnnotation', () => {
    it('should emit link annotation', () => {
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
      jest.spyOn(storeMock, 'dispatch');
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
      const emits = [];

      subject.broadcastRefreshAuditTrailGrid$.subscribe((emit) => emits.push(emit));

      actions$.next(EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid());

      expect(emits[0]).toEqual({ type: '[EstimateTakeoff Broadcast] Refresh Audit Trail Grid' });
    });
  });

  describe('broadcastRefreshDetailedAuditTrailGrid$', () => {
    it('should emit success and drawingId when broadcastRefreshDetailedAuditTrailGrid action is dispatched', () => {
      const emits = [];
      const drawingId = 'drawing-123';

      subject.broadcastRefreshDetailedAuditTrailGrid$.subscribe((emit) => emits.push(emit));

      actions$.next(EstimateTakeoffBroadcastActions.broadcastRefreshDetailedAuditTrailGrid({ drawingId }));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual({
        success: true,
        drawingId: 'drawing-123',
      });
    });
  });

  describe('toggleTakeoff$', () => {
    [true, false].forEach((toggleTakeoff) => {
      it('should emit when EstimateTakeoffActions.toggleTakeoff is called', () => {
        const emits = [];

        subject.toggleTakeoff$.subscribe((emit) => emits.push(emit));

        actions$.next(EstimateTakeoffActions.toggleTakeoff({ toggleTakeoff }));

        expect(emits.length).toEqual(1);
      });
    });
  });
  it('loadItems() should dispatch an loadItems() action', () => {
    jest.spyOn(storeMock, 'dispatch');
    const selectedItems: EstimateLineItem[] = [<any>{ id: '1' }];

    subject.loadTypicalItemsDialog(selectedItems);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.loadItemsForTypicalDialog({ selectedItems: selectedItems })
    );
  });

  it('updateEstimateLineItemsWbs() should dispatch an updateEstimateLineItemsWbs() action to update WBS for estimate line items', () => {
    jest.spyOn(storeMock, 'dispatch');

    const wbsUpdateRequest: WbsUpdate = {
      estimateId: 'test-estimate-id',
      lineIds: ['line1', 'line2', 'line3'],
      workBreakdown1: { value: 'WBS1', action: WbsUpdateAction.Set },
      workBreakdown2: { value: 'WBS2', action: WbsUpdateAction.Set },
      workBreakdown3: { value: 'WBS3', action: WbsUpdateAction.Set },
      workBreakdown4: { value: 'WBS4', action: WbsUpdateAction.Set },
    };

    subject.updateEstimateLineItemsWbs(wbsUpdateRequest);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.updateEstimateLineItemsWbs({ wbsUpdateRequest })
    );
  });

  it('resetIsUpdatedWbsSuccessfully() should dispatch a resetIsUpdatedWbsSuccessfully() action to reset the WBS update success flag', () => {
    jest.spyOn(storeMock, 'dispatch');

    subject.resetIsUpdatedWbsSuccessfully();

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.resetIsUpdatedWbsSuccessfully());
  });

  it('isWbsUpdatedSuccessfully should return whether WBS update completed successfully', () => {
    storeMock.overrideSelector(EstimateTakeoffSelectors.getIsWbsUpdatedSuccessfully, true);
    storeMock.refreshState();

    expect(subject.isWbsUpdatedSuccessfully()).toBe(true);

    storeMock.overrideSelector(EstimateTakeoffSelectors.getIsWbsUpdatedSuccessfully, false);
    storeMock.refreshState();

    expect(subject.isWbsUpdatedSuccessfully()).toBe(false);
  });
});
