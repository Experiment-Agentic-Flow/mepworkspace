import { initialState, searchReducer } from '@hcworkspace/vendorweb3d/search/data-access';
import { Action } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import * as SearchActions from './search.actions';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { MaterialSchedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';

describe('Search Reducer', () => {
  const mockBreadcrumbs = [
    {
      id: 'homePage',
      name: 'Home Page',
      path: '/homePage',
    },
  ] as Breadcrumb[];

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
      },
      action
    );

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

      expect(result.searchBreadcrumbs.length).toEqual(1);
    });
  });

  describe('loadTreeDataSuccess', () => {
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
  });

  describe('loadMaterialScheduleSuccess', () => {
    it('should update the state with the loaded material schedule', () => {
      const action = SearchActions.loadMaterialScheduleSuccess({ schedule: mockSchedule });

      const newState = searchReducer(initialState, action);
      expect(newState.schedule).toEqual(mockSchedule);
    });
  });

  describe('toggleTreeView', () => {
    it('should update the state with the new toggleTreeView value', () => {
      const action = SearchActions.toggleTreeView({ toggleTreeView: false });

      const newState = searchReducer(initialState, action);
      expect(newState.toggleTreeView).toEqual(false);
    });
  });
});
