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

  it("getSelectedLineItem() should return the value of 'selectedEstimateLineItem'", () => {
    const item = <any>{ id: 'test' };
    const storeState = { estimateTakeoff: { selectedEstimateLineItem: item } };
    const result = estimateTakeoffQuery.getSelectedLineItem(storeState);

    expect(result).toEqual(item);
  });

  it("getIsLineItemCreated() should return the value of 'isEstimateItemCreated'", () => {
    const storeState = { estimateTakeoff: { isEstimateItemCreated: true } };
    const result = estimateTakeoffQuery.getIsLineItemCreated(storeState);

    expect(result).toBe(true);
  });

  it("getIsLineItemQuantityUpdated() should return the value of 'isEstimateUpdated'", () => {
    const storeState = { estimateTakeoff: { isEstimateItemQuantityUpdated: true } };
    const result = estimateTakeoffQuery.getIsLineItemQuantityUpdated(storeState);

    expect(result).toBe(true);
  });

  it("getIsLineItemDeleted() should return the value of 'isEstimateItemDeleted'", () => {
    const storeState = { estimateTakeoff: { isEstimateItemDeleted: true } };
    const result = estimateTakeoffQuery.getIsLineItemDeleted(storeState);

    expect(result).toBe(true);
  });

  it("getIsLineItemError() should return the value of 'isEstimateItemError'", () => {
    const storeState = { estimateTakeoff: { isEstimateItemError: true } };
    const result = estimateTakeoffQuery.getIsLineItemError(storeState);

    expect(result).toBe(true);
  });

  it("getTotalLabor() should return the value of 'totalLabor'", () => {
    const storeState = { estimateTakeoff: { totalLabor: 0 } };
    const result = estimateTakeoffQuery.getTotalLabor(storeState);

    expect(result).toBe(0);
  });

  it("getTotalPrice() should return the value of 'totalPrice'", () => {
    const storeState = { estimateTakeoff: { totalPrice: 0 } };
    const result = estimateTakeoffQuery.getTotalPrice(storeState);

    expect(result).toBe(0);
  });

  it("getDrawingBreakdowns() should return the value of 'drawingBreakdowns'", () => {
    const storeState = { estimateTakeoff: { drawingBreakdowns: [] } };
    const result = estimateTakeoffQuery.getDrawingBreakdowns(storeState);

    expect(result).toEqual([]);
  });

  it("getWbsBreakdowns() should return the value of 'wbsBreakdowns'", () => {
    const storeState = { estimateTakeoff: { wbsBreakdowns: [] } };
    const result = estimateTakeoffQuery.getWbsBreakdowns(storeState);

    expect(result).toEqual([]);
  });
});
