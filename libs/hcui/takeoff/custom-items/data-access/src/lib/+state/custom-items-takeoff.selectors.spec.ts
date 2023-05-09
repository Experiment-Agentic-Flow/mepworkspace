import { initialState } from './custom-items-takeoff.reducer';
import * as CustomItemsTakeoffSelectors from './custom-items-takeoff.selectors';

describe('CustomItemsTakeoff Selectors', () => {
  let state;

  beforeEach(() => {
    state = {
      customItemsTakeoff: {
        ...initialState,
      },
    };
  });

  describe('CustomItemsTakeoff Selectors', () => {
    it('getCustomItemsTakeoffState() should return the full state', () => {
      const result = CustomItemsTakeoffSelectors.getCustomItemsTakeoffState(state);

      const expected = {
        ...initialState,
      };

      expect(result).toEqual(expected);
    });

    it("getIsDisplayTakeoffCustomItemPanel() should return the current 'isDisplayTakeoffCustomItemPanel' state", () => {
      state.customItemsTakeoff.isDisplayTakeoffCustomItemPanel = false;
      const result1 = CustomItemsTakeoffSelectors.getIsDisplayTakeoffCustomItemPanel(state);
      expect(result1).toEqual(false);

      const state2 = {
        customItemsTakeoff: {
          ...initialState,
          isDisplayTakeoffCustomItemPanel: true,
        },
      };

      state2.customItemsTakeoff.isDisplayTakeoffCustomItemPanel = true;
      const result2 = CustomItemsTakeoffSelectors.getIsDisplayTakeoffCustomItemPanel(state2);
      expect(result2).toEqual(true);
    });

    it("getIsDisplayCreateCustomItemPanel() should return the current 'isDisplayCreateCustomItemPanel' state", () => {
      state.customItemsTakeoff.isDisplayCreateCustomItemPanel = false;
      const result1 = CustomItemsTakeoffSelectors.getIsDisplayCreateCustomItemPanel(state);
      expect(result1).toEqual(false);

      const state2 = {
        customItemsTakeoff: {
          ...initialState,
          isDisplayCreateCustomItemPanel: true,
        },
      };

      state2.customItemsTakeoff.isDisplayCreateCustomItemPanel = true;
      const result2 = CustomItemsTakeoffSelectors.getIsDisplayCreateCustomItemPanel(state2);
      expect(result2).toEqual(true);
    });
  });
});
