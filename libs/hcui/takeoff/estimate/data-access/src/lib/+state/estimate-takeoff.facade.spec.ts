import { TestBed } from '@angular/core/testing';
import { ContentItemSize } from '@hcworkspace/data-models/estimate-models';
import { WbsUpdate, WbsUpdateAction } from '@hcworkspace/hcui/wbs/model';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import * as EstimateTakeoffSelectors from './estimate-takeoff.selectors';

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

  it('isLineItemCreated$ should return true if estimateLineItem has been created', () => {
    storeMock.overrideSelector(EstimateTakeoffSelectors.getIsLineItemCreated, true);

    const emits = [];
    subject.isLineItemCreated$.subscribe((result) => emits.push(result));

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

  it('isLineItemsQuantitiesUpdated$ should return true if line item has been updated', () => {
    storeMock.overrideSelector(EstimateTakeoffSelectors.getIsLineItemsQuantitiesUpdated, true);

    const emits = [];
    subject.isLineItemsQuantitiesUpdated$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(true);
  });

  it('updateLineItemsQuantities() should dispatch an updateLineItemsQuantities() action to update the EstimateLineItem', () => {
    jest.spyOn(storeMock, 'dispatch');

    const quantityUpdates = [{ itemId: '123456', count: 15, length: 2.36 }];

    subject.updateLineItemsQuantities(quantityUpdates);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.updateLineItemsQuantities({
        quantityUpdates: quantityUpdates,
      })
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
      workBreakdown5: { value: 'WBS5', action: WbsUpdateAction.Set },
      workBreakdown6: { value: 'WBS6', action: WbsUpdateAction.Set },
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

  it('replaceAssembly() should dispatch a replaceAssembly() action to replace the assembly', () => {
    const estimateId: string = 'estimateId';
    const assemblyToReplace: EstimateLineItem = {
      estimateId: estimateId,
      itemDescription: 'assemblyToReplace',
    } as EstimateLineItem;
    const selectedReplacementAssembly: EstimateLineItem = {
      estimateId: estimateId,
      itemDescription: 'selectedReplacementAssembly',
    } as EstimateLineItem;
    const isReplaceAllEnabled: boolean = true;

    jest.spyOn(storeMock, 'dispatch');

    subject.replaceAssembly(estimateId, assemblyToReplace, selectedReplacementAssembly, isReplaceAllEnabled);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.replaceAssembly({
        estimateId,
        assemblyToReplace,
        selectedReplacementAssembly,
        isReplaceAllEnabled,
      })
    );
  });

  it('isAssemblyReplaced should return when assembly is replaced', () => {
    storeMock.overrideSelector(EstimateTakeoffSelectors.getIsAssemblyReplaced, true);
    storeMock.refreshState();

    expect(subject.isAssemblyReplaced()).toBe(true);

    storeMock.overrideSelector(EstimateTakeoffSelectors.getIsAssemblyReplaced, false);
    storeMock.refreshState();

    expect(subject.isAssemblyReplaced()).toBe(false);
  });

  it('isAssemblyReplaced$ should return true if assembly has been replaced', () => {
    storeMock.overrideSelector(EstimateTakeoffSelectors.getIsAssemblyReplaced, true);

    const emits = [];
    subject.isAssemblyReplaced$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(true);
  });

  it('isAssemblyReplaced$ should return false if assembly has not been replaced', () => {
    storeMock.overrideSelector(EstimateTakeoffSelectors.getIsAssemblyReplaced, false);

    const emits = [];
    subject.isAssemblyReplaced$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(false);
  });
});
