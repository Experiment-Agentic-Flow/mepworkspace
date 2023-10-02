// /*
//  * Copyright © 2023 Trimble Inc. All rights reserved.
//  */

// import { TestBed } from '@angular/core/testing';
// import { MockStore, provideMockStore } from '@ngrx/store/testing';
// import * as toolbeltReducer from './tool-belt.reducer';
// import {  selectElectricalToolBeltState, selectSystemDef, selectToolBeltItems } from './tool-belt.selector';
// import { toolGroupsData } from '../domain/data/tool-items.data';

// describe('toolbelt Selectors', () => {
//   let store: MockStore<toolbeltReducer.ToolBeltState>;
//   let state: toolbeltReducer.ToolBeltState;

//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       imports: [],
//       providers: [
//         provideMockStore({
//           initialState: {
//             accordionGroups: toolGroupsData,
//             systemDef: [],
//             hangerSpecifications: [],
//             sysquePopup: null,
            
//           },
//         }),
//       ],
//     });

//     store = TestBed.inject(MockStore);
//     store.select((state) => state).subscribe((s) => (state = s));
//   });

//   it('should select the electrical toolbelt state', () => {
//     const result = selectElectricalToolBeltState.projector(state);
//     expect(result).toEqual(state);
//   });

//   it('selectGroups', () => {
//     const result = selectToolBeltItems.projector(state);
//     expect(result).toEqual(toolGroupsData);
//   });
  



// });


import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as toolbeltReducer from './tool-belt.reducer';
import { selectElectricalToolBeltState, selectHangerSpecifications, selectSysquePopup, selectSystemDef, selectToolBeltItems } from './tool-belt.selector';
import { toolGroupsData } from '../../../../data-access/src/lib/domain/data/tool-items.data';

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
            systemDef: [],
            hangerSpecifications: [],
            sysquePopup: undefined,
          },
        }),
      ],
    });

    store = TestBed.inject(MockStore);
    store.select((state: any) => state).subscribe((s) => (state = s));
  });

  it('should select the electrical toolbelt state', () => {
    const result = selectElectricalToolBeltState.projector(state);
    expect(result).toEqual(state);
  });

  it('should select the electrical toolbelt items', () => {
    const result = selectToolBeltItems.projector(state);
    expect(result).toEqual(toolGroupsData.filter(s=>s.apps.includes('Electrical')));
  });

  it('should select the system definition', () => {
    const result = selectSystemDef.projector(state);
    expect(result).toEqual([]);
  });

  it('should select the selectHangerSpecifications', () => {
    const result = selectHangerSpecifications.projector(state);
    expect(result).toEqual([]);
  });

  it('should select the selectSysquePopup', () => {
    const result = selectSysquePopup.projector(state);
    expect(result).toEqual(undefined);
  });
});