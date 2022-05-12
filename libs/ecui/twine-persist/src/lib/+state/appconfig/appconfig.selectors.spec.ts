import { appconfigQuery } from "./appconfig.selectors";

describe('Appconfig Selectors', () => {
  let storeState;

  beforeEach(() => {
    storeState = {
      appconfig: {
        isExpand: true
      }
    };
  });

  describe('Appconfig Selectors', () => {
    it("getIsExpand() should return the current 'isExpand' status", () => {
      expect(appconfigQuery.getIsExpand(storeState)).toBe(true);
      storeState = {
        appconfig: {
          ...storeState.appconfig,
          isExpand: false
        }
      };
      expect(appconfigQuery.getIsExpand(storeState)).toBe(false);
    });
  });
});
