import { TestBed } from '@angular/core/testing';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import * as EstimateTakeoffBroadcastActions from './estimate-takeoff-broadcast.actions';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import * as EstimateTakeoffSelectors from './estimate-takeoff.selectors';
import { provideMockActions } from '@ngrx/effects/testing';
import { ContentItemSize } from '@hcworkspace/data-models/estimate-models';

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

  it('clearSelectedLineItem() should dispatch a clearSelectedLineItem() action to clear the currently displayed item in the slider', () => {
    jest.spyOn(storeMock, 'dispatch');

    subject.clearSelectedLineItem();

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.clearSelectedLineItem());
  });

  it('duplicateAssembly() should dispatch a duplicateAssembly() action to duplicate the AssemblyLineItem', () => {
    jest.spyOn(storeMock, 'dispatch');

    const assembly: EstimateLineItem = <EstimateLineItem>{ id: '1234', isAssembly: true, children: [] };
    subject.duplicateAssembly(assembly);

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.duplicateAssembly({ assembly: assembly }));
  });

  it('duplicateEstimateLineItem() should dispatch a duplicateEstimateLineItem() action to duplicate the LineItem', () => {
    jest.spyOn(storeMock, 'dispatch');

    const lineItem: EstimateLineItem = <EstimateLineItem>{ id: '1234' };
    subject.duplicateEstimateLineItem(lineItem);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.duplicateEstimateLineItem({ lineItem: lineItem })
    );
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

  it('selectedItems$ should return the selected line items', () => {
    const estimateItems: EstimateLineItem[] = [
      {
        id: '123456',
      },
    ] as EstimateLineItem[];

    storeMock.overrideSelector(EstimateTakeoffSelectors.getSelectedItems, estimateItems);

    const emits = [];
    subject.selectedItems$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(estimateItems);
  });

  it('setSelectedItems() should dispatch a setSelectedItems() action', () => {
    jest.spyOn(storeMock, 'dispatch');

    const estimateItems: EstimateLineItem[] = [
      {
        id: '123456',
      },
    ] as EstimateLineItem[];
    subject.setSelectedItems(estimateItems);

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.setSelectedItems({ items: estimateItems }));
  });

  it('setSelectedTypical() should dispatch a setSelectedTypical() action', () => {
    jest.spyOn(storeMock, 'dispatch');

    const selectedTypical = {
      id: '123456',
      name: 'test',
    };
    subject.setSelectedTypical({ id: selectedTypical.id, name: selectedTypical.name });

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.setSelectedTypical({ selectedTypical: selectedTypical })
    );
  });

  it('setDeselectedItems() should dispatch a setDeselectedItems() action', () => {
    jest.spyOn(storeMock, 'dispatch');

    const deselectedItems: EstimateLineItem[] = [{ id: 'id1' } as EstimateLineItem, { id: 'id2' } as EstimateLineItem];
    subject.setDeselectedItems(deselectedItems);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.setDeselectedItems({ items: deselectedItems })
    );
  });
});
