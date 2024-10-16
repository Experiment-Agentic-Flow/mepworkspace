import { initialState, homePageReducer } from '@hcworkspace/vendorweb3d/homepage/data-access';
import { Action } from '@ngrx/store';
import * as HomePageActions from './homepage.actions';
import { categoriesMockData } from '@hcworkspace/vendorweb3d/homepage/model';
import * as ManufacturersActions from '../../../../../manufacturers/data-access/src/lib/+state/manufacturers.actions';
import { manufacturersReducer } from '@hcworkspace/vendorweb3d/manufacturers/data-access';

describe('HomePage Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = homePageReducer(
      {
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
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('Load Categories', () => {
    it('should update the state with the load categories', () => {
      const props = {
        pageNum: 1,
        pageSize: 10,
        apiVer: '1.0'
      };
      const action = HomePageActions.loadCategories(props);

      const newState = homePageReducer(initialState, action);

      expect(newState.loading).toBeTruthy();
    });
  });

  describe('Load Categories Success', () => {
    it('should update the state with the loaded categories', () => {
      const action = HomePageActions.loadCategoriesSuccess({ categoriesData: categoriesMockData });

      const newState = homePageReducer(initialState, action);
      expect(newState.categoriesData).toEqual(categoriesMockData);
    });
  });

  describe('Load Categories Failure', () => {
    it('should set categories loading to false and set errorMessage', () => {
      const errorMessage = 'Test Error';
      const action = HomePageActions.loadCategoriesFailure({ errorMessage });

      const result = homePageReducer(initialState, action);

      expect(result.loading).toBeFalsy();
      expect(result.errorMessage).toEqual(errorMessage);
    })
  });
});
