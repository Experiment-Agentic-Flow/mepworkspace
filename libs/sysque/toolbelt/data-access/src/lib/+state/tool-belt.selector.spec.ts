/*
 * Copyright © 2023 Trimble Inc. All rights reserved.
 */

import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as toolbeltReducer from './tool-belt.reducer';
import { toolGroupsData } from '../../../../../libs/sysque/toolbelt/data-access/src/lib/domain/data/tool-items.data';
import { filterForElectrical, selectElectricalToolBeltState, selectToolBeltItems } from './tool-belt.selector';

describe('toolbelt Selectors', () => {
  let store: MockStore<toolbeltReducer.ToolBeltState>;
  let state: toolbeltReducer.ToolBeltState;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        provideMockStore({
          initialState: {
            accordionGroups: toolGroupsData,
          },
        }),
      ],
    });

    store = TestBed.inject(MockStore);
    store.select((state) => state).subscribe((s) => (state = s));
  });

  it('should select the electrical toolbelt state', () => {
    const result = selectElectricalToolBeltState.projector(state);
    expect(result).toEqual(state);
  });

  it('selectGroups', () => {
    const result = selectToolBeltItems.projector(state);
    expect(result).toEqual(toolGroupsData);
  });
  
  it('test', ()=>{
    const result = filterForElectrical(toolGroupsData);
    expect(result).toEqual(toolGroupsData);
  })

});
