/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { FilterProperties, SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import * as CBActions from './content-browser.actions';
import { initialEntityState, initialTreeViewState, reducerEntity, reducerTreeView } from './content-browser.reducer';
fdescribe('CBShell Reducer', () => {
  const empty = '';
  const newValue = 'test_value';
  const newArrayValue = ['t', 'e', 's', 't', '_', 'v', 'a', 'l', 'u', 'e'];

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

  let storeState = {
    error: {
      error: newValue,
    },
    treeView: {
      isLoadingFilters: false,
      filterCategories: [testSearchFilterCategory],
      selectedFilterKeys: [],
    },
    entityState: {
      editEntity: undefined,
      selectedEntity: undefined,
      isViewCreated: false,
      filters: testFilterProperties,
    },
  };

  describe('Tree view ', () => {
    it('undefined tree view state', () => {
      const result = reducerTreeView(undefined, {} as any);
      expect(result).toEqual(initialTreeViewState);
    });

    it('update category or manufacturer  with success', () => {
      const action = CBActions.updateSelectedFilters({
        selection: newValue,
      });
      const result = reducerTreeView(initialTreeViewState, action);
      expect(result.selectedFilterKeys).toEqual(newArrayValue);
    });

    it('load filter categories with success', () => {
      const action = CBActions.loadFilterCategoriesSuccess({
        selectionElementChildren: [testSearchFilterCategory],
      });
      const result = reducerTreeView(initialTreeViewState, action);
      expect(result.filterCategories).toEqual([testSearchFilterCategory]);
    });

    it('load filter categories when are filter keys with success', () => {
      const action = CBActions.loadFilterCategoriesSuccess({
        selectionElementChildren: [testSearchFilterCategory],
      });

      storeState.treeView = {
        ...initialTreeViewState,
        selectedFilterKeys: newArrayValue,
        filterCategories: [
          {
            id: 'e',
            children: undefined,
            ...initialTreeViewState.filterCategories[0],
          },
        ],
      };

      const result = reducerTreeView(storeState.treeView, action);
      expect(result.filterCategories[0].children).toEqual([testSearchFilterCategory]);
    });

    fit('load filter categories when are filter keys and no parentFilterIndex with success', () => {
      const action = CBActions.loadFilterCategoriesSuccess({
        selectionElementChildren: [testSearchFilterCategory],
      });

      // const testSearchFilterCategory2: SearchFilterCategory = {
      //   id: 'test_id2',
      //   filterKey: undefined,
      //   filterHeading: undefined,
      //   filterValue: undefined,
      //   expanded: false,
      //   hasChildren: false,
      //   children: [
      //     {
      //       id: 'e',
      //       filterKey: undefined,
      //       filterHeading: undefined,
      //       filterValue: undefined,
      //       expanded: false,
      //       hasChildren: false,
      //       children: [],
      //     },
      //   ],
      // };

      // storeState.treeView = {
      //   ...initialTreeViewState,
      //   selectedFilterKeys: newArrayValue,
      //   filterCategories: [testSearchFilterCategory2],
      // };

      storeState.treeView = {
        ...initialTreeViewState,
        selectedFilterKeys: newArrayValue,
        filterCategories: [
          {
            id: 'test_id2',
            children: [
              {
                id: 'e',
                children: undefined,
                ...initialTreeViewState.filterCategories[0],
              },
            ],
            ...initialTreeViewState.filterCategories[0],
          },
        ],
      };

      const result = reducerTreeView(storeState.treeView, action);
      testSearchFilterCategory.id = 'e';
      expect(result.filterCategories[0].children).toEqual([testSearchFilterCategory]);
    });

    it('load manufacturer or category for direct routing with success', () => {
      const action = CBActions.loadFilterCategoriesForDirectRoutingSuccess({
        selectionElementChildren: [testSearchFilterCategory],
      });
      const result = reducerTreeView(initialTreeViewState, action);
      expect(result.filterCategories).toEqual([testSearchFilterCategory]);
    });

    it('update filter loading with success', () => {
      const action = CBActions.updateFilterLoading({
        loadingState: true,
      });
      const result = reducerTreeView(initialTreeViewState, action);
      expect(result.isLoadingFilters).toEqual(true);
    });
  });

  describe('Entity reducer', () => {
    it('undefined entity state', () => {
      const result = reducerEntity(undefined, {} as any);
      expect(result).toEqual(initialEntityState);
    });

    it('edit entity with success', () => {
      const action = CBActions.changeEditEntity({
        editEntity: newValue,
      });
      const result = reducerEntity(initialEntityState, action);
      expect(result.editEntity).toEqual(newValue);
    });

    it('change selected entity with success', () => {
      const action = CBActions.changeSelectedEntity({
        selectedEntity: newValue,
      });
      const result = reducerEntity(initialEntityState, action);
      expect(result.selectedEntity).toEqual(newValue);
    });

    it('create view  with success', () => {
      const action = CBActions.createViewSuccess();
      const result = reducerEntity(initialEntityState, action);
      expect(result.isViewCreated).toEqual(true);
    });

    it('change selected discipline or discipline with success', () => {
      const action = CBActions.changeSelectedManufacturerOrDiscipline();
      const result = reducerEntity(initialEntityState, action);
      expect(result.filters).toEqual(initialEntityState.filters);
    });

    it('change selected discipline with success', () => {
      const action = CBActions.changeSelectedDiscipline({
        selected: newValue,
      });
      const result = reducerEntity(initialEntityState, action);
      expect(result.filters.discipline).toEqual(newValue);
    });

    it('change selected manufacturer with success', () => {
      const action = CBActions.changeSelectedManufacturer({
        selected: newArrayValue,
      });
      const result = reducerEntity(initialEntityState, action);
      expect(result.filters.manufacturers).toEqual(newArrayValue);
    });

    it('change selected component group with success', () => {
      const action = CBActions.changeSelectedComponentGroup({
        selected: newValue,
      });
      const result = reducerEntity(initialEntityState, action);
      expect(result.filters.componentGroup).toEqual(newValue);
    });

    it('change selected product type with success', () => {
      const action = CBActions.changeSelectedProductType({
        selected: newValue,
      });
      const result = reducerEntity(initialEntityState, action);
      expect(result.filters.productType).toEqual(newValue);
    });

    it('change filter properties with success', () => {
      const action = CBActions.changeFilterProperties({
        filters: storeState.entityState.filters,
      });
      const result = reducerEntity(initialEntityState, action);
      expect(result.filters).toEqual(storeState.entityState.filters);
    });

    it('change filter properties for direct routing with success', () => {
      const action = CBActions.changeFilterPropertiesForDirectRouting({
        filters: storeState.entityState.filters,
      });
      const result = reducerEntity(initialEntityState, action);
      expect(result.filters).toEqual(storeState.entityState.filters);
    });

    it('reset details filters with success', () => {
      const action = CBActions.resetDetailsFilters();
      const result = reducerEntity(initialEntityState, action);
      expect(result.filters.discipline).toEqual(empty);
      expect(result.filters.componentGroup).toEqual(empty);
      expect(result.filters.productType).toEqual(empty);
    });
  });
});
