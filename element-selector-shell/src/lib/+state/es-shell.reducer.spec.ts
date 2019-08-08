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
import { using } from 'jasmine-test-cases';

fdescribe('ESShell Reducer', () => {
  beforeEach(() => {});

  describe('filters', () => {
    using
      .cases(initialFiltersState, undefined)
      .it('unknown action', testState => {
        const action = {} as any;
        const result = reducerFilters(testState, action);

        expect(result).toBe(initialFiltersState);
      });

    using
      .cases(
        [undefined, initialFiltersState.discipline],
        ['', initialFiltersState.discipline],
        ['test', 'test']
      )
      .it('change discipline', (testValue, expectedValue) => {
        const action = ESActions.changeDiscipline({
          newDiscipline: testValue
        });
        const result = reducerFilters(initialFiltersState, action);

        expect(result.discipline).toEqual(expectedValue);
        expect(result.fitting).toEqual(initialFiltersState.fitting);
        expect(result.selectedProductLine).toEqual(
          initialFiltersState.selectedProductLine
        );
      });

    using
      .cases(
        [undefined, initialFiltersState.fitting],
        ['', initialFiltersState.fitting],
        ['test', 'test']
      )
      .it('change fitting', (testValue, expectedValue) => {
        const action = ESActions.changeFitting({
          newFitting: testValue
        });
        const result = reducerFilters(initialFiltersState, action);

        expect(result.discipline).toEqual(initialFiltersState.discipline);
        expect(result.fitting).toEqual(expectedValue);
        expect(result.selectedProductLine).toEqual(
          initialFiltersState.selectedProductLine
        );
      });

    using
      .cases(
        [undefined, initialFiltersState.selectedProductLine],
        ['', initialFiltersState.selectedProductLine],
        ['test', 'test']
      )
      .it('change product line', (testValue, expectedValue) => {
        const action = ESActions.changeProductLine({
          newSelectedProductLine: testValue
        });
        const result = reducerFilters(initialFiltersState, action);

        expect(result.discipline).toEqual(initialFiltersState.discipline);
        expect(result.fitting).toEqual(initialFiltersState.fitting);
        expect(result.selectedProductLine).toEqual(expectedValue);
      });

    it('initialize tree view, should return the given state', () => {
      const action = ESActions.InitiliazeTreeView;
      const result = reducerFilters(initialFiltersState, action);

      expect(result).toEqual(initialFiltersState);
    });
  });

  describe('tree view', () => {
    using
      .cases(initialTreeViewState, undefined)
      .it('unknown action', testState => {
        const action = {} as any;
        const result = reducerTreeView(testState, action);

        expect(result).toBe(initialTreeViewState);
      });

    using
      .cases(
        [undefined, initialFiltersState.selectedProductLine],
        ['', initialFiltersState.selectedProductLine],
        ['test', 'test']
      )
      .it('load manufacturer', (testValue, expectedValue) => {
        const action = ESActions.loadManufacturersSuccess;
        //action.manufacturers =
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
    // it('getError() should return the errors', () => {
    //   const expectedError = 'test_error';
    //   const testTreeViewState: TreeViewState = {
    //     manufacturers: [],
    //     error: expectedError
    //   };
    //   const results = getError(testTreeViewState);
    //   expect(results).toBe(expectedError);
    // });
    // it('getSelectablePropertiesList() should return the errors', () => {
    //   const expectedError = 'test_error';
    //   const testTreeViewState: TreeViewState = {
    //     manufacturers: [],
    //     error: expectedError
    //   };
    //   const results = getError(testTreeViewState);
    //   expect(results).toBe(expectedError);
    // });
  });
});
