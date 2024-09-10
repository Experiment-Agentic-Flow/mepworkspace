import { initialState, searchReducer } from '@hcworkspace/vendorweb3d/search/data-access';
import { Action } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import * as SearchActions from './search.actions';

describe('Search Reducer', () => {
  const mockBreadcrumbs = [
    {
      id: 'homePage',
      name: 'Home Page',
      path: '/homePage',
    },
  ] as Breadcrumb[];
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = searchReducer({ searchBreadcrumbs: [] }, action);

    expect(result).toStrictEqual(initialState);
  });

  describe('Set Search Breadcrumbs', () => {
    it('should set search breadcrumbs', () => {
      const action = SearchActions.setSearchBreadcrumbs({
        searchBreadcrumbs: [{ name: 'Home Page', path: '/homePage' }],
      });

      const result = searchReducer(initialState, action);

      expect(result.searchBreadcrumbs).toEqual([{ name: 'Home Page', path: '/homePage' }]);
    });
  });

  describe('Add New Breadcrumb', () => {
    it('should add new breadcrumb if it is not the last one', () => {
      const action = SearchActions.addNewBreadcrumb({
        searchBreadcrumb: { id: 'categories', name: 'Categories', path: '/categories' },
      });

      const originalState = {
        ...initialState,
        searchBreadcrumbs: [{ id: 'homePage', name: 'Home Page', path: '/homePage' }],
      };

      const result = searchReducer(originalState, action);

      expect(result.searchBreadcrumbs.length).toEqual(2);
      expect(result.searchBreadcrumbs[1].id).toEqual('categories');
    });

    it("should not add new breadcrumb if it's already the last breadcrumb", () => {
      const action = SearchActions.addNewBreadcrumb({
        searchBreadcrumb: { id: 'homePage', name: 'Home Page', path: '/homePage' },
      });

      const originalState = {
        ...initialState,
        searchBreadcrumbs: [{ id: 'homePage', name: 'Home Page', path: '/homePage' }],
      };

      const result = searchReducer(originalState, action);

      expect(result.searchBreadcrumbs.length).toEqual(1);
      expect(result.searchBreadcrumbs[0].id).toEqual('homePage');
    });
  });

  describe('Search Breadcrumbs Changed', () => {
    it('should change breadcrumbs', () => {
      const action = SearchActions.searchBreadcrumbsChanged({ index: 0 });

      const originalState = { ...initialState, searchBreadcrumbs: mockBreadcrumbs };
      const result = searchReducer(originalState, action);

      expect(result.searchBreadcrumbs.length).toEqual(1);
    });

    it('should handle out-of-bounds index for searchBreadcrumbsChanged', () => {
      const action = SearchActions.searchBreadcrumbsChanged({ index: 5 });

      const originalState = { ...initialState, searchBreadcrumbs: mockBreadcrumbs };
      const result = searchReducer(originalState, action);

      // If the index is out-of-bounds, no change should be made
      expect(result.searchBreadcrumbs.length).toEqual(1);
    });
  });
});
