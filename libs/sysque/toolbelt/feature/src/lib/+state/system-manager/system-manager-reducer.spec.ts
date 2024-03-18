/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';
import { DisplayUnit } from '../../models/annotation-settings';
import { GetDisplayUnitsSuccess, GetVisibleInvisibleSystemsSuccess } from './system-manager-actions';
import { SystemManagerReducer, SystemManagerState, initialSystemManagerState } from './system-manager-reducer';

describe('SystemManagerReducer', () => {
  let state: SystemManagerState;

  beforeEach(() => {
    state = initialSystemManagerState;
  });

  it('should update visibleInvisibleSystems when GetVisibleInvisibleSystemsSuccess action is dispatched', () => {
    const initialState = {
      visibleInvisibleSystems: null,
      displayUnits: DisplayUnit.Imperial
    };

    const visibleInvisibleSystems: SystemInfo[] = [];
    const action = GetVisibleInvisibleSystemsSuccess({ visibleInvisibleSystems });
    const state = SystemManagerReducer(initialState, action);

    expect(state.visibleInvisibleSystems).toEqual(visibleInvisibleSystems);
  });

  it('should update displayUnits on GetDisplayUnitsSuccess action', () => {
    const initialState = {
      visibleInvisibleSystems: null,
      displayUnits: DisplayUnit.Metric
    };
    const action = GetDisplayUnitsSuccess({ response: DisplayUnit.Metric });
    const expectedState: SystemManagerState = {
      ...initialState,
         displayUnits: DisplayUnit.Metric,
      };
         const result = SystemManagerReducer(initialState, action);
         expect(result).toEqual(expectedState);
 });
});
