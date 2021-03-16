import { EstimateLineItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { using } from 'jasmine-test-cases';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { estimatesTakeoffReducer, EstimateTakeoffState, initialState } from './estimate-takeoff.reducer';

describe('EstimateTakeoff Reducer', () => {
  beforeEach(() => { });

  it('should set activated on true in state if setActivateTakeoff action is executed with activated = true', () => {
    const action = EstimateTakeoffActions.setActivateTakeoff({ activated: true });
    const result: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);
    expect(result).toBeDefined();
    expect(result.activated).toBe(true);
  });

  using
    .cases([true, false])
    .it(
      "should open or hide the add takeoff slider based on toggleAddTakeoffItemSlider action's payload",
      (payload: boolean) => {
        const action = EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened: payload });
        const result: EstimateTakeoffState = estimatesTakeoffReducer(initialState, action);

        expect(result).toBeDefined();
        expect(result.isAddTakeoffSliderOpened).toBe(payload);
      }
    );

  it('should set activated on true in state if setActivateTakeoff action is executed with activated = true and no previous state is defined', () => {
    const action = EstimateTakeoffActions.setActivateTakeoff({ activated: true });
    const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);
    expect(result).toBeDefined();
    expect(result.activated).toBe(true);
  });

  it('should set the selectedEstimateLineItem in state when setSelectedEstimateLineItem is executed', () => {
    const item = <EstimateLineItem>{
      id: 'test',
    };

    const action = EstimateTakeoffActions.setSelectedEstimateLineItem({ item });
    const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

    expect(result).toBeDefined();
    expect(result.selectedEstimateLineItem).toEqual(item);
  });

  it('should set the measureType on the selectedEstimateLineItem in state when setSelectedEstimateLineItemMeasureType is executed', () => {
    const action = EstimateTakeoffActions.setSelectedEstimateLineItemMeasureType({ measureType: 'length' });
    const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

    expect(result).toBeDefined();
    expect(result.selectedEstimateLineItem.measureType).toEqual(ItemMeasureType.Length);
  });

  it('should return the previous state', () => {
    const action = {} as any;
    const result = estimatesTakeoffReducer(undefined, action);

    expect(result).toBe(initialState);
  });

  it('should reset the selectedEstimateLineItem and selectedEstimateLineItemChildren when resetSelectedEstimateLineItem()', () => {
    const action = EstimateTakeoffActions.resetSelectedEstimateLineItem();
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

  describe('line item create success', () => {
    it('should clear the currently selected estimate line item', () => {
      const action = EstimateTakeoffActions.createEstimateLineItemSuccess(<any>{});
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: <any>{},
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.selectedEstimateLineItem).toBeUndefined();

    });
  
    it('should flag the add takeoff slider as closed', () => {
      const action = EstimateTakeoffActions.createEstimateLineItemSuccess(<any>{});
      const currentState: EstimateTakeoffState = {
        ...initialState,
        isAddTakeoffSliderOpened: true,
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.isAddTakeoffSliderOpened).toBeFalsy();
    });
  });

  describe('line item create failed', () => {
    it('should clear the quantity values for the currently selected item', () => {
      const action = EstimateTakeoffActions.estimateTakeoffError();
      const currentState: EstimateTakeoffState = {
        ...initialState,
        selectedEstimateLineItem: <any>{ quantity: 100 },
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.selectedEstimateLineItem.quantity).toBeUndefined();
    });

    it('should NOT flag the add takeoff slider as closed', () => {
      const action = EstimateTakeoffActions.estimateTakeoffError();
      const currentState: EstimateTakeoffState = {
        ...initialState,
        isAddTakeoffSliderOpened: true
      };

      const updatedState: EstimateTakeoffState = estimatesTakeoffReducer(currentState, action);

      expect(updatedState.isAddTakeoffSliderOpened).toBeTruthy();
    });
  });

  it('should set the isEstimateItemCreated and isEstimateItemError on false when createEstimateLineItem()', () => {
    const item = <EstimateLineItem>{
      id: 'test123',
      itemDescription: 'description',
    };

    const action = EstimateTakeoffActions.createEstimateLineItem({ item: item });
    const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

    expect(result).toBeDefined();
    expect(result.isEstimateItemCreated).toBe(false);
    expect(result.isEstimateItemError).toBe(false);
  });

  it('should set the isEstimateItemCreated on true and isEstimateItemError on false when createEstimateLineItem()', () => {
    const item = <EstimateLineItem>{
      id: 'test123',
      itemDescription: 'description',
    };

    const action = EstimateTakeoffActions.createEstimateLineItemSuccess({ item: item });
    const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

    expect(result).toBeDefined();
    expect(result.isEstimateItemCreated).toBe(true);
    expect(result.isEstimateItemError).toBe(false);
  });

  it('should set the isEstimateItemCreated on false and isEstimateItemError on true when createEstimateLineItem()', () => {
    const item = <EstimateLineItem>{
      id: 'test123',
      itemDescription: 'description',
    };

    const action = EstimateTakeoffActions.estimateTakeoffError();
    const result: EstimateTakeoffState = estimatesTakeoffReducer(undefined, action);

    expect(result).toBeDefined();
    expect(result.isEstimateItemCreated).toBe(false);
    expect(result.isEstimateItemError).toBe(true);
  });
});
