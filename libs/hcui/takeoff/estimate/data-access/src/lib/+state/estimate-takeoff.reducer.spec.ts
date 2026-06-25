import { WbsUpdate, WbsUpdateAction } from '@hcworkspace/hcui/wbs/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { EstimateTakeoffState, estimatesTakeoffReducer, initialState } from './estimate-takeoff.reducer';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AssemblyType, AssemblyCategory, ItemMeasureType, Catalog } from '@hcworkspace/data-models/estimate-models';
import { Origin } from '@hcworkspace/takeoff/estimate/model';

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
      const action = EstimateTakeoffActions.clearSelectedLineItem();
      const currentState: EstimateTakeoffState = {
        ...initialState,
        availableLineItemSizes: [{ size: 'size', laborHours: 0, unitPrice: 1 }],
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.availableLineItemSizes).toEqual([]);
    });

    it('should clear the selected line item available sizes', () => {
      const action = EstimateTakeoffActions.clearSelectedLineItem();
      const currentState: EstimateTakeoffState = {
        ...initialState,
        isEstimateItemReplaced: true,
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.isEstimateItemReplaced).toEqual(false);
    });

    it('should set isAssemblyReplaced to false ', () => {
      const action = EstimateTakeoffActions.clearSelectedLineItem();
      const currentState: EstimateTakeoffState = {
        ...initialState,
        isAssemblyReplaced: true,
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.isAssemblyReplaced).toEqual(false);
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

  describe('assemblyLineItemDetailsLoaded', () => {
    it('should add the assembly details if doesnt already exist in the auditTrailExpandedDetails array', () => {
      const action = EstimateTakeoffActions.expandedRowItemDetailsLoaded({
        items: <any>[{ drawingId: 'DRAW_123' }],
        rowId: '123456',
        selectedWbsCategoryName: 'test_category',
      });
      const currentState: EstimateTakeoffState = {
        ...initialState,
        auditTrailExpandedRowDetails: [],
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.auditTrailExpandedRowDetails).toEqual([
        {
          parentLineItemId: '123456',
          rowUpdated: false,
          lineItems: [{ drawingId: 'DRAW_123' }],
          selectedWbsCategoryName: 'test_category',
        },
      ]);
    });

    it('should update the assembly details if already exist in the expandedAssemblyLineItems array', () => {
      const action = EstimateTakeoffActions.expandedRowItemDetailsLoaded({
        items: <any>[{ drawingId: 'DRAW_567' }],
        rowId: '123456',
        selectedWbsCategoryName: 'test_category',
      });
      const currentState: EstimateTakeoffState = {
        ...initialState,
        auditTrailExpandedRowDetails: [
          <any>{
            parentLineItemId: '123456',
            rowUpdated: true,
            lineItems: [<any>{ drawingId: 'DRAW_123' }],
          },
          <any>{
            parentLineItemId: '7891011',
            rowUpdated: true,
            lineItems: [<any>{ drawingId: 'DRAW_101112' }],
            selectedWbsCategoryName: '',
          },
        ],
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.auditTrailExpandedRowDetails).toEqual([
        <any>{
          parentLineItemId: '123456',
          rowUpdated: false,
          lineItems: [<any>{ drawingId: 'DRAW_567' }],
          selectedWbsCategoryName: 'test_category',
        },
        <any>{
          parentLineItemId: '7891011',
          rowUpdated: true,
          lineItems: [<any>{ drawingId: 'DRAW_101112' }],
          selectedWbsCategoryName: '',
        },
      ]);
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

  describe('createAssembly & createAssemblySuccess', () => {
    it('should set the isEstimateItemCreated and isEstimateItemError on false when createAssembly()', () => {
      const action = EstimateTakeoffActions.createAssembly({
        request: {
          estimateId: 'estimate-1',
          header: {
            assemblyCount: 1,
            assemblyLength: 1,
            catalog: Catalog.Custom,
            description: 'Assembly 1',
            id: 'assembly-1',
            itemId: 'item-1',
            assemblyType: AssemblyType.Count,
            assemblyCategory: AssemblyCategory.Assembly,
          },
          components: [
            {
              id: 'component-1',
              catalog: Catalog.Custom,
              catalogNumber: 'CAT-001',
              itemFrequency: 2,
              itemQuantity: 5,
              calculationBaseType: 'Length',
              itemDescription: 'Component 1',
              itemId: 'item-comp-1',
              itemType: 'Material',
              labor: 10,
              laborQuantity: 20,
              laborValues: { rate: 50 },
              manufacturer: 'Vendor A',
              measureType: ItemMeasureType.Length,
              priceQuantity: 1,
              sizeString: '10mm',
              unitPrice: 25,
              netPrice: 125,
              origin: Origin.Manual,
            },
          ],
        },
      });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemCreated).toBe(false);
      expect(result.isEstimateItemError).toBe(false);
    });

    it('should clear properties when createAssemblySuccess()', () => {
      const action = EstimateTakeoffActions.createAssemblySuccess({
        assemblyView: {
          header: {
            id: 'assembly-1',
            estimateId: 'estimate-1',
            itemId: 'item-1',
            catalog: Catalog.Custom,
            itemDescription: 'Assembly 1',
            assemblyType: AssemblyType.Count,
            assemblyCategory: AssemblyCategory.Assembly,
            measureType: ItemMeasureType.Count,
            count: 1,
            length: 1,
          },
          components: [
            {
              id: 'component-1',
              catalog: Catalog.Custom,
              catalogNumber: 'CAT-001',
              itemFrequency: 2,
              itemQuantity: 5,
              calculationBase: 'Length',
              itemDescription: 'Component 1',
              itemId: 'item-comp-1',
              itemType: 'Material',
              labor: 10,
              laborQuantity: 20,
              laborValues: { rate: 50 },
              manufacturer: 'Vendor A',
              measureType: ItemMeasureType.Length,
              priceQuantity: 1,
              quantity: 5,
              sizeString: '10mm',
              unitPrice: 25,
              netPrice: 125,
              discountMultiplier: 0.9,
            },
          ],
        },
      });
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
      expect(resultState.availableLineItemSizes).toEqual([]);
    });
  });

  describe('editTakeoffSuccess', () => {
    it('should clear the currently selected estimate line item', () => {
      const item = <EstimateLineItem>{
        id: '123456',
        itemDescription: 'description',
      };
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: item,
      };

      const action = CoreTakeoffAction.takeoffEditSuccess({ id: item.id });
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.selectedEstimateLineItem).toBeUndefined();
    });

    it('should mark the assembly as updated in the the expanded row details when it exists', () => {
      const item = <EstimateLineItem>{
        id: '123456',
        itemDescription: 'description',
      };
      const currentState: EstimateTakeoffState = {
        ...initialState,
        auditTrailExpandedRowDetails: [
          <any>{
            parentLineItemId: '123456',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_123' }],
          },
          <any>{
            parentLineItemId: '7891011',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_101112' }],
          },
        ],
      };
      const action = CoreTakeoffAction.takeoffEditSuccess({ id: item.id });
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.auditTrailExpandedRowDetails).toEqual([
        <any>{
          parentLineItemId: '123456',
          rowUpdated: true,
          lineItems: [<any>{ drawingId: 'DRAW_123' }],
        },
        <any>{
          parentLineItemId: '7891011',
          rowUpdated: false,
          lineItems: [<any>{ drawingId: 'DRAW_101112' }],
        },
      ]);
    });

    it('should NOT mark the assembly as updated in the the expanded row details when it does not exist', () => {
      const item = <EstimateLineItem>{
        id: '13141516',
        itemDescription: 'description',
      };
      const currentState: EstimateTakeoffState = {
        ...initialState,
        auditTrailExpandedRowDetails: [
          <any>{
            parentLineItemId: '123456',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_123' }],
          },
          <any>{
            parentLineItemId: '7891011',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_101112' }],
          },
        ],
      };
      const action = CoreTakeoffAction.takeoffEditSuccess({ id: item.id });
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.auditTrailExpandedRowDetails).toEqual([
        <any>{
          parentLineItemId: '123456',
          rowUpdated: false,
          lineItems: [<any>{ drawingId: 'DRAW_123' }],
        },
        <any>{
          parentLineItemId: '7891011',
          rowUpdated: false,
          lineItems: [<any>{ drawingId: 'DRAW_101112' }],
        },
      ]);
    });
  });

  describe('auditTrailRowUpdated', () => {
    it('should set the rowUpdated flag to true if the expanded row details exists in the auditTrailExpandedRowDetails array ', () => {
      const item = <EstimateLineItem>{
        id: '123456',
        itemDescription: 'description',
      };
      const currentState: EstimateTakeoffState = {
        ...initialState,
        auditTrailExpandedRowDetails: [
          <any>{
            parentLineItemId: '123456',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_123' }],
          },
          <any>{
            parentLineItemId: '7891011',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_101112' }],
          },
        ],
      };
      const action = EstimateTakeoffActions.auditTrailRowUpdated({ lineItemId: '123456' });
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.auditTrailExpandedRowDetails).toEqual([
        <any>{
          parentLineItemId: '123456',
          rowUpdated: true,
          lineItems: [<any>{ drawingId: 'DRAW_123' }],
        },
        <any>{
          parentLineItemId: '7891011',
          rowUpdated: false,
          lineItems: [<any>{ drawingId: 'DRAW_101112' }],
        },
      ]);
    });

    it('should not set the rowUpdated flag to true if the expanded row details does not exist in the auditTrailExpandedRowDetails array ', () => {
      const currentState: EstimateTakeoffState = {
        ...initialState,
        auditTrailExpandedRowDetails: [
          <any>{
            parentLineItemId: '123456',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_123' }],
          },
          <any>{
            parentLineItemId: '7891011',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_101112' }],
          },
        ],
      };

      const action = EstimateTakeoffActions.auditTrailRowUpdated({ lineItemId: '10111213' });
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.auditTrailExpandedRowDetails).toEqual([
        <any>{
          parentLineItemId: '123456',
          rowUpdated: false,
          lineItems: [<any>{ drawingId: 'DRAW_123' }],
        },
        <any>{
          parentLineItemId: '7891011',
          rowUpdated: false,
          lineItems: [<any>{ drawingId: 'DRAW_101112' }],
        },
      ]);
    });
  });

  describe('duplicateEstimateLineItems Success', () => {
    it('should set the isEstimateItemDuplicated and isEstimateItemError on false when duplicateEstimateLineItem()', () => {
      const action = EstimateTakeoffActions.duplicateEstimateLineItems({ estimateId: '123', lineItems: [] });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isDuplicatedSuccessfully).toBe(false);
      expect(result.isEstimateItemError).toBe(false);
    });

    it('should clear properties when duplicateEstimateLineItemsSuccess()', () => {
      const action = EstimateTakeoffActions.duplicateEstimateLineItemsSuccess();
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: <EstimateLineItem>{},
      };

      const resultState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(resultState).toBeDefined();

      expect(resultState.isDuplicatedSuccessfully).toBe(true);
      expect(resultState.isEstimateItemError).toBe(false);
      expect(resultState.selectedEstimateLineItem).toBeUndefined();
    });

    it('should reset the isDuplicatedSuccessfully flag when resetIsDuplicatedSuccessfully is called', () => {
      const action = EstimateTakeoffActions.resetIsDuplicatedSuccessfully();
      const currentState: EstimateTakeoffState = {
        ...initialState,
        isDuplicatedSuccessfully: true,
      };

      const resultState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(resultState.isDuplicatedSuccessfully).toBe(false);
    });
  });

  describe('updateLineItemsQuantities', () => {
    it('updateLineItemsQuantities should reset the isEstimateItemError flag when called', () => {
      const currentState: EstimateTakeoffState = {
        ...initialState,
        isEstimateItemError: true,
      };
      const action = EstimateTakeoffActions.updateLineItemsQuantities({
        quantityUpdates: [{ itemId: '123', count: 5, length: 2 }],
      });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(result.isEstimateItemError).toBe(false);
    });
  });

  describe('updateLineItemsQuantitiesSuccess', () => {
    it('should set the rowUpdated flag to true if the expanded row details exists in the auditTrailExpandedRowDetails array ', () => {
      const item = <EstimateLineItem>{
        id: '123456',
        itemDescription: 'description',
      };
      const currentState: EstimateTakeoffState = {
        ...initialState,
        auditTrailExpandedRowDetails: [
          <any>{
            parentLineItemId: '123456',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_123' }],
          },
          <any>{
            parentLineItemId: '7891011',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_101112' }],
          },
        ],
      };
      const action = EstimateTakeoffActions.updateLineItemsQuantitiesSuccess({ lineItemId: ['123456'] });
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.auditTrailExpandedRowDetails).toEqual([
        <any>{
          parentLineItemId: '123456',
          rowUpdated: true,
          lineItems: [<any>{ drawingId: 'DRAW_123' }],
        },
        <any>{
          parentLineItemId: '7891011',
          rowUpdated: false,
          lineItems: [<any>{ drawingId: 'DRAW_101112' }],
        },
      ]);
    });

    it('should not set the rowUpdated flag to true if the expanded row details does not exist in the auditTrailExpandedRowDetails array ', () => {
      const currentState: EstimateTakeoffState = {
        ...initialState,
        auditTrailExpandedRowDetails: [
          <any>{
            parentLineItemId: '123456',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_123' }],
          },
          <any>{
            parentLineItemId: '7891011',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_101112' }],
          },
        ],
      };

      const action = EstimateTakeoffActions.updateLineItemsQuantitiesSuccess({ lineItemId: ['10111213'] });
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.auditTrailExpandedRowDetails).toEqual([
        <any>{
          parentLineItemId: '123456',
          rowUpdated: false,
          lineItems: [<any>{ drawingId: 'DRAW_123' }],
        },
        <any>{
          parentLineItemId: '7891011',
          rowUpdated: false,
          lineItems: [<any>{ drawingId: 'DRAW_101112' }],
        },
      ]);
    });

    it('should set the rowUpdated flag to true if the expanded row is part of a typical and the line item exists in the line items in the expanded row ', () => {
      const currentState: EstimateTakeoffState = {
        ...initialState,
        auditTrailExpandedRowDetails: [
          <any>{
            parentLineItemId: 'typical',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_123', id: '123456' }],
          },
          <any>{
            parentLineItemId: '7891011',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_101112' }],
          },
        ],
      };
      const action = EstimateTakeoffActions.updateLineItemsQuantitiesSuccess({ lineItemId: ['123456'] });
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.auditTrailExpandedRowDetails).toEqual([
        <any>{
          parentLineItemId: 'typical',
          rowUpdated: true,
          lineItems: [<any>{ drawingId: 'DRAW_123', id: '123456' }],
        },
        <any>{
          parentLineItemId: '7891011',
          rowUpdated: false,
          lineItems: [<any>{ drawingId: 'DRAW_101112' }],
        },
      ]);
    });
  });

  describe('saveLineItemsSuccess', () => {
    it('should clear the currently selected estimate line item and the line item to create', () => {
      const action = EstimateTakeoffActions.saveLineItemsSuccess(<any>{});
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: <any>{},
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.selectedEstimateLineItem).toBeUndefined();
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

      const action = EstimateTakeoffActions.saveLineItemsSuccess({ lineItems: [item] });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(result).toBeDefined();
      expect(result.isEstimateItemCreated).toBe(true);
      expect(result.isLineItemDescriptionUniqueError).toBe(false);
    });

    it('should clear the selected line item available sizes', () => {
      const action = EstimateTakeoffActions.saveLineItemsSuccess(<any>{});
      const currentState: EstimateTakeoffState = {
        ...initialState,
        availableLineItemSizes: [{ size: 'size', laborHours: 0, unitPrice: 1 }],
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.availableLineItemSizes).toEqual([]);
    });
  });

  describe('saveTakeoffError', () => {
    it('should set the isEstimateItemCreated on false and isEstimateItemError on true when saveTakeoffError()', () => {
      const action = EstimateTakeoffActions.saveTakeoffError();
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
  });

  describe('clearAuditTrailExpandedRowDetails', () => {
    it('should clear the expanded rows details array', () => {
      const currentState: EstimateTakeoffState = {
        ...initialState,
        auditTrailExpandedRowDetails: [
          <any>{
            parentLineItemId: '123456',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_123' }],
          },
          <any>{
            parentLineItemId: '7891011',
            rowUpdated: false,
            lineItems: [<any>{ drawingId: 'DRAW_101112' }],
          },
        ],
      };
      const action = EstimateTakeoffActions.clearAuditTrailExpandedRowDetails();
      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.auditTrailExpandedRowDetails).toEqual([]);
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

  describe('updateEstimateLineItemsWbs', () => {
    it('should set the isUpdatedWbsSuccessfully and isEstimateItemError to false', () => {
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

      const action = EstimateTakeoffActions.updateEstimateLineItemsWbs({ wbsUpdateRequest });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

      expect(result).toBeDefined();
      expect(result.isUpdatedWbsSuccessfully).toBe(false);
      expect(result.isEstimateItemError).toBe(false);
    });
  });

  describe('updateEstimateLineItemsWbsSuccess', () => {
    it('should set the isUpdatedWbsSuccessfully to true and clear selectedEstimateLineItem', () => {
      const lineIds = ['line-1', 'line-2'];
      const action = EstimateTakeoffActions.updateEstimateLineItemsWbsSuccess({ lineIds });
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: <EstimateLineItem>{ id: 'test-id' },
        isUpdatedWbsSuccessfully: false,
        isEstimateItemError: true,
      };

      const result: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(result).toBeDefined();
      expect(result.isUpdatedWbsSuccessfully).toBe(true);
      expect(result.isEstimateItemError).toBe(false);
      expect(result.selectedEstimateLineItem).toBeUndefined();
    });

    it('should update auditTrailExpandedRowDetails when lineIds match existing entries', () => {
      const lineIds = ['line-1', 'line-2'];
      const currentState: EstimateTakeoffState = {
        ...initialState,
        auditTrailExpandedRowDetails: [
          {
            parentLineItemId: 'parent-1',
            selectedWbsCategoryName: 'WBS Category 1',
            lineItems: [{ id: 'line-1' }, { id: 'line-3' }] as EstimateLineItem[],
            rowUpdated: false,
          },
          {
            parentLineItemId: 'parent-2',
            selectedWbsCategoryName: 'WBS Category 2',
            lineItems: [{ id: 'line-4' }] as EstimateLineItem[],
            rowUpdated: false,
          },
        ],
      };

      const action = EstimateTakeoffActions.updateEstimateLineItemsWbsSuccess({ lineIds });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(result.auditTrailExpandedRowDetails[0].rowUpdated).toBe(true); // Contains line-1
      expect(result.auditTrailExpandedRowDetails[1].rowUpdated).toBe(false); // Doesn't contain line-1 or line-2
    });

    it('should not modify auditTrailExpandedRowDetails when lineIds do not match any entries', () => {
      const lineIds = ['line-99'];
      const originalDetails = [
        {
          parentLineItemId: 'parent-1',
          selectedWbsCategoryName: 'WBS Category 1',
          lineItems: [{ id: 'line-1' }] as EstimateLineItem[],
          rowUpdated: false,
        },
      ];
      const currentState: EstimateTakeoffState = {
        ...initialState,
        auditTrailExpandedRowDetails: originalDetails,
      };

      const action = EstimateTakeoffActions.updateEstimateLineItemsWbsSuccess({ lineIds });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(result.auditTrailExpandedRowDetails).toBe(originalDetails); // Same reference, not modified
    });
  });

  describe('resetIsUpdatedWbsSuccessfully', () => {
    it('should reset isUpdatedWbsSuccessfully flag to false', () => {
      const currentState: EstimateTakeoffState = {
        ...initialState,
        isUpdatedWbsSuccessfully: true,
      };

      const action = EstimateTakeoffActions.resetIsUpdatedWbsSuccessfully();
      const result: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(result).toBeDefined();
      expect(result.isUpdatedWbsSuccessfully).toBe(false);
    });
  });

  describe('replaceAssembly', () => {
    it('should set isAssemblyReplaced to false', () => {
      const currentState: EstimateTakeoffState = {
        ...initialState,
        isAssemblyReplaced: true,
      };

      const action = EstimateTakeoffActions.replaceAssembly({
        estimateId: 'est123',
        assemblyToReplace: <EstimateLineItem>{},
        selectedReplacementAssembly: <EstimateLineItem>{},
        isReplaceAllEnabled: false,
      });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(result).toBeDefined();
      expect(result.isAssemblyReplaced).toBe(false);
    });
  });

  describe('replaceAssemblySuccess', () => {
    it('should set isAssemblyReplaced to true and selectedEstimateLineItem to undefined', () => {
      const currentState: EstimateTakeoffState = {
        ...initialState,
        isAssemblyReplaced: false,
      };

      const action = EstimateTakeoffActions.replaceAssemblySuccess({
        newDescription: 'New Assembly Description',
        takeoffIds: ['assembly-id-1'],
      });
      const result: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(result).toBeDefined();
      expect(result.isAssemblyReplaced).toBe(true);
      expect(result.selectedEstimateLineItem).toBeUndefined();
    });
  });
});
