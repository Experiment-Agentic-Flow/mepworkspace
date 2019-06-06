// import { EntitlementLoaded } from './entitlement.actions';
// import {
//   EntitlementState,
//   initialState,
//   entitlementReducer
// } from './entitlement.reducer';
// import { Entitlement } from '@hcworkspace/persist';

// describe('Entitlement Reducer', () => {
//   const getEntitlementId = it => it['id'];
//   let createEntitlement;

//   beforeEach(() => {
//     createEntitlement = (id: string, name = '', sku: '', expiresDate: '', startDate: ''): Entitlement => ({
//       id,
//       name: name || `name-${id}`,
//       sku,
//       expiresDate,
//       startDate
//     });
//   });

//   describe('valid Entitlement actions ', () => {
//     it('should return set the list of known Entitlement', () => {
//       const entitlements = [
//         createEntitlement('PRODUCT-AAA'),
//         createEntitlement('PRODUCT-zzz')
//       ];
//       const action = new EntitlementLoaded(entitlements);
//       const result: EntitlementState = entitlementReducer(initialState, action);
//       const selId: string = getEntitlementId(result.list[1]);

//       expect(result.loaded).toBe(true);
//       expect(result.list.length).toBe(2);
//       expect(selId).toBe('PRODUCT-zzz');
//     });
//   });

//   describe('unknown action', () => {
//     it('should return the initial state', () => {
//       const action = {} as any;
//       const result = entitlementReducer(initialState, action);

//       expect(result).toBe(initialState);
//     });
//   });
// });
