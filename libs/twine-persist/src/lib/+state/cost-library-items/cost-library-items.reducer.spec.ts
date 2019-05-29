// import { CostLibraryItemsLoaded } from './cost-library-items.actions';
// import { CostLibraryItemsState, ItemEntity, itemsInitialState , costLibraryItemsReducer } from './cost-library-items.reducer';

// describe('CostLibraryItems Reducer', () => {
//   const getCostLibraryItemsId = it => it['id'];
//   let createCostLibraryItems;

//   beforeEach(() => {
//     createCostLibraryItems = (id: string, name = ''): ItemEntity => ({
//       id,
//       name: name || `name-${id}`
//     });
//   });

//   describe('valid CostLibraryItems actions ', () => {
//     it('should return set the list of known CostLibraryItems', () => {
//       const costLibraryItemss = [createCostLibraryItems('PRODUCT-AAA'), createCostLibraryItems('PRODUCT-zzz')];
//       const action = new CostLibraryItemsLoaded(costLibraryItemss);
//       const result: CostLibraryItemsState = costLibraryItemsReducer(itemsInitialState, action);
//       const selId: string = getCostLibraryItemsId(result.list[1]);

//       expect(result.loaded).toBe(true);
//       expect(result.list.length).toBe(2);
//       expect(selId).toBe('PRODUCT-zzz');
//     });
//   });

//   describe('unknown action', () => {
//     it('should return the initial state', () => {
//       const action = {} as any;
//       const result = costLibraryItemsReducer(itemsInitialState, action);

//       expect(result).toBe(itemsInitialState);
//     });
//   });
// });
