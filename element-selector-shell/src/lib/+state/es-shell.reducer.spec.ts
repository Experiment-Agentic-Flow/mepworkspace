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
import { Manufacturer } from 'libs/shared/data-access-msds/src/lib/models/manufacturer';

fdescribe('ESShell Reducer', () => {
  beforeEach(() => {});

  using
    .cases(
      [
        // unknown action
        {} as any,
        initialFiltersState.discipline,
        initialFiltersState.fitting,
        initialFiltersState.selectedProductLine
      ],
      [
        // new discipline undefined
        ESActions.changeDiscipline({
          newDiscipline: undefined
        }),
        initialFiltersState.discipline,
        initialFiltersState.fitting,
        initialFiltersState.selectedProductLine
      ],
      [
        // new discipline empty
        ESActions.changeDiscipline({
          newDiscipline: ''
        }),
        initialFiltersState.discipline,
        initialFiltersState.fitting,
        initialFiltersState.selectedProductLine
      ],
      [
        // new discipline valid
        ESActions.changeDiscipline({
          newDiscipline: 'test'
        }),
        'test',
        initialFiltersState.fitting,
        initialFiltersState.selectedProductLine
      ],
      [
        // new fitting undefined
        ESActions.changeFitting({
          newFitting: undefined
        }),
        initialFiltersState.discipline,
        initialFiltersState.fitting,
        initialFiltersState.selectedProductLine
      ],
      [
        // new fitting empty
        ESActions.changeFitting({
          newFitting: ''
        }),
        initialFiltersState.discipline,
        initialFiltersState.fitting,
        initialFiltersState.selectedProductLine
      ],
      [
        // new fitting valid
        ESActions.changeFitting({
          newFitting: 'test'
        }),
        initialFiltersState.discipline,
        'test',
        initialFiltersState.selectedProductLine
      ],
      [
        // new product line undefined
        ESActions.changeProductLine({
          newSelectedProductLine: undefined
        }),
        initialFiltersState.discipline,
        initialFiltersState.fitting,
        initialFiltersState.selectedProductLine
      ],
      [
        // new product line empty
        ESActions.changeProductLine({
          newSelectedProductLine: ''
        }),
        initialFiltersState.discipline,
        initialFiltersState.fitting,
        initialFiltersState.selectedProductLine
      ],
      [
        // new product line valid
        ESActions.changeProductLine({
          newSelectedProductLine: 'test'
        }),
        initialFiltersState.discipline,
        initialFiltersState.fitting,
        'test'
      ],
      [
        // initiaize tree view
        ESActions.InitiliazeTreeView,
        initialFiltersState.discipline,
        initialFiltersState.fitting,
        initialFiltersState.selectedProductLine
      ]
    )
    .it(
      'filters',
      (action, expectedDiscipline, expectedFitting, expectedProductLine) => {
        const result = reducerFilters(initialFiltersState, action);

        expect(result.discipline).toEqual(expectedDiscipline);
        expect(result.fitting).toEqual(expectedFitting);
        expect(result.selectedProductLine).toEqual(expectedProductLine);
      }
    );

  using
    .cases(
      [
        // unknown
        {} as any,
        initialTreeViewState.manufacturers,
        initialTreeViewState.error
      ],
      [
        // undefined manufacturer
        ESActions.loadManufacturersSuccess({
          manufacturers: undefined
        }),
        initialTreeViewState.manufacturers,
        initialTreeViewState.error
      ],
      [
        // load manufacturer succedded
        ESActions.loadManufacturersSuccess({
          manufacturers: [{ id: '', name: '', productLineList: [] }]
        }),
        { id: '', name: '', productLineList: [] },
        initialTreeViewState.error
      ],
      [
        // load fail
        ESActions.LoadFail({
          newError: 'testError'
        }),
        initialTreeViewState.manufacturers,
        'testError'
      ]
    )
    .fit('tree view', (action, expectedManufacturers, expectedError) => {
      const result = reducerTreeView(initialTreeViewState, action);

      expect(result.manufacturers).toEqual(expectedManufacturers);
      expect(result.error).toEqual(expectedError);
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
