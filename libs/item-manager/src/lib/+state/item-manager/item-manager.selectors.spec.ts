import { itemManagerQuery } from './item-manager.selectors';

describe('ItemManager Selectors', () => {

  it('should return the current child folders', () => {
    let storeState = { 
      itemManager: {
        childFolders: [{id: 'abc123', name: 'name', sortOrder: 1, parentId: null, isItemList: false}]
      }
    };
    const results = itemManagerQuery.getFolders(storeState);
    expect(results.length).toBe(1);
    expect(results[0]).toEqual(<any>{id: 'abc123', name: 'name', sortOrder: 1, parentId: null, isItemList: false});
  });

});
