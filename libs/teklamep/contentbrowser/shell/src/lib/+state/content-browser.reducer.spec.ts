/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import * as CBActions from './content-browser.actions';
import * as sharedActions from '@hcworkspace/teklamep/shared/state';
import { using } from 'jasmine-test-cases';
import {
  EntityState,
  initialEntityState,
  initialTreeViewState,
  reducerEntity,
  reducerTreeView,
} from './content-browser.reducer';
import { Action } from 'rxjs/internal/scheduler/Action';
import { Entity } from '@technology/web3d-plugin-trimbim/dist/esnext/TrimBim_generated';
import { FilterProperties } from '@hcworkspace/teklamep/contentbrowser/util';

fdescribe('CBShell Reducer', () => {
  const empty = '';
  const newValue = 'test_value';
  const newArrayValue = ['t', 'e', 's', 't', '_', 'v', 'a', 'l', 'u', 'e'];

  const testSearchFilterCategory = [
    {
      id: 'e',
      filterKey: undefined,
      filterHeading: undefined,
      filterValue: undefined,
      expanded: false,
      hasChildren: false,
      children: [],
    },
  ];

  const testManufacturers = [
    {
      productLineList: [],
      categories: undefined,
      disabled: false,
    },
  ];

  const testFilterProperties = {
    manufacturers: [],
    discipline: undefined,
    componentGroup: undefined,
    productType: undefined,
    additionalFilters: [],
  };
  const storeState = {
    error: {
      error: newValue,
    },
    treeView: {
      isLoadingFilters: true,
      filterCategories: testSearchFilterCategory,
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

    fit('load filter categories with success', () => {
      const action = CBActions.loadFilterCategoriesSuccess({
        selectionElementChildren: testSearchFilterCategory,
      });
      const result = reducerTreeView(initialTreeViewState, action);
      expect(result.filterCategories).toEqual(testSearchFilterCategory);

      // const action2 = CBActions.loadFilterCategoriesSuccess({
      //   selectionElementChildren: testSearchFilterCategory,
      // });
      // initialTreeViewState.selectedFilterKeys = newArrayValue;
      // initialTreeViewState.filterCategories = testSearchFilterCategory;
      // initialTreeViewState.filterCategories[0].children = testSearchFilterCategory;
      // const result2 = reducerTreeView(initialTreeViewState, action2);
      // expect(result2.filterCategories).toEqual(testSearchFilterCategory);


      const action3 = CBActions.loadFilterCategoriesSuccess({
        selectionElementChildren: testSearchFilterCategory,
      });
      initialTreeViewState.selectedFilterKeys = newArrayValue;
     // initialTreeViewState.filterCategories[0].id = "e";
      const result3 = reducerTreeView(initialTreeViewState, action3);
      expect(result3.filterCategories).toEqual(testSearchFilterCategory);

    });

    it('load manufacturer or category for direct routing with success', () => {
      const action = CBActions.loadFilterCategoriesForDirectRoutingSuccess({
        selectionElementChildren: testSearchFilterCategory,
      });
      const result = reducerTreeView(initialTreeViewState, action);
      expect(result.filterCategories).toEqual(testSearchFilterCategory);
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
