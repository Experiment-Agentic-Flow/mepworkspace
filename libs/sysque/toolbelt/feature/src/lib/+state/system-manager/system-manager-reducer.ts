/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on } from '@ngrx/store';
import { GetDisplayUnitsSuccess, GetVisibleInvisibleSystemsSuccess } from './system-manager-actions';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { DisplayUnit } from '../../models/annotation-settings';


export const SystemManagerKey = 'SystemManager';

export interface SystemManagerState {
  visibleInvisibleSystems?: SystemInfo[];
  displayUnits: DisplayUnit;
}

export const initialSystemManagerState: SystemManagerState = {
  visibleInvisibleSystems: [],
  displayUnits: 1,
};

export const SystemManagerReducer = createReducer(
  initialSystemManagerState,

  on(GetVisibleInvisibleSystemsSuccess, (state, action) => {
    return {
      ...state,
      visibleInvisibleSystems: action.visibleInvisibleSystems,
    };
  }),

  on(GetDisplayUnitsSuccess, (state, action) => ({
    ...state,
    displayUnits: action.response,
  })),
);
