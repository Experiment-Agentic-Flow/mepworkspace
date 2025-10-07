import { HOME_PAGE_FEATURE_KEY, HomePageState } from './home-page.reducer';
import { getHomePageState } from './home-page.selectors';

describe('Home Page Selectors', () => {
  let storeState: {
    homePage: HomePageState;
  };

  beforeEach(() => {
    storeState = {
      homePage: {
        // Define the initial state properties here
      },
    };
  });

  describe('getHomePageState', () => {
    it('should select the feature state', () => {
      const mockHomePageState: HomePageState = { ...storeState.homePage };
      const state = {
        [HOME_PAGE_FEATURE_KEY]: mockHomePageState,
      };
      const result = getHomePageState(state);
      expect(result).toBe(mockHomePageState);
    });
  });
});
