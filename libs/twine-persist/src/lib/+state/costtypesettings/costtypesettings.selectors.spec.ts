// import { CosttypeSettings, CosttypesettingsState } from './costtypesettings.reducer';
// import { costtypesettingsQuery } from './costtypesettings.selectors';

// describe('Costtypesettings Selectors', () => {
//   const ERROR_MSG = 'No Error Available';
//   const getCosttypesettingsId = it => it['id'];

//   let storeState;

//   beforeEach(() => {
//     const createCosttypesettings = (id: string, name = ''): CosttypeSettings => ({
//       id,
//       name: name || `name-${id}`
//     });
//     storeState = {
//       costtypesettings: {
//         list: [
//           createCosttypesettings('PRODUCT-AAA'),
//           createCosttypesettings('PRODUCT-BBB'),
//           createCosttypesettings('PRODUCT-CCC')
//         ],
//         selectedId: 'PRODUCT-BBB',
//         error: ERROR_MSG,
//         loaded: true
//       }
//     };
//   });

//   describe('Costtypesettings Selectors', () => {
//     it('getAllCosttypesettings() should return the list of Costtypesettings', () => {
//       const results = costtypesettingsQuery.getAllCosttypesettings(storeState);
//       const selId = getCosttypesettingsId(results[1]);

//       expect(results.length).toBe(3);
//       expect(selId).toBe('PRODUCT-BBB');
//     });

//     it('getSelectedCosttypesettings() should return the selected Entity', () => {
//       const result = costtypesettingsQuery.getSelectedCosttypesettings(storeState);
//       const selId = getCosttypesettingsId(result);

//       expect(selId).toBe('PRODUCT-BBB');
//     });

//     it("getLoaded() should return the current 'loaded' status", () => {
//       const result = costtypesettingsQuery.getLoaded(storeState);

//       expect(result).toBe(true);
//     });

//     it("getError() should return the current 'error' storeState", () => {
//       const result = costtypesettingsQuery.getError(storeState);

//       expect(result).toBe(ERROR_MSG);
//     });
//   });
// });
