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

  beforeEach(() => {
    storeState = {
      search: {
        nodes: mockTreeData,
        toggleTreeView: true,
        selectedSchedulePath: 'ABB\\Pressure',
      },
    };
  });
  describe('getProjectsState', () => {
    it('should select the feature state', () => {
      const mockSearchState: Vendorweb3dSearchState = {
        nodes: [],
        toggleTreeView: true,
        selectedSchedulePath: 'ABB\\Pressure',
      };
      const state = {
        [SEARCH_FEATURE_KEY]: mockSearchState,
      };

      const result = getSearchState(state);
      expect(result).toBe(mockSearchState);
    });
  });

  it('getTreeData should return the current tree data', () => {
    const result = searchQuery.getNodes(storeState);
    expect(result).toEqual(mockTreeData);
  });
});
