import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { SEARCH_FEATURE_KEY, Vendorweb3dSearchState } from './search.reducer';
import { getSearchState, searchQuery } from './search.selectors';

describe('Search Selectors', () => {
  let storeState: {
    search: Vendorweb3dSearchState;
  };

  const mockTreeData: TreeNode[] = [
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

  const mockSelectedSchedule = { path: 'ABB\\Steel', id: '13411' };

  const schedule = {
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

  beforeEach(() => {
    storeState = {
      search: {
        treeData: mockTreeData,
        selectedSchedule: mockSelectedSchedule,
        schedule,
        toggleTreeView: true,
        searchBreadcrumbs: [],
      },
    };
  });

  describe('getSearchState', () => {
    it('should select the feature state', () => {
      const mockSearchState: Vendorweb3dSearchState = {
        treeData: mockTreeData,
        schedule,
        selectedSchedule: mockSelectedSchedule,
        toggleTreeView: true,
        searchBreadcrumbs: [],
      };
      const state = {
        [SEARCH_FEATURE_KEY]: mockSearchState,
      };

      const result = getSearchState(state);

      expect(result).toBe(mockSearchState);
    });
  });

  describe('getSearchBreadcrumbs', () => {
    it('should return search breadcrumbs', () => {
      storeState = {
        search: {
          ...storeState.search,
          searchBreadcrumbs: [{ name: 'search', path: '/search' }],
        },
      };
      const result = searchQuery.getSearchBreadcrumbs(storeState);

      expect(result).toEqual([{ name: 'search', path: '/search' }]);
    });
  });

  it('getTreeData should return the current tree data', () => {
    const result = searchQuery.getTreeData(storeState);
    expect(result).toEqual(mockTreeData);
  });

  it('getToggleTreeView should return the current toggle view', () => {
    const result = searchQuery.getToggleTreeView(storeState);
    expect(result).toEqual(true);
  });

  it('getSelectSchedule should return the current schedule', () => {
    const result = searchQuery.getSelectSchedule(storeState);
    expect(result).toEqual(mockSelectedSchedule);
  });
});
