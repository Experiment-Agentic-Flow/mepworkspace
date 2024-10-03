import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { SEARCH_FEATURE_KEY, Vendorweb3dSearchState } from './search.reducer';
import { getSearchState, searchQuery } from './search.selectors';
import { PRODUCTS_OBJECT, PRODUCTS_EMPTY_STATE, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { GRID_COLUMN_COUNT_THREE, MaterialSchedule, FILTER_INITIAL_STATE } from '@hcworkspace/vendorweb3d/search/model';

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

  const schedule: MaterialSchedule = {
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

  const mockDownloadsList: ProductFile[] = [
    { id: 1, fileName: 'file1', fileType: '', size: '60' },
    { id: 2, fileName: 'file2', fileType: '', size: '60' },
  ];

  beforeEach(() => {
    storeState = {
      search: {
        treeData: mockTreeData,
        selectedSchedule: mockSelectedSchedule,
        schedule,
        toggleTreeView: true,
        products: PRODUCTS_OBJECT,
        filters: FILTER_INITIAL_STATE,
        gridColumnCount: GRID_COLUMN_COUNT_THREE,
        downloadsList: mockDownloadsList,
        hideRouteFolderPopup: false,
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
        products: PRODUCTS_EMPTY_STATE,
        filters: FILTER_INITIAL_STATE,
        gridColumnCount: GRID_COLUMN_COUNT_THREE,
        downloadsList: mockDownloadsList,
        hideRouteFolderPopup: false,
      };
      const state = {
        [SEARCH_FEATURE_KEY]: mockSearchState,
      };

      const result = getSearchState(state);

      expect(result).toBe(mockSearchState);
    });
  });

  describe('getTreeData', () => {
    it('should return the current tree data', () => {
      const result = searchQuery.getTreeData(storeState);
      expect(result).toEqual(mockTreeData);
    });

    it('should handle empty tree data', () => {
      storeState = {
        search: {
          ...storeState.search,
          treeData: [],
        },
      };
      const result = searchQuery.getTreeData(storeState);
      expect(result).toEqual([]);
    });

    it('should handle undefined treeData', () => {
      storeState = {
        search: {
          ...storeState.search,
          treeData: undefined,
        },
      };
      const result = searchQuery.getTreeData(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('getToggleTreeView', () => {
    it('should return the current toggle view', () => {
      const result = searchQuery.getToggleTreeView(storeState);
      expect(result).toEqual(true);
    });

    it('should handle undefined toggleTreeView', () => {
      storeState = {
        search: {
          ...storeState.search,
          toggleTreeView: undefined,
        },
      };
      const result = searchQuery.getToggleTreeView(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('getSelectSchedule', () => {
    it('should return the current schedule', () => {
      const result = searchQuery.getSelectSchedule(storeState);
      expect(result).toEqual(mockSelectedSchedule);
    });

    it('should handle undefined selectedSchedule', () => {
      storeState = {
        search: {
          ...storeState.search,
          selectedSchedule: undefined,
        },
      };
      const result = searchQuery.getSelectSchedule(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('getAllProducts', () => {
    it('should return the current products data', () => {
      const result = searchQuery.getAllProducts(storeState);
      expect(result).toEqual(PRODUCTS_OBJECT);
    });

    it('should handle empty products data', () => {
      storeState = {
        search: {
          ...storeState.search,
          products: PRODUCTS_EMPTY_STATE,
        },
      };
      const result = searchQuery.getAllProducts(storeState);
      expect(result).toEqual(PRODUCTS_EMPTY_STATE);
    });

    it('should handle undefined products', () => {
      storeState = {
        search: {
          ...storeState.search,
          products: undefined,
        },
      };
      const result = searchQuery.getAllProducts(storeState);
      expect(result).toEqual(undefined);
    });
  });

  describe('getGridColumnCount', () => {
    it('should return grid column count', () => {
      const result = searchQuery.getGridColumnCount(storeState);
      expect(result).toEqual(GRID_COLUMN_COUNT_THREE);
    });

    it('should handle null grid column count', () => {
      storeState = {
        search: {
          ...storeState.search,
          gridColumnCount: null,
        },
      };
      const result = searchQuery.getGridColumnCount(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getDownloadsList', () => {
    it('should return downloads list', () => {
      const result = searchQuery.getDownloadsList(storeState);
      expect(result).toEqual(mockDownloadsList);
    });

    it('should handle undefined download data', () => {
      storeState = {
        search: {
          ...storeState.search,
          downloadsList: undefined,
        },
      };
      const result = searchQuery.getDownloadsList(storeState);
      expect(result).toEqual(undefined);
    });
  });
  describe('getFilters', () => {
    it('should return filters', () => {
      const result = searchQuery.getFilters(storeState);
      expect(result).toEqual(FILTER_INITIAL_STATE);
    });

    it('should handle null filters', () => {
      storeState = {
        search: {
          ...storeState.search,
          filters: null,
        },
      };
      const result = searchQuery.getFilters(storeState);
      expect(result).toBeNull();
    });
  });

  describe('getHideRouteFolderPopup', () => {
    it('should return hide route folder popup', () => {
      const result = searchQuery.getHideRouteFolderPopup(storeState);
      expect(result).toEqual(false);
    });

    it('should handle null hide route folder popup', () => {
      storeState = {
        search: {
          ...storeState.search,
          hideRouteFolderPopup: null,
        },
      };
      const result = searchQuery.getHideRouteFolderPopup(storeState);
      expect(result).toBeNull();
    });
  });
});
