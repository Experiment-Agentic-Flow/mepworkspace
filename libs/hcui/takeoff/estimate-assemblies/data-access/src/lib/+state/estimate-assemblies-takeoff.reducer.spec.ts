import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as CoreTakeoffAction from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Action } from '@ngrx/store';
import cloneDeep from 'lodash/cloneDeep';
import { EstimateAssembliesTakeoffState, estimateAssembliesTakeoffReducer, initialState } from './estimate-assemblies-takeoff.reducer';

describe('EstimateAssembliesTakeoffReducer', () => {
  let state: EstimateAssembliesTakeoffState;

  beforeEach(() => {
    state = cloneDeep(initialState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action: Action = { type: 'unknown' };

      const result = estimateAssembliesTakeoffReducer(state, action);

      expect(result).toBe(state);
    });
  });

  describe('takeoffPanelCancelled', () => {
    it('should reset isDisplayTakeoffEstimateAssembliesPanel to false', () => {
      const result = estimateAssembliesTakeoffReducer(state, CoreTakeoffAction.panelCancelled());

      expect(result.isDisplayTakeoffEstimateAssembliesPanel).toEqual(false);
    });
  });

  describe('takeoffPanelClosed', () => {
    it('should reset isDisplayTakeoffEstimateAssembliesPanel to false', () => {
      const result = estimateAssembliesTakeoffReducer(state, CoreTakeoffAction.panelClosed());

      expect(result.isDisplayTakeoffEstimateAssembliesPanel).toEqual(false);
    });
  });
});

