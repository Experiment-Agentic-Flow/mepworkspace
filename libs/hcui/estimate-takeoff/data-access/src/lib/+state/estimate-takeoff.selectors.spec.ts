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

  it("getIsEstimateItemCreated() should return the value of 'isEstimateItemCreated'", () => {
    const storeState = { estimateTakeoff: { isEstimateItemCreated: true } };
    const result = estimateTakeoffQuery.getIsEstimateItemCreated(storeState);

    expect(result).toBe(true);
  });

  it("getIsEstimateItemQuantityUpdated() should return the value of 'isEstimateUpdated'", () => {
    const storeState = { estimateTakeoff: { isEstimateItemQuantityUpdated: true } };
    const result = estimateTakeoffQuery.getIsEstimateItemQuantityUpdated(storeState);

    expect(result).toBe(true);
  });

  it("getIsEstimateItemDeleted() should return the value of 'isEstimateItemDeleted'", () => {
    const storeState = { estimateTakeoff: { isEstimateItemDeleted: true } };
    const result = estimateTakeoffQuery.getIsEstimateItemDeleted(storeState);

    expect(result).toBe(true);
  });

  it("getIsEstimateItemError() should return the value of 'isEstimateItemError'", () => {
    const storeState = { estimateTakeoff: { isEstimateItemError: true } };
    const result = estimateTakeoffQuery.getIsEstimateItemError(storeState);

    expect(result).toBe(true);
  });
});
