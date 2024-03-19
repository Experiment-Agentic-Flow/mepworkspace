/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on } from '@ngrx/store';
import { GetVisibleInvisibleSystemsSuccess } from './system-manager-actions';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';

export const SystemManagerKey = 'SystemManager';

export interface SystemManagerState {
  visibleInvisibleSystems?: SystemInfo[];
}

export const initialSystemManagerState: SystemManagerState = {
  visibleInvisibleSystems: [],
};

export const SystemManagerReducer = createReducer(
  initialSystemManagerState,

  on(GetVisibleInvisibleSystemsSuccess, (state, action) => {
    return {
      ...state,
      visibleInvisibleSystems: action.visibleInvisibleSystems,
    };
  })
);
