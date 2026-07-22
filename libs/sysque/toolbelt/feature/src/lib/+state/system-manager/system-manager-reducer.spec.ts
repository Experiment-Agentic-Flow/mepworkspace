/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';
import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';
import {
  BrowseClickSuccess,
  GetReturnCodeAfterExportSuccess,
  GetVisibleInvisibleSystemsSuccess,
} from './system-manager-actions';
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

  it('should update returnCodeExport when GetReturnCodeAfterExportSuccess action is dispatched', () => {
    const initialState = {
      returnCodeExport: null,
    };

    const returnCodeExport = SystemManagerExportReturnCodes.Success;
    const action = GetReturnCodeAfterExportSuccess({ returnCodeExport });
    const state = SystemManagerReducer(initialState, action);

    expect(state.returnCodeExport).toEqual(returnCodeExport);
  });

  it('should update fileName when BrowseClickSuccess action is dispatched', () => {
    const initialState = {
      fileName: null,
    };

    const fileName = 'file-name';
    const action = BrowseClickSuccess({ response: fileName });
    const state = SystemManagerReducer(initialState, action);

    expect(state.fileName).toEqual(fileName);
  });
});
