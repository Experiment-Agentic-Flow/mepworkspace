// Copyright (c) Trimble Inc. All rights reserved.
import {
  reducerFilters,
  initialFiltersState,
  FiltersState
} from './es-shell.reducer';
import * as ESActions from './es-shell.actions';

fdescribe('ESShell Reducer', () => {
  let createDrawings;

  beforeEach(() => {});

  describe('reducer filters', () => {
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

    it('change discipline action, should change the discipline', () => {
      const action = ESActions.changeDiscipline;
      const result = reducerFilters(undefined, action);

      // expect(result.discipline).toEqual(newDiscipline);
    });

    it('change fitting action, should change the fitting', () => {
      const action = ESActions.changeFitting;
      const result = reducerFilters(undefined, action);
    });

    //ESActions.changeProductLine

    //ESActions.InitiliazeTreeView
  });
});
