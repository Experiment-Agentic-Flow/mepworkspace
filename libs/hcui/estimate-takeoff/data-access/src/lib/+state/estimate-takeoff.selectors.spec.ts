import { estimateTakeoffQuery } from './estimate-takeoff.selectors';

describe('EstimateTakeoff Selectors', () => {
  let storeState;
  beforeEach(() => {
    storeState = { estimateTakeoff: { activated: true } };
  });

  describe('EstimateTakeoff Selectors', () => {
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

    it("getIsItemAdded() should return the value of 'isItemAdded'", () => {
      const storeState = { estimateTakeoff: { isItemAdded: true } };
      const result = estimateTakeoffQuery.getIsItemAdded(storeState);

      expect(result).toBeTruthy();
    });
  });
});
