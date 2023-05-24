import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { PriceLaborTotalResponse } from '../models/price-labor-total-response';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { estimatesTakeoffReducer, EstimateTakeoffState, initialState } from './estimate-takeoff.reducer';
import { AssemblyPriceLabor } from '@hcworkspace/hcui/takeoff/assemblies/model';

describe('EstimateTakeoff Reducer', () => {
  it('should set the selectedEstimateLineItem in state when setSelectedLineItem is executed', () => {
    const item = <EstimateLineItem>{
      id: 'test',
    };

    const action = EstimateTakeoffActions.setSelectedLineItem({ item });
    const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

    expect(result).toBeDefined();
    expect(result.selectedEstimateLineItem).toEqual(item);
  });

  it('should set the measureType on the selectedEstimateLineItem in state when setSelectedLineItemMeasureType is executed', () => {
    const action = EstimateTakeoffActions.setSelectedLineItemMeasureType({ measureType: 'length' });
    const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

    expect(result).toBeDefined();
    expect(result.selectedEstimateLineItem.measureType).toEqual(ItemMeasureType.Length);
  });

  it('should return the previous state', () => {
    const action = {} as any;
    const result = estimatesTakeoffReducer(undefined, action);

    expect(result).toBe(initialState);
  });

  describe('clearSelectedLineItem', () => {
    it('should clear the selectedEstimateLineItem', () => {
      const action = EstimateTakeoffActions.clearSelectedLineItem();
      const item = <EstimateLineItem>{
        id: 'test123',
        itemDescription: 'description',
      };
      const newState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: item,
      };

      const result: EstimateTakeoffState = estimatesTakeoffReducer(newState, action);

      expect(result).toBeDefined();
      expect(result.selectedEstimateLineItem).toBeUndefined();
    });

    it('should clear the selected line item available sizes', () => {
      const action = EstimateTakeoffActions.createLineItemSuccess(<any>{});
      const currentState: EstimateTakeoffState = {
        ...initialState,
        availableLineItemSizes: [{ size: 'size', laborHours: 0, unitPrice: 1 }],
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.availableLineItemSizes).toEqual([]);
    });
  });

  describe('line item create success', () => {
    it('should clear the currently selected estimate line item', () => {
      const action = EstimateTakeoffActions.createLineItemSuccess(<any>{});
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: <any>{},
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.selectedEstimateLineItem).toBeUndefined();
    });

    it('should set the isEstimateItemCreated on true', () => {
      const item = <EstimateLineItem>{
        id: 'test123',
        itemDescription: 'description',
      };

      const action = EstimateTakeoffActions.createLineItemSuccess({ item: item });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemCreated).toBe(true);
      expect(result.isEstimateItemError).toBe(false);
    });

    it('should clear the selected line item available sizes', () => {
      const action = EstimateTakeoffActions.createLineItemSuccess(<any>{});
      const currentState: EstimateTakeoffState = {
        ...initialState,
        availableLineItemSizes: [{ size: 'size', laborHours: 0, unitPrice: 1 }],
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.availableLineItemSizes).toEqual([]);
    });
  });

  describe('updateEstimateLineItemQuantity', () => {
    it('should set the isEstimateItemUpdated and isEstimateError to false', () => {
      const action = EstimateTakeoffActions.updateLineItemQuantity({ itemId: '4151', quantity: 23.45 });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemQuantityUpdated).toBe(false);
      expect(result.isEstimateItemError).toBe(false);
    });
  });

  describe('updateEstimateLineItemQuantitySuccess', () => {
    it('should set the isEstimateItemUpdated to true', () => {
      const action = EstimateTakeoffActions.updateLineItemQuantitySuccess();
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemQuantityUpdated).toBe(true);
      expect(result.isEstimateItemError).toBe(false);
    });
  });

  describe('deleteEstimateLineItem', () => {
    it('should set the isEstimateItemDeleted and isEstimateError to false', () => {
      const action = EstimateTakeoffActions.deleteLineItem({ itemId: '4151' });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemDeleted).toBe(false);
      expect(result.isEstimateItemError).toBe(false);
      expect(result.isAuditTrailLoaded).toBe(false);
    });
  });

  describe('deleteEstimateLineItemSuccess', () => {
    it('should set the isEstimateItemDeleted to true', () => {
      const action = EstimateTakeoffActions.deleteLineItemSuccess();
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemDeleted).toBe(true);
      expect(result.isEstimateItemError).toBe(false);
      expect(result.isAuditTrailLoaded).toBe(false);
    });
  });

  describe('line item create failed', () => {
    it('should clear the quantity values for the currently selected item and set the isEstimateItemError on true', () => {
      const action = EstimateTakeoffActions.estimateTakeoffError();
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: <any>{ quantity: 100 },
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.selectedEstimateLineItem.quantity).toBeUndefined();
      expect(updatedState.isEstimateItemError).toBe(true);
    });

    it('should set  setLineItemDescriptionUniqueError and isEstimateItemError to true when setLineItemDescriptionAlreadyExists is invoked with true', () => {
      const action = EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true });
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: <any>{},
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.isLineItemDescriptionUniqueError).toBe(true);
      expect(updatedState.isEstimateItemError).toBe(true);
    });
  });

  it('should set the isEstimateItemCreated and isEstimateItemError on false when createLineItem()', () => {
    const item = <EstimateLineItem>{
      id: 'test123',
      itemDescription: 'description',
    };

    const action = EstimateTakeoffActions.createLineItem({ item: item });
    const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

    expect(result).toBeDefined();
    expect(result.isEstimateItemCreated).toBe(false);
    expect(result.isEstimateItemError).toBe(false);
  });

  describe('takeoffDescriptionChanged', () => {
    it('should set the specified description on the currently selected line item', () => {
      const localInitialState: EstimateTakeoffState = <any>{
        ...initialState,
        selectedEstimateLineItem: {
          isAssembly: false,
        },
      };
      const action = EstimateTakeoffActions.updateSelectedLineItemDescription({ description: 'New description' });

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(localInitialState, action);

      expect(updatedState.selectedEstimateLineItem.itemDescription).toEqual('New description');
    });

    it('should not clear item id if not assembly description change', () => {
      const localInitialState: EstimateTakeoffState = <any>{
        ...initialState,
        selectedEstimateLineItem: {
          isAssembly: false,
          itemId: 'Item Id 1',
        },
      };
      const action = EstimateTakeoffActions.updateSelectedLineItemDescription({ description: 'New description' });

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(localInitialState, action);

      expect(updatedState.selectedEstimateLineItem.itemId).toEqual('Item Id 1');
    });

    it('should set the specified description and update the catalog on the currently selected line item if it is an assembly', () => {
      const action = EstimateTakeoffActions.updateSelectedLineItemDescription({ description: 'New description' });
      const localInitialState: EstimateTakeoffState = <any>{
        ...initialState,
        selectedEstimateLineItem: {
          isAssembly: true,
        },
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(localInitialState, action);

      expect(updatedState.selectedEstimateLineItem.itemDescription).toEqual('New description');
      expect(updatedState.selectedEstimateLineItem.catalog).toEqual(Catalog.Custom);
    });

    it('should clear item id if assembly description change', () => {
      const localInitialState: EstimateTakeoffState = <any>{
        ...initialState,
        selectedEstimateLineItem: {
          isAssembly: true,
          itemId: 'Item Id 1',
        },
      };
      const action = EstimateTakeoffActions.updateSelectedLineItemDescription({ description: 'New description' });

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(localInitialState, action);

      expect(updatedState.selectedEstimateLineItem.itemId).toBeUndefined();
    });
  });

  describe('takeoffQuantityChanged', () => {
    it('should set the specified quantity on the currently selected line item', () => {
      const action = EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 });
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

      expect(updatedState.selectedEstimateLineItem.quantity).toBeDefined();
      expect(updatedState.selectedEstimateLineItem.quantity).toEqual(3);
    });

    it('should clear the price/labor information when the quantity is changed to 0', () => {
      const localInitialState: EstimateTakeoffState = <any>{
        ...initialState,
        selectedEstimateLineItem: {
          quantity: 1,
          unitPrice: 1,
          labor: 1,
          priceTotal: 1,
          laborTotal: 1,
        },
      };

      const action = EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 0 });
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(localInitialState, action);

      expect(updatedState.selectedEstimateLineItem.quantity).toBeDefined();
      expect(updatedState.selectedEstimateLineItem.quantity).toEqual(0);
      expect(updatedState.selectedEstimateLineItem.priceTotal).toEqual(0);
      expect(updatedState.selectedEstimateLineItem.laborTotal).toEqual(0);
    });
  });

  describe('calculateAssemblyPriceLaborSuccess', () => {
    it('should update the price/labor information with the specified values', () => {
      const payload: AssemblyPriceLabor = {
        unitPrice: 1,
        unitLabor: 2,
        totalPrice: 3,
        totalLabor: 4,
      };

      const action = EstimateTakeoffActions.calculateAssemblyPriceLaborSuccess({ calculated: payload });
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

      expect(updatedState.selectedEstimateLineItem.unitPrice).toEqual(1);
      expect(updatedState.selectedEstimateLineItem.labor).toEqual(2);
      expect(updatedState.selectedEstimateLineItem.priceTotal).toEqual(3);
      expect(updatedState.selectedEstimateLineItem.laborTotal).toEqual(4);
    });
  });

  describe('graphicalQuantityChanged', () => {
    it('should update the price/labor information with the specified values', () => {
      const payload: PriceLaborTotalResponse = {
        totalPrice: 10,
        totalLabor: 20,
      };

      const action = EstimateTakeoffActions.graphicalQuantityChanged({ priceLaborQuantity: payload });
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

      expect(updatedState.selectedEstimateLineItem.priceTotal).toEqual(payload.totalPrice);
      expect(updatedState.selectedEstimateLineItem.laborTotal).toEqual(payload.totalLabor);
    });
  });

  describe('setAvailableLineItemSizes', () => {
    it('should set available line item sizes', () => {
      const payload = [{ size: 'size', laborHours: 1, unitPrice: 2 }];

      const action = EstimateTakeoffActions.setAvailableLineItemSizes({ sizes: payload });
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

      expect(updatedState.availableLineItemSizes).toEqual(payload);
    });
  });

  describe('setSelectedLineItemSize', () => {
    it('should update the size string on the selected line item', () => {
      initialState.availableLineItemSizes = [{ size: 'size', unitPrice: 0, laborHours: 0 }];

      const payload = {
        size: 'size',
      };

      const action = EstimateTakeoffActions.setSelectedLineItemSize(payload);
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

      expect(updatedState.selectedEstimateLineItem.sizeString).toEqual(payload.size);
    });

    it('should update the price on the selected line item', () => {
      initialState.availableLineItemSizes = [
        { size: 'size-a', unitPrice: 1, laborHours: 0 },
        { size: 'size-b', unitPrice: 2, laborHours: 0 },
      ];
      const payload = {
        size: 'size-a',
      };

      const action = EstimateTakeoffActions.setSelectedLineItemSize(payload);
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

      expect(updatedState.selectedEstimateLineItem.unitPrice).toEqual(1);
    });

    it('should update the labor hours on the selected line item', () => {
      initialState.availableLineItemSizes = [
        { size: 'size-a', unitPrice: 0, laborHours: 1 },
        { size: 'size-b', unitPrice: 0, laborHours: 2 },
      ];
      const payload = {
        size: 'size-a',
      };

      const action = EstimateTakeoffActions.setSelectedLineItemSize(payload);
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

      expect(updatedState.selectedEstimateLineItem.labor).toEqual(1);
    });
  });

  describe('AuditTrailLoaded', () => {
    it('resetIsAuditTrailLoaded should reset the audit trail loaded flag when called', () => {
      const payload = { isAuditTrailLoaded: true };
      const action = EstimateTakeoffActions.resetIsAuditTrailLoaded();
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result.isAuditTrailLoaded).toBe(false);
    });

    it('auditTrailLoadedSuccess should set the audit trail loaded flag when called', () => {
      const payload = { isAuditTrailLoaded: true };
      const action = EstimateTakeoffActions.auditTrailLoadedSuccess();
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result.isAuditTrailLoaded).toBe(true);
    });
  });

  describe('setIsAutoFittingsToggled', () => {
    it('should set isAutoFittingsToggled when setIsAutoFittingsToggled is invoked', () => {
      const action = EstimateTakeoffActions.setIsAutoFittingsToggled({ isAutoFittingsToggled: true });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isAutoFittingsToggled).toEqual(true);
    });
  });

  describe('createAssembly & createAssemblySuccess', () => {
    it('should set the isEstimateItemCreated and isEstimateItemError on false when createAssembly()', () => {
      const action = EstimateTakeoffActions.createAssembly({ assembly: <EstimateLineItem>{} });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemCreated).toBe(false);
      expect(result.isEstimateItemError).toBe(false);
    });

    it('should clear properties when createAssemblySuccess()', () => {
      const action = EstimateTakeoffActions.createAssemblySuccess({ assembly: <EstimateLineItem>{} });
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: <any>{},
        availableLineItemSizes: [{ size: 'size', laborHours: 0, unitPrice: 1 }],
      };

      const resultState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(resultState).toBeDefined();

      expect(resultState.isEstimateItemCreated).toBe(true);
      expect(resultState.isEstimateItemError).toBe(false);
      expect(resultState.isLineItemDescriptionUniqueError).toBe(false);

      expect(resultState.selectedEstimateLineItem).toBeUndefined();
      expect(resultState.lineItemToCreate).toBeUndefined();
      expect(resultState.availableLineItemSizes).toEqual([]);
    });
  });

  describe('createLineItemsSuccess', () => {
    it('should clear the currently selected estimate line item', () => {
      const action = EstimateTakeoffActions.createLineItemsSuccess({ lineItems: [<any>{}] });
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: <any>{},
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.selectedEstimateLineItem).toBeUndefined();
    });

    it('should set the isEstimateItemCreated on true', () => {
      const action = EstimateTakeoffActions.createLineItemsSuccess({ lineItems: [<any>{}] });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemCreated).toBe(true);
      expect(result.isEstimateItemError).toBe(false);
    });

    it('should clear the selected line item available sizes', () => {
      const action = EstimateTakeoffActions.createLineItemsSuccess({ lineItems: [<any>{}] });
      const currentState: EstimateTakeoffState = {
        ...initialState,
        availableLineItemSizes: [{ size: 'size', laborHours: 0, unitPrice: 1 }],
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.availableLineItemSizes).toEqual([]);
    });
  });

  it('should set the isEstimateItemCreated and isEstimateItemError on false when createLineItems()', () => {
    const action = EstimateTakeoffActions.createLineItems({ lineItems: [] });
    const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

    expect(result).toBeDefined();
    expect(result.isEstimateItemCreated).toBe(false);
    expect(result.isEstimateItemError).toBe(false);
  });

  describe('updateSelectedAssemblyQuantities', () => {
    [
      {
        assemblyType: AssemblyType.Count,
        expectedAssemblyLength: undefined,
        expectedAssemblyCount: 7,
      },
      {
        assemblyType: AssemblyType.Length,
        expectedAssemblyLength: 6,
        expectedAssemblyCount: undefined,
      },
      {
        assemblyType: AssemblyType.LengthAndCount,
        expectedAssemblyLength: 6,
        expectedAssemblyCount: 7,
      },
      {
        assemblyType: undefined,
        expectedAssemblyLength: undefined,
        expectedAssemblyCount: undefined,
      },
      {
        assemblyType: null,
        expectedAssemblyLength: undefined,
        expectedAssemblyCount: undefined,
      },
    ].forEach((testCases) => {
      it('should set the specified length and count quantities on the currently selected line item by assemblyType', () => {
        initialState.selectedEstimateLineItem = <EstimateLineItem>{
          id: '112',
          assemblyType: testCases.assemblyType,
        };
        const action = EstimateTakeoffActions.updateSelectedAssemblyQuantities({ assemblyLength: 6, assemblyCount: 7 });
        const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

        expect(updatedState.selectedEstimateLineItem.assemblyCount).toEqual(testCases.expectedAssemblyCount);
        expect(updatedState.selectedEstimateLineItem.assemblyLength).toEqual(testCases.expectedAssemblyLength);
      });
    });

    [undefined, null].forEach((lineItem) => {
      it('should set the length and count quantities to undefined when selectedEstimateLineItem in state is undefined', () => {
        initialState.selectedEstimateLineItem = lineItem;
        const action = EstimateTakeoffActions.updateSelectedAssemblyQuantities({ assemblyLength: 6, assemblyCount: 7 });
        const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

        expect(updatedState.selectedEstimateLineItem.assemblyCount).toEqual(undefined);
        expect(updatedState.selectedEstimateLineItem.assemblyLength).toEqual(undefined);
      });
    });
  });

  describe('addAssemblyComponentItem', () => {
    it('should add new assembly item to the top of children of the currently selected line item', () => {
      const action = EstimateTakeoffActions.addAssemblyComponentItem({
        updates: {
          assemblyItem: <EstimateLineItem>{ id: '12345', quantity: 1 },
          assemblyType: null,
        },
      });

      const selectedLineItem = <EstimateLineItem>{
        quantity: 1,
        children: [
          { id: '123', quantity: 1 },
          { id: '1234', quantity: 3 },
        ],
      };

      initialState.selectedEstimateLineItem = selectedLineItem;

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

      expect(updatedState.selectedEstimateLineItem.children[0]).toEqual(<EstimateLineItem>{ id: '12345', quantity: 1 });
    });

    it('should set catalog as Custom', () => {
      const action = EstimateTakeoffActions.addAssemblyComponentItem({
        updates: {
          assemblyItem: <EstimateLineItem>{ id: '12345', quantity: 1 },
          assemblyType: null,
        },
      });

      const selectedLineItem = <EstimateLineItem>{
        quantity: 1,
        children: [
          { id: '123', quantity: 1 },
          { id: '1234', quantity: 3 },
        ],
      };

      initialState.selectedEstimateLineItem = selectedLineItem;

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

      expect(updatedState.selectedEstimateLineItem.catalog).toEqual(Catalog.Custom);
    });

    it('should clear itemId', () => {
      const action = EstimateTakeoffActions.addAssemblyComponentItem({
        updates: {
          assemblyItem: <EstimateLineItem>{ id: '12345', quantity: 1 },
          assemblyType: null,
        },
      });

      const selectedLineItem = <EstimateLineItem>{
        quantity: 1,
        children: [
          { id: '123', quantity: 1 },
          { id: '1234', quantity: 3 },
        ],
      };

      initialState.selectedEstimateLineItem = selectedLineItem;

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

      expect(updatedState.selectedEstimateLineItem.itemId).toBeUndefined();
    });

    [
      {
        currentAssemblyType: AssemblyType.Count,
        newAssemblyType: AssemblyType.Length,
        expectedAssemblyType: AssemblyType.Length,
      },
      {
        currentAssemblyType: AssemblyType.Length,
        newAssemblyType: null,
        expectedAssemblyType: AssemblyType.Length,
      },
      {
        currentAssemblyType: AssemblyType.LengthAndCount,
        newAssemblyType: undefined,
        expectedAssemblyType: AssemblyType.LengthAndCount,
      },
    ].forEach((testCases) => {
      it('should set AssemblyType', () => {
        const action = EstimateTakeoffActions.addAssemblyComponentItem({
          updates: {
            assemblyItem: <EstimateLineItem>{ id: '12345', quantity: 1 },
            assemblyType: testCases.newAssemblyType,
          },
        });

        const selectedLineItem = <EstimateLineItem>{
          assemblyType: testCases.currentAssemblyType,
          children: [
            { id: '123', quantity: 1 },
            { id: '1234', quantity: 3 },
          ],
        };

        initialState.selectedEstimateLineItem = selectedLineItem;

        const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

        expect(updatedState.selectedEstimateLineItem.assemblyType).toEqual(testCases.expectedAssemblyType);
      });
    });

    [
      {
        newAssemblyType: AssemblyType.Count,
        currentMeasureType: ItemMeasureType.Length,
        expectedMeasureType: ItemMeasureType.Count,
      },
      {
        newAssemblyType: AssemblyType.Length,
        currentMeasureType: ItemMeasureType.Count,
        expectedMeasureType: ItemMeasureType.Length,
      },
      {
        newAssemblyType: AssemblyType.LengthAndCount,
        currentMeasureType: ItemMeasureType.Count,
        expectedMeasureType: ItemMeasureType.Length,
      },
      {
        newAssemblyType: null,
        currentMeasureType: ItemMeasureType.Count,
        expectedMeasureType: ItemMeasureType.Count,
      },
      {
        newAssemblyType: undefined,
        currentMeasureType: ItemMeasureType.Length,
        expectedMeasureType: ItemMeasureType.Length,
      },
    ].forEach((testCases) => {
      it('should set measureType', () => {
        const action = EstimateTakeoffActions.addAssemblyComponentItem({
          updates: {
            assemblyItem: <EstimateLineItem>{ id: '12345', quantity: 1 },
            assemblyType: testCases.newAssemblyType,
          },
        });

        const selectedLineItem = <EstimateLineItem>{
          measureType: testCases.currentMeasureType,
          children: [
            { id: '123', quantity: 1 },
            { id: '1234', quantity: 3 },
          ],
        };

        initialState.selectedEstimateLineItem = selectedLineItem;

        const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

        expect(updatedState.selectedEstimateLineItem.measureType).toEqual(testCases.expectedMeasureType);
      });
    });
  });

  describe('deleteAssemblyComponentItem', () => {
    it('should remove the deleted assembly item from children of the currently selected line item', () => {
      const action = EstimateTakeoffActions.deleteAssemblyComponentItem({
        updates: {
          assemblyItem: <EstimateLineItem>{ id: '123', quantity: 1 },
          assemblyType: null,
        },
      });

      const selectedLineItem = <EstimateLineItem>{
        quantity: 1,
        children: [
          { id: '123', quantity: 1 },
          { id: '1234', quantity: 3 },
        ],
      };
      const expectedLineItem = <EstimateLineItem>{
        quantity: 1,
        catalog: Catalog.Custom,
        children: [{ id: '1234', quantity: 3 }],
      };

      initialState.selectedEstimateLineItem = selectedLineItem;

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

      expect(updatedState.selectedEstimateLineItem.children).toBeDefined();
      expect(updatedState.selectedEstimateLineItem.catalog).toEqual(Catalog.Custom);
      expect(updatedState.selectedEstimateLineItem).toEqual(jasmine.objectContaining(expectedLineItem));
    });

    it('should clear item id while removing assembly children item', () => {
      const action = EstimateTakeoffActions.deleteAssemblyComponentItem({
        updates: {
          assemblyItem: <EstimateLineItem>{ id: '123', quantity: 1 },
          assemblyType: null,
        },
      });

      const selectedLineItem = <EstimateLineItem>{
        quantity: 1,
        children: [
          { id: '123', quantity: 1 },
          { id: '1234', quantity: 3 },
        ],
      };

      initialState.selectedEstimateLineItem = selectedLineItem;

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

      expect(updatedState.selectedEstimateLineItem.itemId).toBeUndefined();
    });

    [
      {
        currentAssemblyType: AssemblyType.Count,
        newAssemblyType: AssemblyType.Length,
        expectedAssemblyType: AssemblyType.Length,
      },
      {
        currentAssemblyType: AssemblyType.Length,
        newAssemblyType: null,
        expectedAssemblyType: AssemblyType.Length,
      },
      {
        currentAssemblyType: AssemblyType.LengthAndCount,
        newAssemblyType: undefined,
        expectedAssemblyType: AssemblyType.LengthAndCount,
      },
    ].forEach((testCases) => {
      it('should set AssemblyType', () => {
        const action = EstimateTakeoffActions.deleteAssemblyComponentItem({
          updates: {
            assemblyItem: <EstimateLineItem>{ id: '1234', quantity: 3 },
            assemblyType: testCases.newAssemblyType,
          },
        });

        const selectedLineItem = <EstimateLineItem>{
          assemblyType: testCases.currentAssemblyType,
          children: [
            { id: '123', quantity: 1 },
            { id: '1234', quantity: 3 },
          ],
        };

        initialState.selectedEstimateLineItem = selectedLineItem;

        const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

        expect(updatedState.selectedEstimateLineItem.assemblyType).toEqual(testCases.expectedAssemblyType);
      });
    });

    [
      {
        newAssemblyType: AssemblyType.Count,
        currentMeasureType: ItemMeasureType.Length,
        expectedMeasureType: ItemMeasureType.Count,
      },
      {
        newAssemblyType: AssemblyType.Length,
        currentMeasureType: ItemMeasureType.Count,
        expectedMeasureType: ItemMeasureType.Length,
      },
      {
        newAssemblyType: AssemblyType.LengthAndCount,
        currentMeasureType: ItemMeasureType.Count,
        expectedMeasureType: ItemMeasureType.Length,
      },
      {
        newAssemblyType: null,
        currentMeasureType: ItemMeasureType.Count,
        expectedMeasureType: ItemMeasureType.Count,
      },
      {
        newAssemblyType: undefined,
        currentMeasureType: ItemMeasureType.Length,
        expectedMeasureType: ItemMeasureType.Length,
      },
    ].forEach((testCases) => {
      it('should set measureType', () => {
        const action = EstimateTakeoffActions.deleteAssemblyComponentItem({
          updates: {
            assemblyItem: <EstimateLineItem>{ id: '123', quantity: 1 },
            assemblyType: testCases.newAssemblyType,
          },
        });

        const selectedLineItem = <EstimateLineItem>{
          measureType: testCases.currentMeasureType,
          children: [
            { id: '123', quantity: 1 },
            { id: '1234', quantity: 3 },
          ],
        };

        initialState.selectedEstimateLineItem = selectedLineItem;

        const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

        expect(updatedState.selectedEstimateLineItem.measureType).toEqual(testCases.expectedMeasureType);
      });
    });
  });

  describe('updateAssemblyComponentItem', () => {
    it('should update children with assembly item change on the currently selected line item', () => {
      const action = EstimateTakeoffActions.updateAssemblyComponentItem({
        updates: {
          assemblyItem: <EstimateLineItem>{ id: '123', quantity: 1, measureType: ItemMeasureType.Count },
          assemblyType: null,
        },
      });

      const selectedLineItem = <EstimateLineItem>{
        quantity: 1,
        children: [
          { id: '123', quantity: 1, measureType: ItemMeasureType.Length },
          { id: '1234', quantity: 3, measureType: ItemMeasureType.Count },
        ],
      };
      const expectedLineItem = <EstimateLineItem>{
        quantity: 1,
        catalog: Catalog.Custom,
        children: [
          { id: '123', quantity: 1, measureType: ItemMeasureType.Count },
          { id: '1234', quantity: 3, measureType: ItemMeasureType.Count },
        ],
      };

      initialState.selectedEstimateLineItem = selectedLineItem;

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

      expect(updatedState.selectedEstimateLineItem.children).toBeDefined();
      expect(updatedState.selectedEstimateLineItem).toEqual(jasmine.objectContaining(expectedLineItem));
    });

    it('should clear item id while updating quantity on assembly children', () => {
      const action = EstimateTakeoffActions.updateAssemblyComponentItem({
        updates: {
          assemblyItem: <EstimateLineItem>{ id: '123', quantity: 1, measureType: ItemMeasureType.Count },
          assemblyType: null,
        },
      });

      const selectedLineItem = <EstimateLineItem>{
        quantity: 1,
        children: [
          { id: '123', quantity: 1, measureType: ItemMeasureType.Length },
          { id: '1234', quantity: 3, measureType: ItemMeasureType.Count },
        ],
      };

      initialState.selectedEstimateLineItem = selectedLineItem;

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

      expect(updatedState.selectedEstimateLineItem.itemId).toBeUndefined();
    });

    [
      {
        currentAssemblyType: AssemblyType.Count,
        newAssemblyType: AssemblyType.Length,
        expectedAssemblyType: AssemblyType.Length,
      },
      {
        currentAssemblyType: AssemblyType.Length,
        newAssemblyType: null,
        expectedAssemblyType: AssemblyType.Length,
      },
      {
        currentAssemblyType: AssemblyType.LengthAndCount,
        newAssemblyType: undefined,
        expectedAssemblyType: AssemblyType.LengthAndCount,
      },
    ].forEach((testCases) => {
      it('should set AssemblyType', () => {
        const action = EstimateTakeoffActions.updateAssemblyComponentItem({
          updates: {
            assemblyItem: <EstimateLineItem>{ id: '1234', quantity: 1 },
            assemblyType: testCases.newAssemblyType,
          },
        });

        const selectedLineItem = <EstimateLineItem>{
          assemblyType: testCases.currentAssemblyType,
          children: [
            { id: '123', quantity: 1 },
            { id: '1234', quantity: 3 },
          ],
        };

        initialState.selectedEstimateLineItem = selectedLineItem;

        const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

        expect(updatedState.selectedEstimateLineItem.assemblyType).toEqual(testCases.expectedAssemblyType);
      });
    });

    [
      {
        newAssemblyType: AssemblyType.Count,
        currentMeasureType: ItemMeasureType.Length,
        expectedMeasureType: ItemMeasureType.Count,
      },
      {
        newAssemblyType: AssemblyType.Length,
        currentMeasureType: ItemMeasureType.Count,
        expectedMeasureType: ItemMeasureType.Length,
      },
      {
        newAssemblyType: AssemblyType.LengthAndCount,
        currentMeasureType: ItemMeasureType.Count,
        expectedMeasureType: ItemMeasureType.Length,
      },
      {
        newAssemblyType: null,
        currentMeasureType: ItemMeasureType.Count,
        expectedMeasureType: ItemMeasureType.Count,
      },
      {
        newAssemblyType: undefined,
        currentMeasureType: ItemMeasureType.Length,
        expectedMeasureType: ItemMeasureType.Length,
      },
    ].forEach((testCases) => {
      it('should set measureType', () => {
        const action = EstimateTakeoffActions.updateAssemblyComponentItem({
          updates: {
            assemblyItem: <EstimateLineItem>{ id: '123', quantity: 5 },
            assemblyType: testCases.newAssemblyType,
          },
        });

        const selectedLineItem = <EstimateLineItem>{
          measureType: testCases.currentMeasureType,
          children: [
            { id: '123', quantity: 1 },
            { id: '1234', quantity: 3 },
          ],
        };

        initialState.selectedEstimateLineItem = selectedLineItem;

        const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

        expect(updatedState.selectedEstimateLineItem.measureType).toEqual(testCases.expectedMeasureType);
      });
    });
  });

  describe('duplicateAssembly & duplicateAssemblySuccess', () => {
    it('should set the isEstimateItemDuplicated and isEstimateItemError on false when duplicateAssembly()', () => {
      const action = EstimateTakeoffActions.duplicateAssembly({ assembly: <EstimateLineItem>{} });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemDuplicated).toBe(false);
      expect(result.isEstimateItemError).toBe(false);
    });

    it('should clear properties when duplicateAssemblySuccess()', () => {
      const action = EstimateTakeoffActions.duplicateAssemblySuccess({ assembly: <EstimateLineItem>{} });
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: <any>{},
      };

      const resultState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(resultState).toBeDefined();

      expect(resultState.isEstimateItemDuplicated).toBe(true);
      expect(resultState.isEstimateItemError).toBe(false);
      expect(resultState.selectedEstimateLineItem).toBeUndefined();
    });
  });

  describe('duplicateEstimateLineItem & duplicateEstimateLineItemSuccess', () => {
    it('should set the isEstimateItemDuplicated and isEstimateItemError on false when duplicateEstimateLineItem()', () => {
      const action = EstimateTakeoffActions.duplicateEstimateLineItem({ lineItem: <EstimateLineItem>{} });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemDuplicated).toBe(false);
      expect(result.isEstimateItemError).toBe(false);
    });

    it('should clear properties when duplicateEstimateLineItemSuccess()', () => {
      const action = EstimateTakeoffActions.duplicateEstimateLineItemSuccess({ lineItem: <EstimateLineItem>{} });
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: <any>{},
      };

      const resultState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(resultState).toBeDefined();

      expect(resultState.isEstimateItemDuplicated).toBe(true);
      expect(resultState.isEstimateItemError).toBe(false);
      expect(resultState.selectedEstimateLineItem).toBeUndefined();
    });
  });

  describe('updateLineItemQuantities', () => {
    it('should set the isEstimateItemUpdated and isEstimateError to false', () => {
      const action = EstimateTakeoffActions.updateLineItemQuantities({ itemId: '4151', count: 2, length: 3.25 });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isLineItemQuantitiesUpdated).toBe(false);
      expect(result.isEstimateItemError).toBe(false);
    });
  });

  describe('updateLineItemQuantitiesSuccess', () => {
    it('should set the isEstimateItemUpdated to true', () => {
      const action = EstimateTakeoffActions.updateLineItemQuantitiesSuccess();
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isLineItemQuantitiesUpdated).toBe(true);
      expect(result.isEstimateItemError).toBe(false);
    });
  });

  describe('saveLineItemsBySagaSuccess', () => {
    it('should clear the currently selected estimate line item and the line item to create', () => {
      const action = EstimateTakeoffActions.saveLineItemsBySagaSuccess(<any>{});
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: <any>{},
        lineItemToCreate: <any>{},
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.selectedEstimateLineItem).toBeUndefined();
      expect(updatedState.lineItemToCreate).toBeUndefined();
    });

    it('should set the isEstimateItemCreated on true and isLineItemDescriptionUniqueError on false', () => {
      const item = <EstimateLineItem>{
        id: 'test123',
        itemDescription: 'description',
      };

      const currentState: EstimateTakeoffState = {
        ...initialState,
        isEstimateItemCreated: false,
        isLineItemDescriptionUniqueError: true,
      };

      const action = EstimateTakeoffActions.saveLineItemsBySagaSuccess({ lineItems: [item] });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemCreated).toBe(true);
      expect(result.isLineItemDescriptionUniqueError).toBe(false);
    });

    it('should clear the selected line item available sizes', () => {
      const action = EstimateTakeoffActions.saveLineItemsBySagaSuccess(<any>{});
      const currentState: EstimateTakeoffState = {
        ...initialState,
        availableLineItemSizes: [{ size: 'size', laborHours: 0, unitPrice: 1 }],
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.availableLineItemSizes).toEqual([]);
    });
  });

  describe('initializeStateForSagaTakeoff', () => {
    it('should set the isEstimateItemCreated and isEstimateItemError on false when initializeStateForSagaTakeoff()', () => {
      const action = EstimateTakeoffActions.initializeStateForSagaTakeoff();
      const currentState: EstimateTakeoffState = {
        ...initialState,
        isEstimateItemCreated: true,
        isEstimateItemError: true,
      };

      const result: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemCreated).toBe(false);
      expect(result.isEstimateItemError).toBe(false);
    });
  });

  describe('retryStateForSagaTakeoff', () => {
    it('should set the isEstimateItemCreated and isEstimateItemError on false when retryStateForSagaTakeoff()', () => {
      const action = EstimateTakeoffActions.retryStateForSagaTakeoff();
      const currentState: EstimateTakeoffState = {
        ...initialState,
        isEstimateItemCreated: true,
        isEstimateItemError: true,
      };

      const result: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemCreated).toBe(false);
      expect(result.isEstimateItemError).toBe(false);
    });
  });

  describe('saveTakeoffBySagaError', () => {
    it('should set the isEstimateItemCreated on false and isEstimateItemError on true when saveTakeoffBySagaError()', () => {
      const action = EstimateTakeoffActions.saveTakeoffBySagaError();
      const currentState: EstimateTakeoffState = {
        ...initialState,
        isEstimateItemCreated: true,
        isEstimateItemError: false,
      };

      const result: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemCreated).toBe(false);
      expect(result.isEstimateItemError).toBe(true);
    });

    it('should clear the line item to create', () => {
      const action = EstimateTakeoffActions.saveTakeoffBySagaError();
      const currentState: EstimateTakeoffState = {
        ...initialState,
        lineItemToCreate: <any>{},
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.lineItemToCreate).toBeUndefined();
    });
  });

  describe('isEstimateItemReplaced & replaceEstimateLineItemSuccess', () => {
    it('should set the replaceEstimateLineItem and isEstimateItemError on false when replaceEstimateLineItem()', () => {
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

      const action = EstimateTakeoffActions.replaceEstimateLineItem({
        estimateId,
        itemToReplace,
        selectedLineItem,
        isReplaceAllEnabled,
      });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemReplaced).toBe(false);
      expect(result.isEstimateItemError).toBe(false);
    });

    it('should clear properties when replaceEstimateLineItemSuccess()', () => {
      const action = EstimateTakeoffActions.replaceEstimateLineItemSuccess();
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: <any>{},
      };

      const resultState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(resultState).toBeDefined();

      expect(resultState.isEstimateItemReplaced).toBe(true);
      expect(resultState.isEstimateItemError).toBe(false);
      expect(resultState.selectedEstimateLineItem).toBeUndefined();
    });
  });
});
