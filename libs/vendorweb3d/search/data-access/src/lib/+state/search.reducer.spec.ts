import { Action } from '@ngrx/store';
import { initialState, searchReducer } from '@hcworkspace/vendorweb3d/search/data-access';
import * as SearchActions from './search.actions';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { MaterialSchedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';
import {
  MOCK_PRODUCTS,
  PRODUCTS_EMPTY_STATE,
  MOCK_START_INDEX,
  MOCK_RECORD_COUNT,
  MOCK_SEARCH_KEY,
} from '@hcworkspace/vendorweb3d/shared/model';
import { GRID_COLUMN_COUNT_THREE } from '@hcworkspace/vendorweb3d/search/model';

describe('Search Reducer', () => {
  const mockBreadcrumbs: Breadcrumb[] = [{ id: 'homePage', name: 'Home Page', path: '/homepage' }];

  const mockTreeDataResponse: TreeNode[] = [
    {
      folders: [
        {
          folders: [
            {
              folders: [],
              name: 'Stainless Steel',
              schedules: [
                {
                  id: '65299b4d043e3eaadcf1a6a6',
                  name: 'Pressure',
                  path: '.\\Imperial\\Accessories\\ABB\\SS Pressure Transmitter Thrd\\Stainless Steel\\Pressure',
                },
              ],
            },
          ],
          name: 'SS Pressure Transmitter Thrd',
          schedules: null,
        },
      ],
      name: 'ABB',
      schedules: null,
    },
  ];

  const mockEmptyTreeDataResponse: TreeNode[] = [];

  const mockSchedule: MaterialSchedule = {
    data: {
      id: '1',
      name: 'Steel',
      path: 'ABB\\Steel',
      fittings: [
        {
          fittingEntryId: '',
          fittingIDNumber: '',
          imageBase64: '',
          longDescription: '',
        },
      ],
    },
  };

  it('should return the initial state', () => {
    const action = {} as Action;
    const result = searchReducer(
      {
        treeData: [],
        schedule: null,
        selectedSchedule: { path: '', id: '' },
        toggleTreeView: true,
        searchBreadcrumbs: [],
        products: PRODUCTS_EMPTY_STATE,
        gridColumnCount: GRID_COLUMN_COUNT_THREE,
      },
      action
    );

    expect(result).toStrictEqual(initialState);
  });

  describe('Set Search Breadcrumbs', () => {
    it('should set search breadcrumbs', () => {
      const action = SearchActions.setSearchBreadcrumbs({
        searchBreadcrumbs: [{ name: 'Home Page', path: '/homepage' }],
      });

      const result = searchReducer(initialState, action);

      expect(result.searchBreadcrumbs).toEqual([{ name: 'Home Page', path: '/homepage' }]);
    });

    it('should set empty search breadcrumbs', () => {
      const action = SearchActions.setSearchBreadcrumbs({ searchBreadcrumbs: [] });
      const result = searchReducer(initialState, action);
      expect(result.searchBreadcrumbs).toEqual([]);
    });
  });

  describe('Add New Breadcrumb', () => {
    it('should add new breadcrumb if it is not the last one', () => {
      const action = SearchActions.addNewBreadcrumb({
        searchBreadcrumb: { id: 'categories', name: 'Categories', path: '/categories' },
      });

      const originalState = {
        ...initialState,
        searchBreadcrumbs: [{ id: 'homePage', name: 'Home Page', path: '/homepage' }],
      };

      const result = searchReducer(originalState, action);

      expect(result.searchBreadcrumbs.length).toEqual(2);
      expect(result.searchBreadcrumbs[1].id).toEqual('categories');
    });

    it("should not add new breadcrumb if it's already the last breadcrumb", () => {
      const action = SearchActions.addNewBreadcrumb({
        searchBreadcrumb: { id: 'homePage', name: 'Home Page', path: '/homepage' },
      });

      const originalState = {
        ...initialState,
        searchBreadcrumbs: [{ id: 'homePage', name: 'Home Page', path: '/homepage' }],
      };

      const result = searchReducer(originalState, action);

      expect(result.searchBreadcrumbs.length).toEqual(1);
      expect(result.searchBreadcrumbs[0].id).toEqual('homePage');
    });

    it('should add breadcrumb to an empty list', () => {
      const action = SearchActions.addNewBreadcrumb({
        searchBreadcrumb: { id: 'first', name: 'First', path: '/first' },
      });

      const originalState = { ...initialState, searchBreadcrumbs: [] };
      const result = searchReducer(originalState, action);
      expect(result.searchBreadcrumbs).toEqual([{ id: 'first', name: 'First', path: '/first' }]);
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

      expect(result.searchBreadcrumbs.length).toEqual(1);
    });

    it('should handle empty breadcrumbs list for searchBreadcrumbsChanged', () => {
      const action = SearchActions.searchBreadcrumbsChanged({ index: 0 });

      const originalState = { ...initialState, searchBreadcrumbs: [] };
      const result = searchReducer(originalState, action);

      expect(result.searchBreadcrumbs).toEqual([]);
    });
  });

  describe('Load Tree Data Success', () => {
    it('should set tree data with nodes result', () => {
      const action = SearchActions.loadTreeDataSuccess({
        nodes: mockTreeDataResponse,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.treeData).toEqual(mockTreeDataResponse);
    });

    it('should set tree data to an empty array if no nodes are returned', () => {
      const action = SearchActions.loadTreeDataSuccess({
        nodes: mockEmptyTreeDataResponse,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.treeData).toEqual([]);
    });

    it('should handle unexpected node format', () => {
      const action = SearchActions.loadTreeDataSuccess({
        nodes: [{ unexpected: 'data' }] as unknown as TreeNode[],
      });

      const newState = searchReducer(initialState, action);
      expect(newState.treeData).toEqual([{ unexpected: 'data' }] as unknown as TreeNode[]);
    });
  });

  describe('Load Material Schedule Success', () => {
    it('should update the state with the loaded material schedule', () => {
      const action = SearchActions.loadMaterialScheduleSuccess({ schedule: mockSchedule });

      const newState = searchReducer(initialState, action);
      expect(newState.schedule).toEqual(mockSchedule);
    });

    it('should handle null schedule', () => {
      const action = SearchActions.loadMaterialScheduleSuccess({ schedule: null });

      const newState = searchReducer(initialState, action);
      expect(newState.schedule).toBeNull();
    });
  });

  describe('Toggle Tree View', () => {
    it('should update the state with the new toggleTreeView value', () => {
      const action = SearchActions.toggleTreeView({ toggleTreeView: false });

      const newState = searchReducer(initialState, action);
      expect(newState.toggleTreeView).toEqual(false);
    });

    it('should handle toggleTreeView being set to its initial value', () => {
      const action = SearchActions.toggleTreeView({ toggleTreeView: true });

      const newState = searchReducer(initialState, action);
      expect(newState.toggleTreeView).toEqual(true);
    });

    it('should clear toggleTreeView when reset action was called', () => {
      const action = SearchActions.resetToggleTreeView();

      const originalState = { ...initialState, toggleTreeView: false };
      const result = searchReducer(originalState, action);

      expect(result.toggleTreeView).toEqual(initialState.toggleTreeView);
    });
  });

  describe('Load Products Success', () => {
    it('should update the state with the loaded products', () => {
      const action = SearchActions.loadProductsSuccess({
        products: MOCK_PRODUCTS,
        startIndex: MOCK_START_INDEX,
        recordCount: MOCK_RECORD_COUNT,
        searchWords: MOCK_SEARCH_KEY,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.products.items).toEqual(MOCK_PRODUCTS);
    });

    it('should handle empty array value', () => {
      const action = SearchActions.loadProductsSuccess({
        products: [],
        startIndex: MOCK_START_INDEX,
        recordCount: MOCK_RECORD_COUNT,
        searchWords: MOCK_SEARCH_KEY,
      });

      const newState = searchReducer(initialState, action);
      expect(newState.products.items).toEqual([]);
    });
  });

  describe('Load Products', () => {
    it('should update the state with the load products', () => {
      const action = SearchActions.loadProducts({
        startIndex: MOCK_START_INDEX,
        recordCount: MOCK_RECORD_COUNT,
        searchWords: MOCK_SEARCH_KEY,
      });

      const newState = searchReducer(initialState, action);

      expect(newState.products.loading).toBeTruthy();
    });

    it('should handle empty array value', () => {
      const action = SearchActions.loadProductsSuccess({
        products: [],
        startIndex: MOCK_START_INDEX,
        recordCount: MOCK_RECORD_COUNT,
        searchWords: MOCK_SEARCH_KEY,
      });

      const newState = searchReducer(initialState, action);

      expect(newState.products.items).toEqual([]);
    });
  });

  describe('Clear Search Results', () => {
    it('should clear search results when clearSearchResults action was called', () => {
      const action = SearchActions.clearSearchResults();

      const originalState = {
        ...initialState,
        products: {
          items: [1, 2] as any,
          searchWords: 'test',
          startIndex: 10,
          recordCount: 100,
          loading: false,
        },
      };

      const result = searchReducer(originalState, action);

      expect(result.products).toEqual(initialState.products);
    });
  });

  describe('Set GridColumnCount', () => {
    it('should set column count', () => {
      const action = SearchActions.setGridColumnCount({
        count: GRID_COLUMN_COUNT_THREE,
      });

      const result = searchReducer(initialState, action);

      expect(result.gridColumnCount).toEqual(GRID_COLUMN_COUNT_THREE);
    });

    it('should set null column count', () => {
      const action = SearchActions.setGridColumnCount({ count: null });
      const result = searchReducer(initialState, action);
      expect(result.gridColumnCount).toBeNull();
    });
  });
});
