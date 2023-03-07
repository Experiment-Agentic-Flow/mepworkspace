/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FilterProperties, SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import { EntityState, TreeViewState } from './content-browser.reducer';
import { contentBrowserSelectors } from './content-browser.selectors';

describe('Content Browser Selectors', () => {
  const newArrayValue = ['test_id'];
  const newValue = 'test_value';

  let storeState: {
    TreeView: TreeViewState;
    Entity: EntityState;
  };

  const testSearchFilterCategory: SearchFilterCategory = {
    id: 'test_id',
    filterKey: undefined,
    filterHeading: undefined,
    filterValue: undefined,
    expanded: false,
    hasChildren: false,
    children: [],
  };

  const testFilterProperties: FilterProperties = {
    manufacturers: [],
    discipline: undefined,
    componentGroup: undefined,
    productType: undefined,
    additionalFilters: [],
  };

  beforeEach(() => {
    storeState = {
      TreeView: {
        isLoadingFilters: false,
        filterCategories: [testSearchFilterCategory],
        selectedFilterKeys: [],
      },
      Entity: {
        editEntity: undefined,
        selectedEntity: undefined,
        isViewCreated: false,
        filters: testFilterProperties,
      },
    };
  });

  describe(' for Tree view ', () => {
    it(' should getFilterCategories', () => {
      const result = contentBrowserSelectors.getFilterCategories(storeState);

      expect(result[0]).toBe(testSearchFilterCategory);
    });

    it(' should getLoadingState', () => {
      const result = contentBrowserSelectors.getLoadingState(storeState);

      expect(result).toBe(false);
    });

    it(' should getSelectedFilterCategories when there are selectedFilterKeys', () => {
      const result = contentBrowserSelectors.getSelectedFilterCategories(storeState);

      expect(result).toEqual([]);
    });

    it(' should getSelectedFilterCategories when there are selectedFilterKeys', () => {

        const testSearchFilterCategory2: SearchFilterCategory = {
            id: 'test_id',
            filterKey: undefined,
            filterHeading: undefined,
            filterValue: undefined,
            expanded: false,
            hasChildren: false,
            children: [
              {
                id: 'e',
                filterKey: undefined,
                filterHeading: undefined,
                filterValue: undefined,
                expanded: false,
                hasChildren: false,
                children: [],
              },
            ],
          };

        storeState.TreeView = {
          ...storeState.TreeView,
          selectedFilterKeys: newArrayValue,
          filterCategories: [testSearchFilterCategory2],
          };

        const result = contentBrowserSelectors.getSelectedFilterCategories(storeState);

        expect(result).toEqual([testSearchFilterCategory2]);
      });

    it(' should getSelectedFilterCategories when there are selectedFilterKeys', () => {
      const result = contentBrowserSelectors.getSelectedFilterCategories(storeState);

      expect(result).toEqual([]);
    });
  });

  describe(' for Entity state ', () => {
    it(' should getSelectedEntity', () => {
      storeState.Entity = {
        ...storeState.Entity,
        selectedEntity: newValue,
      };

      const result = contentBrowserSelectors.getSelectedEntity(storeState);

      expect(result).toEqual(newValue);
    });

    it(' should getViewCreatedStatus', () => {
      storeState.Entity = {
        ...storeState.Entity,
        isViewCreated: true,
      };

      const result = contentBrowserSelectors.getViewCreatedStatus(storeState);

      expect(result).toEqual(true);
    });

    it(' should getFilters', () => {
      const result = contentBrowserSelectors.getFilters(storeState);

      expect(result).toEqual(testFilterProperties);
    });

    it(' should getEditEntity', () => {
      storeState.Entity = {
        ...storeState.Entity,
        editEntity: newValue,
      };

      const result = contentBrowserSelectors.getEditEntity(storeState);

      expect(result).toEqual(newValue);
    });
  });
});
