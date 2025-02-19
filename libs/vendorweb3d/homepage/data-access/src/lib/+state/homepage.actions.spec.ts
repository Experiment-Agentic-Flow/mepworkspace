import * as HomePageActions from './homepage.actions';
import { categoriesMockData } from '@hcworkspace/vendorweb3d/homepage/model';

describe('HomePage Actions', () => {
  it('should create loadCategories action', () => {
    const props = {
      pageNum: 1,
      pageSize: 10,
      apiVer: '1.0',
    };
    const action = HomePageActions.loadCategories(props);

    expect(action.type).toBe('[Categories] Load Categories');
  });

  it('should create loadCategoriesSuccess action with payload', () => {
    const result = categoriesMockData;
    const action = HomePageActions.loadCategoriesSuccess({ categoriesData: categoriesMockData });

    expect(action.type).toBe('[Categories] Load Categories Success');
    expect(action.categoriesData).toEqual(result);
  });

  it('should create loadCategoriesFailure action with payload', () => {
    const errorMessage = 'Error loading categories';
    const action = HomePageActions.loadCategoriesFailure({ errorMessage });

    expect(action.type).toBe('[Categories] Load Categories Failure');
    expect(action.errorMessage).toBe(errorMessage);
  });

  it('should create homePageEffectsInit action', () => {
    const action = HomePageActions.homePageEffectsInit();
    expect(action.type).toBe('[Home Page] Init');
  });
});
