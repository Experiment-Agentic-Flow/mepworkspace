import { HOMEPAGE_FEATURE_KEY, HomePageState } from './homepage.reducer';
import { selectHomePageState, homePageQuery } from './homepage.selectors';

describe('HomePage Selectors', () => {
  it('should select the feature state', () => {
    const mockHomePageState: HomePageState = {
      categoriesData: {
        itemCount: null,
        totalPages: null,
        totalItems: null,
        items: [],
        pageNumber: null,
        pageSize: null,
      },
      loading: false,
      errorMessage: null
    };
    const state = {
      [HOMEPAGE_FEATURE_KEY]: mockHomePageState,
    };

    const result = selectHomePageState(state);

    expect(result).toBe(mockHomePageState);
  });

  it('selectCategoriesData should select categories data', () => {
    const mockHomePageState: HomePageState = {
      categoriesData: {
        itemCount: null,
        totalPages: null,
        totalItems: null,
        items: [{ name: 'test', image: 'test' }],
        pageNumber: null,
        pageSize: null,
      },
      loading: false,
      errorMessage: null
    };

    const state = {
      [HOMEPAGE_FEATURE_KEY]: mockHomePageState,
    };

    const result = homePageQuery.selectCategoriesData(state);

    expect(result).toBe(mockHomePageState.categoriesData);
  });

  it('selectCategoriesItems should select categories items', () => {
    const mockHomePageState: HomePageState = {
      categoriesData: {
        itemCount: null,
        totalPages: null,
        totalItems: null,
        items: [{ name: 'test', image: 'test' }],
        pageNumber: null,
        pageSize: null,
      },
      loading: false,
      errorMessage: null
    };

    const state = {
      [HOMEPAGE_FEATURE_KEY]: mockHomePageState,
    };

    const result = homePageQuery.selectCategoriesItems(state);

    expect(result).toBe(mockHomePageState.categoriesData.items);
  });

  it('selectCategoriesLoading should select categories loading state', () => {
    const mockHomePageState: HomePageState = {
      categoriesData: {} as any,
      loading: true,
      errorMessage: null
    };

    const state = {
      [HOMEPAGE_FEATURE_KEY]: mockHomePageState,
    };

    const result = homePageQuery.selectCategoriesLoading(state);

    expect(result).toBe(mockHomePageState.loading);
  });

  it('selectCategoriesError should select categories error', () => {
    const mockHomePageState: HomePageState = {
      categoriesData: {} as any,
      loading: false,
      errorMessage: 'Test'
    };

    const state = {
      [HOMEPAGE_FEATURE_KEY]: mockHomePageState,
    };

    const result = homePageQuery.selectCategoriesError(state);

    expect(result).toBe(mockHomePageState.errorMessage);
  });
});
