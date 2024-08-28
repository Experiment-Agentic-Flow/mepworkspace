import { HOMEPAGE_FEATURE_KEY, HomePageState } from './homepage.reducer';
import { getHomePageState } from './homepage.selectors';

describe('HomePage Selectors', () => {
  describe('getHomePageState', () => {
    it('should select the feature state', () => {
      const mockHomePageState: HomePageState = {};
      const state = {
        [HOMEPAGE_FEATURE_KEY]: mockHomePageState,
      };

      const result = getHomePageState(state);

      expect(result).toBe(mockHomePageState);
    });
  });
});
