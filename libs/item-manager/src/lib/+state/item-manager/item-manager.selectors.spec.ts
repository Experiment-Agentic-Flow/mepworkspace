import {TakeoffList} from '../../models/takeoff-list.model';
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

  it('should return the takeoff lists', () => {
    let storeState = {
      itemManager: {
        takeoffLists : [
          {
            id: '1001',
            name: 'List1'
          },
          {
            id: '1002',
            name: 'List2'
          },
          {
            id: '1003',
            name: 'List3'
          }
        ]
      }
    };

    const results = itemManagerQuery.getTakeoffLists(storeState);
    expect(results.length).toBe(3);
    expect(results[0]).toEqual(<TakeoffList> { id: '1001', name: 'List1' });
    expect(results[1]).toEqual(<TakeoffList> { id: '1002', name: 'List2' });
    expect(results[2]).toEqual(<TakeoffList> { id: '1003', name: 'List3' });
  })
});
