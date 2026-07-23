/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as systemManagerReducer from './system-manager-reducer';
import { selectExportReturnCodes, selectVisibleInvisibleSystems } from './system-manager-selector';
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';
import { selectFileName } from '../import-schedule/import-schedule-selector';

describe('SystemManagerSelectors', () => {
  let store: MockStore<systemManagerReducer.SystemManagerState>;
  let state: systemManagerReducer.SystemManagerState;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideMockStore({
          initialState: {
            visibleInvisible: [
              { type: 'test', name: 'System 1', id: '1', inVisibility: 'false' },
              { type: 'test', name: 'System 2', id: '2', inVisibility: 'true' },
            ],
            returnCodeExport: SystemManagerExportReturnCodes.Success,
          },
        }),
      ],
    });

    store = TestBed.inject(MockStore);
    state = {
      visibleInvisibleSystems: [
        {
          unitType: 'test',
          name: 'System 1',
          id: '1',
          inVisibility: 'false',
          systemShape: 'test',
          isHangerEnabled: false,
          isClearance: false,
        },
        {
          unitType: 'test',
          name: 'System 2',
          id: '2',
          inVisibility: 'true',
          systemShape: 'test',
          isHangerEnabled: false,
          isClearance: false,
        },
      ],
      returnCodeExport: SystemManagerExportReturnCodes.Success,
    };
    store.setState(state);
  });

  it('should select the visibleInvisibleSystems', () => {
    const result = selectVisibleInvisibleSystems.projector(state);
    expect(result).toEqual(state.visibleInvisibleSystems);
  });

  it('should select the return code for export', () => {
    const result = selectExportReturnCodes.projector(state);
    expect(result).toEqual(state.returnCodeExport);
  });

  it('should select the file name', () => {
    const result = selectFileName.projector(state);
    expect(result).toEqual(state.fileName);
  });
});
