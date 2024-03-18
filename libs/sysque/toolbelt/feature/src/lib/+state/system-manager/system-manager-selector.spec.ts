/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as systemManagerReducer from './system-manager-reducer';
import { selectDisplayUnits, selectVisibleInvisibleSystems } from './system-manager-selector';
import { DisplayUnit } from '../../models/annotation-settings';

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
          },
        }),
      ],
    });

    store = TestBed.inject(MockStore);
    state = {
      visibleInvisibleSystems: [
        { type: 'test', name: 'System 1', id: '1', inVisibility: 'false' },
        { type: 'test', name: 'System 2', id: '2', inVisibility: 'true' },
      ],
      displayUnits: DisplayUnit.Metric
    };
    store.setState(state);
  });

  it('should select the visibleInvisibleSystems', () => {
    const result = selectVisibleInvisibleSystems.projector(state);
    expect(result).toEqual(state.visibleInvisibleSystems);
  });

  it('should select the feature state', () => {
    const result = selectDisplayUnits.projector(state);

    expect(result).toEqual(DisplayUnit.Metric);
  });
});
