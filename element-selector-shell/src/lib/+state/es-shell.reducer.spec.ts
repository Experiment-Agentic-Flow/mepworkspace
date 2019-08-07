// Copyright (c) Trimble Inc. All rights reserved.
import {
  reducerFilters,
  initialFiltersState,
  reducerTreeView,
  initialTreeViewState,
  initialSelectablePropertiesState,
  reducerSelectableProperties,
  getError,
  TreeViewState
} from './es-shell.reducer';
import * as ESActions from './es-shell.actions';

describe('ESShell Reducer', () => {
  beforeEach(() => {});

  describe('filters', () => {
    it('unknown action and initial filters state, should return the initial state', () => {
      const action = {} as any;
      const result = reducerFilters(initialFiltersState, action);

      expect(result).toBe(initialFiltersState);
    });

    it('unknown action and undifined state, should return the initial state', () => {
      const action = {} as any;
      const result = reducerFilters(undefined, action);

      expect(result).toBe(initialFiltersState);
    });

    it('change discipline, should change the discipline', () => {
      const action = ESActions.changeDiscipline;
      const result = reducerFilters(initialFiltersState, action);

      expect(result.discipline).not.toEqual(initialFiltersState.discipline);
      expect(result.fitting).toEqual(initialFiltersState.fitting);
      expect(result.selectedProductLine).toEqual(
        initialFiltersState.selectedProductLine
      );
    });

    it('change fitting, should change the fitting', () => {
      const action = ESActions.changeFitting;
      const result = reducerFilters(initialFiltersState, action);

      expect(result.discipline).toEqual(initialFiltersState.discipline);
      expect(result.fitting).not.toEqual(initialFiltersState.fitting);
      expect(result.selectedProductLine).toEqual(
        initialFiltersState.selectedProductLine
      );
    });

    it('change product line, should change the product line', () => {
      const action = ESActions.changeProductLine;
      const result = reducerFilters(initialFiltersState, action);

      expect(result.discipline).toEqual(initialFiltersState.discipline);
      expect(result.fitting).toEqual(initialFiltersState.fitting);
      expect(result.selectedProductLine).not.toEqual(
        initialFiltersState.selectedProductLine
      );
    });

    it('initialize tree view, should return the given state', () => {
      const action = ESActions.InitiliazeTreeView;
      const result = reducerFilters(initialFiltersState, action);

      expect(result).toEqual(initialFiltersState);
    });
  });

  describe('tree view', () => {
    it('unknown action and initial tree view state, should return the initial state', () => {
      const action = {} as any;
      const result = reducerTreeView(initialTreeViewState, action);

      expect(result).toBe(initialTreeViewState);
    });

    it('unknown action and undifined state, should return the initial state', () => {
      const action = {} as any;
      const result = reducerTreeView(undefined, action);

      expect(result).toBe(initialTreeViewState);
    });

    it('load manufacturer success, should change the manufacturer', () => {
      const action = ESActions.loadManufacturersSuccess;
      const result = reducerTreeView(initialTreeViewState, action);

      expect(result.manufacturers).not.toEqual(
        initialTreeViewState.manufacturers
      );
      expect(result.error).toEqual(initialTreeViewState.error);
    });

    it('load fail, should change the error', () => {
      const action = ESActions.LoadFail;
      const result = reducerTreeView(initialTreeViewState, action);

      expect(result.manufacturers).toEqual(initialTreeViewState.manufacturers);
      expect(result.error).not.toEqual(initialTreeViewState.error);
    });
  });

  describe('selectable properties', () => {
    it('unknown action and initial selecatble properties state, should return the initial state', () => {
      const action = {} as any;
      const result = reducerSelectableProperties(
        initialSelectablePropertiesState,
        action
      );

      expect(result).toBe(initialSelectablePropertiesState);
    });

    it('unknown action and undifined state, should return the initial state', () => {
      const action = {} as any;
      const result = reducerSelectableProperties(undefined, action);

      expect(result).toBe(initialSelectablePropertiesState);
    });

    it('load selectable properties content success, should have content', () => {
      const action = ESActions.loadSelectablePropertiesContentSuccess;
      const result = reducerSelectableProperties(
        initialSelectablePropertiesState,
        action
      );

      expect(result.selectablePropertiesContent).not.toBe(
        initialSelectablePropertiesState.selectablePropertiesContent
      );
      expect(result.selectablePropertiesHeader).toEqual(
        initialSelectablePropertiesState.selectablePropertiesHeader
      );
    });

    it('load selectable properties header success, should change the error', () => {
      const action = ESActions.loadSelectablePropertiesHeaderSuccess;
      const result = reducerSelectableProperties(
        initialSelectablePropertiesState,
        action
      );

      expect(result.selectablePropertiesContent).toEqual(
        initialSelectablePropertiesState.selectablePropertiesContent
      );
      expect(result.selectablePropertiesHeader).not.toBe(
        initialSelectablePropertiesState.selectablePropertiesHeader
      );
    });
  });

  describe('Selectors', () => {
    fit('getError() should return the errors', () => {
      const expectedError = 'test_error';
      const testTreeViewState: TreeViewState = {
        manufacturers: [],
        error: expectedError
      };

      const results = getError(testTreeViewState);
      expect(results).toBe(expectedError);
    });
  });
});
