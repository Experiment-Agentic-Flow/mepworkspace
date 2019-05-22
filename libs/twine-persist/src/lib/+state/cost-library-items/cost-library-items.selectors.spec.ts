// import { ItemEntity, CostLibraryItemsState } from './cost-library-items.reducer';
// import { costLibraryItemsQuery } from './cost-library-items.selectors';

// describe('CostLibraryItems Selectors', () => {
//   const ERROR_MSG = 'No Error Available';
//   const getCostLibraryItemsId = it => it['id'];

//   let storeState;

//   beforeEach(() => {
//     const createCostLibraryItems = (id: string, name = ''): ItemEntity => ({
//       id,
//       name: name || `name-${id}`
//     });
//     storeState = {
//       costLibraryItems: {
//         list: [
//           createCostLibraryItems('PRODUCT-AAA'),
//           createCostLibraryItems('PRODUCT-BBB'),
//           createCostLibraryItems('PRODUCT-CCC')
//         ],
//         selectedId: 'PRODUCT-BBB',
//         error: ERROR_MSG,
//         loaded: true
//       }
//     };
//   });

//   describe('CostLibraryItems Selectors', () => {
//     it('getAllCostLibraryItems() should return the list of CostLibraryItems', () => {
//       const results = costLibraryItemsQuery.getAllCostLibraryItems(storeState);
//       const selId = getCostLibraryItemsId(results[1]);

//       expect(results.length).toBe(3);
//       expect(selId).toBe('PRODUCT-BBB');
//     });

//     it('getSelectedCostLibraryItems() should return the selected Entity', () => {
//       const result = costLibraryItemsQuery.getSelectedCostLibraryItems(storeState);
//       const selId = getCostLibraryItemsId(result);

//       expect(selId).toBe('PRODUCT-BBB');
//     });

//     it("getLoaded() should return the current 'loaded' status", () => {
//       const result = costLibraryItemsQuery.getLoaded(storeState);

//       expect(result).toBe(true);
//     });

//     it("getError() should return the current 'error' storeState", () => {
//       const result = costLibraryItemsQuery.getError(storeState);

//       expect(result).toBe(ERROR_MSG);
//     });
//   });
// });
