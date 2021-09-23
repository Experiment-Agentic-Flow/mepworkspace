// import { OrchestrationEntity } from './orchestration.models';
// import * as OrchestrationActions from './orchestration.actions';
// import { State, initialState, reducer } from './orchestration.reducer';

// describe('Orchestration Reducer', () => {
//   const createOrchestrationEntity = (id: string, name = '') =>
//     ({
//       id,
//       name: name || `name-${id}`,
//     } as OrchestrationEntity);

//   beforeEach(() => {});

//   describe('valid Orchestration actions', () => {
//     it('loadOrchestrationSuccess should return set the list of known Orchestration', () => {
//       const orchestration = [createOrchestrationEntity('PRODUCT-AAA'), createOrchestrationEntity('PRODUCT-zzz')];
//       const action = OrchestrationActions.loadOrchestrationSuccess({ orchestration });

//       const result: State = reducer(initialState, action);

//       expect(result.loaded).toBe(true);
//       expect(result.ids.length).toBe(2);
//     });
//   });

//   describe('unknown action', () => {
//     it('should return the previous state', () => {
//       const action = {} as any;

//       const result = reducer(initialState, action);

//       expect(result).toBe(initialState);
//     });
//   });
// });
