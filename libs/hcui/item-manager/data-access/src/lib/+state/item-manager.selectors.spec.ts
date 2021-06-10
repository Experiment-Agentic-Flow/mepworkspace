import { QuantityIs } from '@hcworkspace/data-models/estimate-models';
import { itemManagerQuery } from './item-manager.selectors';
import { ItemManagerObject, PartViewModel } from '../models/item-manager.model';
import { ActiveArea } from '../models/active-area';
import { AreaType } from '../models/area-type';

describe('ItemManager Selectors', () => {

  it('should return the current child folders', () => {
    const storeState = {
      itemManager: {
        childFolders: [{id: 'abc123', name: 'name', sortOrder: 1, parentId: null, isItemList: false}]
      }
    };
    const results = itemManagerQuery.getFolders(storeState);
    expect(results.length).toBe(1);
    expect(results[0]).toEqual(<any>{id: 'abc123', name: 'name', sortOrder: 1, parentId: null, isItemList: false});
  });

  it('should return the breadcrumbs', () => {
    const storeState = {
      itemManager: {
       breadCrumbs: [{name: "bread1", path: "mockpath1"},{name: "bread2", path: "mockpath2"} ]
      }
    };

    const results = itemManagerQuery.getBreadcrumbs(storeState);
    expect(results.length).toBe(2);
    expect(results[0]).toEqual(<any> {name: "bread1", path: "mockpath1"});
    expect(results[1]).toEqual(<any> {name: "bread2", path: "mockpath2"});
  });

  it('should return the toolbarItems', () => {
    const storeState = {
      itemManager: {
       toolbarItems: [{text: "test1"},{text: "test2"} ]
      }
    };

    const results = itemManagerQuery.getToolbarItems(storeState);
    expect(results.length).toBe(2);
    expect(results[0]).toEqual(<any> {text: "test1"});
    expect(results[1]).toEqual(<any> {text: "test2"});
  });

  it('should return the header', () => {
    const storeState = {
      itemManager: {
        header: "Mock Header"
      }
    };
    const results = itemManagerQuery.getHeader(storeState);
    expect(results).toEqual("Mock Header");
  });

  it('should return favoriteListsLoaded', () => {
    const storeState = {
      itemManager: {
        favoriteListsLoaded: true
      }
    };
    const results = itemManagerQuery.getFavoriteListsLoaded(storeState);
    expect(results).toEqual(true);
  });

  it('should return the favorite lists', () => {
    const storeState = {
      itemManager: {
        favoriteLists : [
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

    const results = itemManagerQuery.getFavoriteLists(storeState);
    expect(results.length).toBe(3);
    expect(results[0]).toEqual(<any>  { id: '1001', name: 'List1' });
    expect(results[1]).toEqual(<any>  { id: '1002', name: 'List2' });
    expect(results[2]).toEqual(<any>  { id: '1003', name: 'List3' });
  });

  it('should return state id', () => {
    const storeState = {
      itemManager: {
        id: "id"
      }
    };
    const results = itemManagerQuery.getId(storeState);
    expect(results).toEqual("id");
  });

  it('should return selected item', () => {
    const storeState = {
      itemManager: {
        partList: [
          {
            id:'123',
            description: 'PartName'
          }
        ],
        selectedItemId: "abc123",
        childFolders: [{id: 'abc123', name: 'name', sortOrder: 1, parentId: null, isItemList: false}],
        parentFolders: [{id: '123abc', name: 'name2', sortOrder: 1, parentId: null, isItemList: false}]
      }
    };
    const result = itemManagerQuery.getSelectedItem(storeState);
    expect(result).toEqual(<any>{id: 'abc123', name: 'name', sortOrder: 1, parentId: null, isItemList: false});
  });

  it('should return the active area', () => {
    let mockActiveArea = <ActiveArea>{
      id: "Active Area",
      isItemList: false,
      type: AreaType.ItemLibrary
    };

    const storeState = {
      itemManager: {
        activeArea: mockActiveArea
      }
    };
    const results = itemManagerQuery.getActiveArea(storeState);
    expect(results).toEqual(mockActiveArea);
  });

  it('should return the parent folders', () => {
    let mockParentFolders = [
      <ItemManagerObject>{
        id: "folder1",
        name: "name1",
        childFolders:[],
        parentFolders: [],
        isItemList: false
      },
      <ItemManagerObject>{
        id: "folder2",
        name: "name2",
        childFolders:[],
        parentFolders: [],
        isItemList: false
      },
      <ItemManagerObject>{
        id: "folder3",
        name: "name3",
        childFolders:[],
        parentFolders: [],
        isItemList: false
      }
    ];

    const storeState = {
      itemManager: {
        parentFolders: mockParentFolders
      }
    };
    const results = itemManagerQuery.getParentFolders(storeState);
    expect(results).toEqual(mockParentFolders);
  });

  it('should return the current folder info object', () => {
    const expected = <ItemManagerObject>{
      id: "Current Folder Id",
      name: "Current Folder",
      childFolders: [],
      parentFolders: [],
      isItemList: false,
      partList: []
    }
    const storeState = { itemManager: expected };

    const results = itemManagerQuery.getCurrentFolderInfo(storeState);

    expect(results).toEqual(expected);
  });

  it('should return part list', () => {
    let mockPartList = [
      <PartViewModel>{

        name: "partName1",
        material: "mat",
        itemType: "pipe",
        jointType: "",
        size: "",
        manufacturer: "",
        context: "",
        catalog: "",
        estimateId: "",
        version: "",
        id: 'id',
        parentId: "parentId",
        labor: 0,
        price: 0,
        pricePer: "0",
        quantityIs: QuantityIs.CountBased,
        quantityPerUnit: 0,
        sizes: [],
        description: 'name',
        sizeString: 'size',

      },
      <PartViewModel>{
        id: "partId2",
        name: "partName2",
        material: "mat2",
        itemType: "hub",
        jointType: "",
        size: "",
        manufacturer: "",
        costs: [],
        trimbleLabor: 42,
        mcaaLabor: 42,
        quantityType: "",
        context: "",
        catalog: "",
        estimateId: "",
        version: "",
        parentId: "parentId",
        labor: 0,
        price: 0,
        pricePer: "0",
        quantityIs: QuantityIs.CountBased,
        quantityPerUnit: 0,
        sizes: [],
        description: 'name',
        sizeString: 'size',
      }
    ]

    const storeState = {
      itemManager: {
        partList: mockPartList
      }
    };
    const results = itemManagerQuery.getPartList(storeState);
    expect(results).toEqual(mockPartList);
  });

  it('should return selected item id', () => {
    const storeState = {
      itemManager: {
        selectedItemId: "Selected Item Id"
      }
    };
    const results = itemManagerQuery.getSelectedItemId(storeState);
    expect(results).toEqual("Selected Item Id");
  });

  it('should return selected part name', () => {
    const storeState = {
      itemManager: {
        partList: [
          {
            id:'123',
            description: 'PartName'
          }
        ],
        selectedItemId: "123",

      }
    };
    const result = itemManagerQuery.getSelectedPartName(storeState);
    expect(result).toEqual('PartName');
  });

  it('should return blank if no selected part name', () => {
    const storeState = {
      itemManager: {
        partList: [
          {
            id:'123'
          }
        ],
        selectedItemId: "123",

      }
    };
    const result = itemManagerQuery.getSelectedPartName(storeState);
    expect(result).toEqual('');
  });

  it('should return blank if no selected part', () => {
    const storeState = {
      itemManager: {
        partList: [
          {
            id:'123'
          }
        ],
        selectedItemId: "none",

      }
    };
    const result = itemManagerQuery.getSelectedPartName(storeState);
    expect(result).toEqual('');
  });

  it('should return selected item name', () => {
    const storeState = {
      itemManager: {
        partList: [
          {
            id:'123',
            description: 'PartName'
          }
        ],
        selectedItemId: "abc123",
        childFolders: [{id: 'abc123', name: 'name', sortOrder: 1, parentId: null, isItemList: false}],
        parentFolders: [{id: '123abc', name: 'name2', sortOrder: 1, parentId: null, isItemList: false}]
      }
    };
    const result = itemManagerQuery.getSelectedItemName(storeState);
    expect(result).toEqual('name');
  });

  it('should return blank if no selected item', () => {
    const storeState = {
      itemManager: {
        partList: [
          {
            id:'123',
            description: 'PartName'
          }
        ],
        selectedItemId: "none",
        childFolders: [{id: 'abc123', sortOrder: 1, parentId: null, isItemList: false}],
        parentFolders: [{id: '123abc', name: 'name2', sortOrder: 1, parentId: null, isItemList: false}]
      }
    };
    const result = itemManagerQuery.getSelectedItemName(storeState);
    expect(result).toEqual('');
  });

  it('should return selected item is item list', () => {
    const storeState = {
      itemManager: {
        partList: [
          {
            id:'123',
            description: 'PartName'
          }
        ],
        selectedItemId: "abc123",
        childFolders: [{id: 'abc123', name: 'name', sortOrder: 1, parentId: null, isItemList: true}],
        parentFolders: [{id: '123abc', name: 'name2', sortOrder: 1, parentId: null, isItemList: false}]
      }
    };
    const result = itemManagerQuery.getSelectedIsItemList(storeState);
    expect(result).toEqual(true);
  });

  it('should return selected item is not item list', () => {
    const storeState = {
      itemManager: {
        partList: [
          {
            id:'123',
            description: 'PartName'
          }
        ],
        selectedItemId: "abc123",
        childFolders: [{id: 'abc123', name: 'name', sortOrder: 1, parentId: null, isItemList: false}],
        parentFolders: [{id: '123abc', name: 'name2', sortOrder: 1, parentId: null, isItemList: false}]
      }
    };
    const result = itemManagerQuery.getSelectedIsItemList(storeState);
    expect(result).toEqual(false);
  });

  it('should return false if selected item cannot be found', () => {
    const storeState = {
      itemManager: {
        partList: [
          {
            id:'123',
            description: 'PartName'
          }
        ],
        selectedItemId: "none",
        childFolders: [{id: 'abc123', name: 'name', sortOrder: 1, parentId: null, isItemList: false}],
        parentFolders: [{id: '123abc', name: 'name2', sortOrder: 1, parentId: null, isItemList: false}]
      }
    };
    const result = itemManagerQuery.getSelectedIsItemList(storeState);
    expect(result).toEqual(false);
  });

  it('should return the Cached CreateCustomItem Data from an array of items based on the currently selected item', () => {
    const storeState = {
      itemManager: {
        activeArea: {
          id: "selecteditem123"
        },
        createCustomItemFormState: [
          {
            itemListId: "notselected123",
            formState: {
              description: "Not selected"
            }
          },
          {
            itemListId: "selecteditem123",
            formState: {
              description: "selected description"
            }
          }
        ]
      }
    };
    const result = itemManagerQuery.getCachedCreateCustomItemData(storeState);
    expect(result.description).toEqual("selected description");
  });

  it('should return null if no activeArea id', () => {
    const storeState = {
      itemManager: {
        activeArea: {
        },
        createCustomItemFormState: [
          {
            itemListId: "notselected123",
            formState: {
              description: "Not selected"
            }
          },
          {
            itemListId: "selecteditem123",
            formState: {
              description: "selected description"
            }
          }
        ]
      }
    };
    const result = itemManagerQuery.getCachedCreateCustomItemData(storeState);
    expect(result).toEqual(null);
  });

  describe('getMaterialsList', () => {
    it('should return the material lists', () => {
      const storeState = {
        itemManager: {
          materialsList :  ["copper", "steel", "plastic","iron"]
        }
      };

      const result = itemManagerQuery.getMaterialsList(storeState);
      expect(result.length).toBe(4);
      expect(result).toEqual(["copper", "steel", "plastic","iron"]);
    });
  });

  describe('getItemTypesList', () => {
    it('should return the item types lists', () => {
      const storeState = {
        itemManager: {
          itemTypesList :  ["Pipe", "sheet", "conduit","switches"]
        }
      };

      const result = itemManagerQuery.getItemTypesList(storeState);
      expect(result.length).toBe(4);
      expect(result).toEqual(["Pipe", "sheet", "conduit","switches"]);
    });
  });

  describe('getManufacturersList', () => {
    it('should return the manufacturers lists', () => {
      const storeState = {
        itemManager: {
          manufacturersList :  ["Wickes", "BandQ", "Bosch","Trimble"]
        }
      };

      const result = itemManagerQuery.getManufacturersList(storeState);
      expect(result.length).toBe(4);
      expect(result).toEqual( ["Wickes", "BandQ", "Bosch","Trimble"]);
    });
  });

  describe('getItemListPartsLoaded', () => {
    it('should return the value of itemListPartsLoaded', () => {
      const storeState = {
        itemManager: {
          itemListPartsLoaded : true
        }
      };

      const result = itemManagerQuery.getItemListPartsLoaded(storeState);

      expect(result).toEqual(true);
    });
  });

  describe('getItemListLoaded', () => {
    it('should return the value of ItemListLoaded', () => {
      const storeState = {
        itemManager: {
          itemListLoaded : true
        }
      };

      const result = itemManagerQuery.getItemListLoaded(storeState);

      expect(result).toEqual(true);
    });
  });

  describe('getSelectedFavorite', () => {
    it('should return the value of selected favorite', () => {
      const storeState = {
        itemManager: {
          selectedFavorite : {id: "test"}
        }
      };

      const result = itemManagerQuery.getSelectedFavorite(storeState);

      expect(result).toEqual(<any>{id: "test"});
    });
  });
});
