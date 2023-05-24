/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import * as CBActions from './content-browser.actions';
import { initialEntityState, initialTreeViewState, reducerEntity, reducerTreeView } from './content-browser.reducer';
import { testHelperUtil } from './test-constants.helper';
describe('CBShell Reducer', () => {
  const empty = '';

  let storeState = {
    error: {
      error: testHelperUtil.newValue,
    },
    treeView: {
      isLoadingFilters: false,
      filterCategories: [testHelperUtil.testSearchFilterCategory],
      selectedFilterKeys: [],
    },
    entityState: {
      editEntity: undefined,
      selectedEntity: undefined,
      isViewCreated: false,
      filters: testHelperUtil.testFilterProperties,
    },
  };

  describe('Tree view ', () => {
    it('undefined tree view state', () => {
      const result = reducerTreeView(undefined, {} as any);

      expect(result).toEqual(initialTreeViewState);
    });

    it('reset selectFilterKeys when we initialize edit mode with success', () => {
      const action = CBActions.initializeEditMode({ trimbleId: '' });

      const result = reducerTreeView({ ...initialTreeViewState, selectedFilterKeys: ['test'] }, action);

      expect(result.selectedFilterKeys).toEqual([]);
    });

    it('update category or manufacturer  with success', () => {
      const action = CBActions.updateSelectedFilters({
        selection: testHelperUtil.newValue,
      });

      const result = reducerTreeView(initialTreeViewState, action);

      expect(result.selectedFilterKeys).toEqual(testHelperUtil.newArrayValue);
    });

    it('load filter categories with success', () => {
      const action = CBActions.loadFilterCategoriesSuccess({
        selectionElementChildren: [testHelperUtil.testSearchFilterCategory],
      });

      const result = reducerTreeView(initialTreeViewState, action);

      expect(result.filterCategories).toEqual([testHelperUtil.testSearchFilterCategory]);
    });

    it('load filter categories when are filter keys with success', () => {
      const action = CBActions.loadFilterCategoriesSuccess({
        selectionElementChildren: [testHelperUtil.testSearchFilterCategory],
      });
      storeState.treeView = {
        ...initialTreeViewState,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [
          {
            id: 'e',
            children: undefined,
            ...initialTreeViewState.filterCategories[0],
          },
        ],
      };

      const result = reducerTreeView(storeState.treeView, action);

      expect(result.filterCategories[0].children).toEqual([testHelperUtil.testSearchFilterCategory]);
    });

    it('load filter categories when are filter keys and no parentFilterIndex with success', () => {
      const action = CBActions.loadFilterCategoriesSuccess({
        selectionElementChildren: [testHelperUtil.testSearchFilterCategory],
      });
      const newTestSearchFilterCategory: SearchFilterCategory = {
        ...testHelperUtil.testSearchFilterCategory,
        id: 'test_id2',
        children: [
          {
            ...testHelperUtil.testSearchFilterCategory,
            id: 'e',
            children: undefined,
          },
        ],
      };
      storeState.treeView = {
        ...initialTreeViewState,
        selectedFilterKeys: testHelperUtil.newArrayValue,
        filterCategories: [newTestSearchFilterCategory],
      };

      const result = reducerTreeView(storeState.treeView, action);

      expect(result.filterCategories[0].children[0].children.length).toEqual(1);
      expect(result.filterCategories[0].children[0].children[0]).toEqual(testHelperUtil.testSearchFilterCategory);
    });

    it('load manufacturer or category for direct routing with success', () => {
      const action = CBActions.loadFilterCategoriesForDirectRoutingSuccess({
        selectionElementChildren: [testHelperUtil.testSearchFilterCategory],
      });

      const result = reducerTreeView(initialTreeViewState, action);

      expect(result.filterCategories).toEqual([testHelperUtil.testSearchFilterCategory]);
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
        editEntity: testHelperUtil.newValue,
      });

      const result = reducerEntity(initialEntityState, action);

      expect(result.editEntity).toEqual(testHelperUtil.newValue);
    });

    it('change selected entity with success', () => {
      const action = CBActions.changeSelectedEntity({
        selectedEntity: testHelperUtil.newValue,
      });

      const result = reducerEntity(initialEntityState, action);

      expect(result.selectedEntity).toEqual(testHelperUtil.newValue);
    });

    it('start creating view', () => {
      const action = CBActions.createView({ filters: null });

      const result = reducerEntity(initialEntityState, action);

      expect(result.isViewCreated).toEqual(false);
    });

    it('create view with success', () => {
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
        selected: testHelperUtil.newValue,
      });

      const result = reducerEntity(initialEntityState, action);

      expect(result.filters.discipline).toEqual(testHelperUtil.newValue);
    });

    it('change selected manufacturer with success', () => {
      const action = CBActions.changeSelectedManufacturer({
        selected: testHelperUtil.newArrayValue,
      });

      const result = reducerEntity(initialEntityState, action);

      expect(result.filters.manufacturers).toEqual(testHelperUtil.newArrayValue);
    });

    it('change selected component group with success', () => {
      const action = CBActions.changeSelectedComponentGroup({
        selected: testHelperUtil.newValue,
      });

      const result = reducerEntity(initialEntityState, action);

      expect(result.filters.componentGroup).toEqual(testHelperUtil.newValue);
    });

    it('change selected product type with success', () => {
      const action = CBActions.changeSelectedProductType({
        selected: testHelperUtil.newValue,
      });

      const result = reducerEntity(initialEntityState, action);

      expect(result.filters.productType).toEqual(testHelperUtil.newValue);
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
      const manufacturers = ['test'];
      const action = CBActions.resetDetailsFilters();

      const result = reducerEntity(
        { ...initialEntityState, filters: { ...initialEntityState.filters, manufacturers: manufacturers } },
        action
      );

      expect(result.filters.discipline).toEqual(empty);
      expect(result.filters.manufacturers).toEqual(manufacturers);
      expect(result.filters.componentGroup).toEqual(empty);
      expect(result.filters.productType).toEqual(empty);
    });

    it('reset details filters with success when discipline is populated', () => {
      const action = CBActions.resetDetailsFilters();

      const result = reducerEntity(
        {
          ...initialEntityState,
          filters: { ...initialEntityState.filters, discipline: 'discipline', manufacturers: ['test'] },
        },
        action
      );

      expect(result.filters.manufacturers).toEqual([]);
    });

    it('reset entity with success', () => {
      const action = CBActions.resetEditEntity();

      const result = reducerEntity({ ...initialEntityState, editEntity: {} }, action);

      expect(result.editEntity).toEqual(undefined);
    });
  });
});
