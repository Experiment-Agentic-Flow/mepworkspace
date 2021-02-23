import { using } from 'jasmine-test-cases';
import { EstimateTakeoffState, initialState, estimatesTakeoffReducer } from './estimate-takeoff.reducer';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';

describe('EstimateTakeoff Reducer', () => {
  beforeEach(() => {});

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
      selectedEstimateLineItemChildren: [item],
    };

    const result: EstimateTakeoffState = estimatesTakeoffReducer(newState, action);

    expect(result).toBeDefined();
    expect(result.selectedEstimateLineItem).toBeUndefined();
    expect(result.selectedEstimateLineItemChildren).toBeUndefined();
  });
});
