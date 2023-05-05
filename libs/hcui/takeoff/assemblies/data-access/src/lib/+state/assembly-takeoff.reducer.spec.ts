import { Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import { assemblyTakeoffReducer, AssemblyTakeoffState, initialState } from './assembly-takeoff.reducer';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';

describe('AssemblyTakeoffReducer', () => {
  let state: AssemblyTakeoffState;

  beforeEach(() => {
    state = cloneDeep(initialState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action: Action = { type: 'unknown' };

      const result = assemblyTakeoffReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('contentSelected', () => {
    it('should set the catalog the current content being taken off originates from', () => {
      const contentCatalog = 'catalog';
      const result = assemblyTakeoffReducer(
        state,
        AssemblyTakeoffAction.contentSelected({ catalog: contentCatalog, itemId: '' })
      );

      expect(result.contentCatalog).toEqual(contentCatalog);
    });
  });

  describe('assemblyDetailsLoaded', () => {
    it('should set the assembly type', () => {
      const result = assemblyTakeoffReducer(
        state,
        AssemblyTakeoffAction.assemblyDetailsLoaded({ details: { assemblyType: AssemblyType.LengthAndCount, assemblyItems: <any>[] } })
      );
      expect(result.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });
  });
});
