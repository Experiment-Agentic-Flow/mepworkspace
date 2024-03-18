/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';
import { GetVisibleInvisibleSystemsSuccess } from './system-manager-actions';
import { SystemManagerReducer, SystemManagerState, initialSystemManagerState } from './system-manager-reducer';

describe('SystemManagerReducer', () => {
  let state: SystemManagerState;

  beforeEach(() => {
    state = initialSystemManagerState;
  });

  it('should update visibleInvisibleSystems when GetVisibleInvisibleSystemsSuccess action is dispatched', () => {
    const initialState = {
      visibleInvisibleSystems: null,
    };

    const visibleInvisibleSystems: SystemInfo[] = [];
    const action = GetVisibleInvisibleSystemsSuccess({ visibleInvisibleSystems });
    const state = SystemManagerReducer(initialState, action);

    expect(state.visibleInvisibleSystems).toEqual(visibleInvisibleSystems);
  });
});
