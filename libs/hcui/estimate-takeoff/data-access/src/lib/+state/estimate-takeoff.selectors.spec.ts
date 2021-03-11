import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { estimateTakeoffQuery } from './estimate-takeoff.selectors';

describe('EstimateTakeoff Selectors', () => {
  let storeState;
  beforeEach(() => {
    storeState = { estimateTakeoff: { activated: true } };
  });

  it("getEstimateTakeoffActivated() should return the current 'activated' status", () => {
    const result = estimateTakeoffQuery.getEstimateTakeoffActivated(storeState);
    expect(result).toBe(true);
  });

  it("getIsAddTakeoffItemSliderOpened() should return the current 'isAddTakeoffSliderOpened' status", () => {
    const storeState = { estimateTakeoff: { isAddTakeoffSliderOpened: true } };

    const result = estimateTakeoffQuery.getIsAddTakeoffItemSliderOpened(storeState);

    expect(result).toBe(true);
  });

  it("getSelectedEstimateLineItem() should return the value of 'selectedEstimateLineItem'", () => {
    const item = <any>{ id: 'test' };
    const storeState = { estimateTakeoff: { selectedEstimateLineItem: item } };
    const result = estimateTakeoffQuery.getSelectedEstimateLineItem(storeState);

    expect(result).toEqual(item);
  });

  it("getSelectedEstimateLineItemChildren() should return the value of 'selectedEstimateLineItemChildren' ", () => {
    const children = [<EstimateLineItem>{ id: '1234', itemDescription: 'description1', itemId: '000' }];

    const storeState = { estimateTakeoff: { selectedEstimateLineItemChildren: children } };
    const result = estimateTakeoffQuery.getSelectedEstimateLineItemChildren(storeState);

    expect(result).toEqual(children);
  });
});
