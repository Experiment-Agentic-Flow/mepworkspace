// import { OrchestrationEntity } from './orchestration.models';
// import { State, orchestrationAdapter, initialState } from './orchestration.reducer';
// import * as OrchestrationSelectors from './orchestration.selectors';

// describe('Orchestration Selectors', () => {
//   const ERROR_MSG = 'No Error Available';
//   const getOrchestrationId = (it) => it['id'];
//   const createOrchestrationEntity = (id: string, name = '') =>
//     ({
//       id,
//       name: name || `name-${id}`,
//     } as OrchestrationEntity);

//   let state;

//   beforeEach(() => {
//     state = {
//       orchestration: orchestrationAdapter.setAll(
//         [
//           createOrchestrationEntity('PRODUCT-AAA'),
//           createOrchestrationEntity('PRODUCT-BBB'),
//           createOrchestrationEntity('PRODUCT-CCC'),
//         ],
//         {
//           ...initialState,
//           selectedId: 'PRODUCT-BBB',
//           error: ERROR_MSG,
//           loaded: true,
//         }
//       ),
//     };
//   });

//   describe('Orchestration Selectors', () => {
//     it('getAllOrchestration() should return the list of Orchestration', () => {
//       const results = OrchestrationSelectors.getAllOrchestration(state);
//       const selId = getOrchestrationId(results[1]);

//       expect(results.length).toBe(3);
//       expect(selId).toBe('PRODUCT-BBB');
//     });

//     it('getSelected() should return the selected Entity', () => {
//       const result = OrchestrationSelectors.getSelected(state);
//       const selId = getOrchestrationId(result);

//       expect(selId).toBe('PRODUCT-BBB');
//     });

//     it("getOrchestrationLoaded() should return the current 'loaded' status", () => {
//       const result = OrchestrationSelectors.getOrchestrationLoaded(state);

//       expect(result).toBe(true);
//     });

//     it("getOrchestrationError() should return the current 'error' state", () => {
//       const result = OrchestrationSelectors.getOrchestrationError(state);

//       expect(result).toBe(ERROR_MSG);
//     });
//   });
// });
