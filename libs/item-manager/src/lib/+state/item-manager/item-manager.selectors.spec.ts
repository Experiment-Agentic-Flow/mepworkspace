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

  it('should return the breadcrumbs', () => {
    let storeState = {
      itemManager: {
       breadCrumbs: [{name: "bread1", path: "mockpath1"},{name: "bread2", path: "mockpath2"} ]
      }
    };

    const results = itemManagerQuery.getBreadcrumbs(storeState);   
    expect(results.length).toBe(2);
    expect(results[0]).toEqual(<any> {name: "bread1", path: "mockpath1"});
    expect(results[1]).toEqual(<any> {name: "bread2", path: "mockpath2"}); 
  });

  it('should return the header', () => {
    let storeState = {
      itemManager: {  
        header: "Mock Header"
      }
    };
    const results = itemManagerQuery.getHeader(storeState);    
    expect(results).toEqual("Mock Header");
  });

  it('should return takeofflistsLoaded', () => {
    let storeState = {
      itemManager: {  
        takeoffListsLoaded: true
      }
    };
    const results = itemManagerQuery.getTakeoffListsLoaded(storeState);    
    expect(results).toEqual(true);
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
    expect(results[0]).toEqual(<any>  { id: '1001', name: 'List1' });
    expect(results[1]).toEqual(<any>  { id: '1002', name: 'List2' });
    expect(results[2]).toEqual(<any>  { id: '1003', name: 'List3' });
  })
});
