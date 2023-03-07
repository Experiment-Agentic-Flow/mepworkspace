import { TestBed } from '@angular/core/testing';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import * as EstimateTakeoffSelectors from './estimate-takeoff.selectors';
import { EMPTY, of } from 'rxjs';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('EstimateTakeoffFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [EstimateTakeoffFacade, provideMockStore()],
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

  it('setSelectedLineItemMeasureType() should dispatch a setSelectedLineItemMeasureType() action to set the measureType in state so that it can be displayed in the slider', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const mockMeasureType = 'length';
    subject.setSelectedLineItemMeasureType(mockMeasureType);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.setSelectedLineItemMeasureType({ measureType: mockMeasureType })
    );
  });

  it('clearSelectedLineItem() should dispatch a clearSelectedLineItem() action to clear the currently displayed item in the slider', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.clearSelectedLineItem();

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.clearSelectedLineItem());
  });

  it('createAssembly() should dispatch a createAssembly() action to create the AssemblyLineItem', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const assembly: EstimateLineItem = <EstimateLineItem>{ id: '1234', isAssembly: true, children: [] };
    subject.createAssembly(assembly);

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.createAssembly({ assembly: assembly }));
  });

  it('createLineItem() should dispatch a createLineItem() action to create the EstimateLineItem', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const estimateItem: EstimateLineItem = <any>{};
    subject.createLineItem(estimateItem);

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.createLineItem({ item: estimateItem }));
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

  it('updateLineItemDescription() should dispatch an updateLineItemDescription() action to update the EstimateLineItem', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const estimateItem: EstimateLineItem = <any>{};
    subject.updateSelectedLineItemDescription('New description');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.updateSelectedLineItemDescription({ description: 'New description' })
    );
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

  it('updateSelectedLineItemQuantity should dispatch an action with the quantity that was updated', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.updateSelectedLineItemQuantity(3);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 })
    );
  });

  it('availableLineItemSizes$ should return a list of the available size names', () => {
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === EstimateTakeoffSelectors.getAvailableLineItemSizes) {
        return of(['size']);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(EstimateTakeoffFacade);

    const emits = [];
    subject.availableLineItemSizes$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(['size']);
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

  it('setLineItemDescriptionAlreadyExists should dispatch an action to set the setIsLineItemDescriptionUniqueError for creating new custom item', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.setIsLineItemDescriptionUniqueError(true);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true })
    );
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

  it('resetIsAuditTrailLoaded should dispatch resetIsAuditTrailLoaded action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.resetIsAuditTrailLoaded();

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.resetIsAuditTrailLoaded());
  });

  it('isAutoFittingsToggled$ should return true if automatic fittings is on', () => {
    const storeMock = TestBed.inject(Store);
    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === EstimateTakeoffSelectors.getIsAutoFittingsToggled) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(EstimateTakeoffFacade);

    const emits = [];
    subject.isAutoFittingsToggled$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(true);
  });

  it('setIsAutoFittingsToggled should dispatch setIsAutoFittingsToggled action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.setIsAutoFittingsToggled(true);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.setIsAutoFittingsToggled({ isAutoFittingsToggled: true })
    );
  });

  it('generateAutoFittingsWithLineItems should dispatch generateAutoFittingsWithLineItems action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);
    const lineItem: EstimateLineItem = <any>{};

    subject.generateAutoFittingsWithLineItems(lineItem);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.generateAutoFittingsWithLineItems({ estimateLineItem: lineItem })
    );
  });

  it('createLineItems should dispatch createLineItems action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);
    const lineItems: EstimateLineItem[] = [<any>{}];

    subject.createLineItems(lineItems);

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.createLineItems({ lineItems: lineItems }));
  });

  it('updateSelectedAssemblyQuantities should dispatch an action with the assemblyLength and assemblyCount quantities', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.updateSelectedAssemblyQuantities(6, 7);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      EstimateTakeoffActions.updateSelectedAssemblyQuantities({ assemblyLength: 6, assemblyCount: 7 })
    );
  });

  it('addAssemblyComponentItem should dispatch addAssemblyComponentItem action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const updates = { assemblyItem: <any>{}, assemblyType: AssemblyType.Count };

    subject.addAssemblyComponentItem(updates);

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.addAssemblyComponentItem({ updates }));
  });

  it('deleteAssemblyComponentItem should dispatch deleteAssemblyComponentItem action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const updates = { assemblyItem: <any>{}, assemblyType: AssemblyType.Count };
    subject.deleteAssemblyComponentItem(updates);

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.deleteAssemblyComponentItem({ updates }));
  });

  it('updateAssemblyComponentItem should dispatch updateAssemblyComponentItem action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    const updates = { assemblyItem: <any>{}, assemblyType: AssemblyType.Count };

    subject.updateAssemblyComponentItem(updates);

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.updateAssemblyComponentItem({ updates }));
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

  it('initializeStateForSagaTakeoff should dispatch an initializeStateForSagaTakeoff() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.initializeStateForSagaTakeoff();

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.initializeStateForSagaTakeoff());
  });

  it('retryStateForSagaTakeoff should dispatch an retryStateForSagaTakeoff() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(EstimateTakeoffFacade);

    subject.retryStateForSagaTakeoff();

    expect(storeMock.dispatch).toHaveBeenCalledWith(EstimateTakeoffActions.retryStateForSagaTakeoff());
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
});
