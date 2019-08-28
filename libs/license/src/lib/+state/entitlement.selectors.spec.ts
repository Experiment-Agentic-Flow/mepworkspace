// import { entitlementQuery } from './entitlement.selectors';
// import { Entitlement } from '@hcworkspace/persist';

// describe('Entitlement Selectors', () => {
//   const ERROR_MSG = 'No Error Available';
//   const getEntitlementId = it => it['id'];

//   let storeState;

//   beforeEach(() => {
//     const createEntitlement = (id: string, name = '', sku: '', expiresDate: '', startDate: ''): Entitlement => ({
//       id,
//       name: name || `name-${id}`,
//       sku,
//       expiresDate,
//       startDate
//     });
//     storeState = {
//       entitlement: {
//         list: [
//           createEntitlement('PRODUCT-AAA', '','','',''),
//           createEntitlement('PRODUCT-BBB', '','','',''),
//           createEntitlement('PRODUCT-CCC', '','','','')
//         ],
//         selectedId: 'PRODUCT-BBB',
//         error: ERROR_MSG,
//         loaded: true
//       }
//     };
//   });

//   describe('Entitlement Selectors', () => {
//     it('getAllEntitlement() should return the list of Entitlement', () => {
//       const results = entitlementQuery.getAllEntitlement(storeState);
//       const selId = getEntitlementId(results[1]);

//       expect(results.length).toBe(3);
//       expect(selId).toBe('PRODUCT-BBB');
//     });

//     it('getSelectedEntitlement() should return the selected Entity', () => {
//       const result = entitlementQuery.getSelectedEntitlement(storeState);
//       const selId = getEntitlementId(result);

//       expect(selId).toBe('PRODUCT-BBB');
//     });

//     it("getLoaded() should return the current 'loaded' status", () => {
//       const result = entitlementQuery.getLoaded(storeState);

//       expect(result).toBe(true);
//     });

//     it("getError() should return the current 'error' storeState", () => {
//       const result = entitlementQuery.getError(storeState);

//       expect(result).toBe(ERROR_MSG);
//     });
//   });
// });
