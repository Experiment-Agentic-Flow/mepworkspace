/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on } from '@ngrx/store';
import { GetReturnCodeAfterExportSuccess, GetVisibleInvisibleSystemsSuccess } from './system-manager-actions';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';

export const SystemManagerKey = 'SystemManager';

export interface SystemManagerState {
  visibleInvisibleSystems?: SystemInfo[];
  returnCodeExport?: SystemManagerExportReturnCodes;
}

export const initialSystemManagerState: SystemManagerState = {
  visibleInvisibleSystems: [],
  returnCodeExport: SystemManagerExportReturnCodes.Success
};

export const SystemManagerReducer = createReducer(
  initialSystemManagerState,

  on(GetVisibleInvisibleSystemsSuccess, (state, action) => {
    return {
      ...state,
      visibleInvisibleSystems: action.visibleInvisibleSystems
    };
  }),

  on(GetReturnCodeAfterExportSuccess, (state, action) => {
    return {
      ...state,
      returnCodeExport: action.returnCodeExport
    };
  })
);
