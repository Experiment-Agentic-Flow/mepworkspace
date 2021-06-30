import { AreaType } from '../models/area-type';
import { ItemManagerState, itemManagerReducer } from './item-manager.reducer';
import * as ItemManagerActions from './item-manager.actions';
import { ItemManagerObject, Origin, Discriminator, PartViewModel, initFolderInfo } from '../models/item-manager.model';
import { ActiveArea } from '../models/active-area';
import { Breadcrumb } from '../models/breadcrumb.model';
import { DiscriminatorIndustry, QuantityIs } from '@hcworkspace/data-models/estimate-models';
import { FavoriteViewModel } from '@hcworkspace/data-models/estimate-models';

describe('Item Manager Reducer', () => {
  let testFolder: ItemManagerObject;
  let testFolderWithParts: ItemManagerObject;

  beforeEach(() => {
    testFolder = {
      id: 'abc123',
      name: 'name',
      parentId: null,
      sortOrder: 1,
      isItemList: false,
      partList: [
        {
          id: 'id',
          parentId: "parentId",
          labor: 0,
          price: 0,
          pricePer: "0",
          quantityIs: QuantityIs.CountBased,
          sizes: [],
          sizeString: "42xABC",
          description: 'name',
          material: 'material',
          itemType: 'itemType',
          manufacturer: 'manufacturer',
        }
      ],
      parentFolders: [],
      childFolders: [],
      version: null,
      origin: null,
      discriminator: null

    };

    testFolderWithParts = {
      id: 'abc123',
      name: 'name',
      parentId: null,
      sortOrder: 1,
      isItemList: false,
      partList: [
        {
          id: 'id',
          parentId: "parentId",
          labor: 0,
          price: 0,
          pricePer: "0",
          quantityIs: QuantityIs.CountBased,
          sizes: [],
          sizeString: "42xABC",
          description: 'name',
          material: 'material',
          itemType: 'itemType',
          manufacturer: 'manufacturer',
        }
      ],
      parentFolders: [],
      childFolders: [],
      version: null,
      origin: null,
      discriminator: null

    };
  });



  describe('Load Folder', () => {
    it('should load the contents for a given folder id', () => {
      const folderId = "temp-folder-id";
      const action = ItemManagerActions.loadFolder(folderId, Origin.ItemManager, Discriminator.US);

      // let testFolder = {id: 'abc123', name: 'name', sortOrder: 1, parentId: null, isItemList: false};
      let testFolder2 = { ...testFolder, id: 'def456' };
      const initialState: ItemManagerState = <any>{
        id: folderId,
        childFolders: [testFolder, testFolder2]
      };
      const newState: ItemManagerState = itemManagerReducer(initialState, action);
      expect(newState.childFolders.length).toBe(2);
      expect(newState.childFolders).toEqual([testFolder, testFolder2]);
    });

    it('should update state with loadFolderSuccess', () => {
      let initialState: ItemManagerState = <any>{
        childFolders: [<ItemManagerObject>{
          id: "initial child",
          name: "childinit1",
          childFolders: [],
          parentFolders: [],
          isItemList: false
        }],
        parentFolders: [<ItemManagerObject>{
          id: "initial parent",
          name: "parentinit1",
          childFolders: [],
          parentFolders: [],
          isItemList: false
        }],
        id: "initial id",
        name: "initial name",
        isItemList: true
      };

      let mockPayload = {
        id: "newId",
        name: "newName",
        childFolders: [],
        parentFolders: [],
        isItemList: false,
        parentId: "parentId",
        sortOrder: 0,
        partList: [],
        version: "0",
        origin: Origin.ItemManager,
        discriminator: Discriminator.UK
      };
      const action = ItemManagerActions.loadFolderSuccess(mockPayload);

      let newState = itemManagerReducer(initialState, action);

      // Assert
      expect(newState.id).toBe("newId");
      expect(newState.name).toBe("newName");
      expect(newState.childFolders.length).toBe(0);
      expect(newState.parentFolders.length).toBe(0);
      expect(newState.isItemList).toEqual(false);
    });
  });

  describe('Save Folder', () => {
    it('should add a folder to the list of child folders', () => {
      const initialState: ItemManagerState = <any>{
        childFolders: [],
      };
      const action = ItemManagerActions.saveFolderSuccess(testFolder);

      // Act
      const newState: ItemManagerState = itemManagerReducer(initialState, action);

      // Assert
      expect(newState.childFolders.length).toBe(1);
      expect(newState.childFolders[0]).toEqual(testFolder);
    });
  });

  describe('Edit Folder', () => {
    it('should rename a folder in the list of child folders', () => {
      let initialState: ItemManagerState = <any>{
        childFolders: [],
      };
      const initialAction = ItemManagerActions.saveFolderSuccess(testFolder);
      initialState = itemManagerReducer(initialState, initialAction);

      testFolder.name = "new name";
      const secondAction = ItemManagerActions.editFolderSuccess(testFolder);
      const newState: ItemManagerState = itemManagerReducer(initialState, secondAction);

      // Assert
      expect(newState.childFolders.length).toBe(1);
      expect(newState.childFolders[0]).toEqual(testFolder);
      expect(newState.childFolders[0].name === "new name");
    });
  });

  describe('Delete Folder', () => {
    it('should remove a folder in the list of child folders', () => {
      let initialState: ItemManagerState = <any>{
        childFolders: [{ name: 'Folder1', id: '1111' }, { name: 'Folder1', id: '2222' }],
      };
      const initialAction = ItemManagerActions.deleteFolderSuccess('1111');
      const newState: ItemManagerState = itemManagerReducer(initialState, initialAction);

      // Assert
      expect(newState.childFolders.length).toBe(1);
      expect(newState.childFolders[0].name === "def");
    });
  });

  describe('Item List', () => {
    let testItemList;

    beforeEach(() => {
      testItemList = {
        id: 'abc123',
        name: 'name',
        parentId: null,
        sortOrder: 1,
        isItemList: true,
        partList: [
          {
            id: 'id',
            parentId: "parentId",
            labor: 0,
            price: 0,
            pricePer: "0",
            quantityIs: QuantityIs.CountBased,
            sizes: [],
            description: 'name',
            material: 'material',
            itemType: 'itemType',
            manufacturer: 'manufacturer',
          }
        ],
        parentFolders: [],
        childFolders: [],
        version: null,
        origin: null,
        discriminator: null

      };
    });

    it('should load item list', () => {
      let initialState: ItemManagerState = <any>{
        partList: []
      };

      const initialAction = ItemManagerActions.loadItemListSuccess(testItemList);
      const newState = itemManagerReducer(initialState, initialAction);

      expect(newState.isItemList).toBe(true);
      expect(newState.childFolders.length).toBe(testItemList.childFolders.length);
    });

    it('should load item list with child folders', () => {
      let initialState: ItemManagerState = <any>{
        partList: []
      };

      const initialAction = ItemManagerActions.loadItemListSuccess(testItemList);
      const newState = itemManagerReducer(initialState, initialAction);

      expect(newState.isItemList).toBe(true);
      expect(newState.childFolders.length).toBe(testItemList.childFolders.length);
    })

    it('should load item list with child folders', () => {
      let initialState: ItemManagerState = <any>{
        itemListLoaded: false
      };

      const initialAction = ItemManagerActions.loadItemListSuccess(testItemList);
      const newState = itemManagerReducer(initialState, initialAction);

      expect(newState.itemListLoaded).toBe(true);
    })
  });

  describe('Favorite Lists', () => {
    it('should load favorite lists and set favoriteListsLoaded to true', () => {
      let mockFavoriteLists: FavoriteViewModel[] = [
        {
          id: '1001',
          name: 'List1',
          industry: DiscriminatorIndustry.Electrical

        },
        {
          id: '1002',
          name: 'List2',
          industry: DiscriminatorIndustry.Mechanical
        },
        {
          id: '1003',
          name: 'List3',
          industry: DiscriminatorIndustry.Electrical
        }
      ];
      let initialState: ItemManagerState = <any>{
        favoriteLists: [],
        favoriteListsLoaded: false
      };

      const initialAction = ItemManagerActions.loadFavoriteListsSuccess(mockFavoriteLists);
      const newState = itemManagerReducer(initialState, initialAction);

      expect(newState.favoriteLists.length).toBe(mockFavoriteLists.length);
      expect(newState.favoriteListsLoaded).toEqual(true);
    });

    it('should add new favorite list', () => {
      let initialState: ItemManagerState = <any>{
        favoriteLists: []
      };

      let mockFavoriteList: FavoriteViewModel = {
        id: '1001',
        name: 'List1',
        industry: DiscriminatorIndustry.Electrical
      };

      const initialAction = ItemManagerActions.addFavoriteListSuccess(<any>mockFavoriteList);
      const newState = itemManagerReducer(initialState, initialAction);
      expect(newState.favoriteLists.length).toBe(1);
    });

    it('should update an existing favorite list', () => {
      let initialState: ItemManagerState = <any>{
        favoriteLists: [ 
          { id: 'abc123', name: 'fave1', industry: DiscriminatorIndustry.Electrical }, 
          { id: 'def456', name: 'fave2', industry: DiscriminatorIndustry.Mechanical } 
        ]
      };

      let mockFavoriteList: FavoriteViewModel = {
        id: 'abc123',
        name: 'fave42',
        industry: DiscriminatorIndustry.Electrical
      };

      const initialAction = ItemManagerActions.addFavoriteListSuccess(<any>mockFavoriteList);
      const newState = itemManagerReducer(initialState, initialAction);
      expect(newState.favoriteLists.length).toBe(2);
      expect(newState.favoriteLists.some(list => list.name === 'fave42' && list.id === 'abc123')).toBe(true);
    });

  });

  describe('Set Selected Area', () => {
    it('should set the active area into store', () => {
      const selectedArea: ActiveArea = { id: '', isItemList: false, type: AreaType.FavoriteLists };
      const initialState: ItemManagerState = <any>{
        activeArea: null
      };

      const action = ItemManagerActions.setActiveArea(selectedArea);
      const newState: ItemManagerState = itemManagerReducer(initialState, action);
      expect(newState.activeArea).toBe(selectedArea);
    });
  });

  describe('setBreadCrumbs', () => {
    it('should set the breadcrumbs into store', () => {
      const breadcrumbs: Breadcrumb[] = [
        { name: "breadcrumb1", path: "/mockpath" }
      ];
      const initialState: ItemManagerState = <any>{
        activeArea: null
      };

      const action = ItemManagerActions.setBreadCrumbs(breadcrumbs);
      const newState: ItemManagerState = itemManagerReducer(initialState, action);
      expect(newState.breadCrumbs).toBe(breadcrumbs);
    });
  });

  describe('setToolbarItems', () => {
    it('should set the toolbar items into store', () => {
        const toolbarItems: any[] = [
          { text: "item1" }
        ];
        const initialState: ItemManagerState = <any>{
          activeArea: null
        };

        const action = ItemManagerActions.setToolbarItems(toolbarItems);
        const newState: ItemManagerState = itemManagerReducer(initialState, action);
        expect(newState.toolbarItems).toBe(toolbarItems);
    });
  });

  describe('setHeader', () => {
    it('should set the header into store', () => {
      const header = "mock header"
      const initialState: ItemManagerState = <any>{
        activeArea: null
      };

      const action = ItemManagerActions.setHeader(header);
      const newState: ItemManagerState = itemManagerReducer(initialState, action);
      expect(newState.header).toBe(header);
    });
  });

  describe('Set Selected Item', () => {
    it('should set the selected item into store', () => {
      const selectedId: string = '10001';
      const initialState: ItemManagerState = <any>{
        selectedItemId: undefined
      };

      const action = ItemManagerActions.setSelectedItem(selectedId);
      const newState: ItemManagerState = itemManagerReducer(initialState, action);
      expect(newState.selectedItemId).toBe(selectedId);
    });
  });

  describe('Create Item Side Panel', () => {
    it('should set createCustomItemModalOpen to true on openCreateCustomItemModal', () => {
      const initialState: ItemManagerState = <any>{
        createCustomItemModalOpen: false
      };
      const action = ItemManagerActions.openCreateCustomItemModal();
      const newState: ItemManagerState = itemManagerReducer(initialState, action);
      expect(newState.createCustomItemModalOpen).toBe(true);
    });
    it('should set createCustomItemModalOpen to false on closeCreateCustomItemModal action', () => {
      const initialState: ItemManagerState = <any>{
        createCustomItemModalOpen: true
      };
      const action = ItemManagerActions.closeCreateCustomItemModal();
      const newState: ItemManagerState = itemManagerReducer(initialState, action);
      expect(newState.createCustomItemModalOpen).toBe(false);
    });
  });

  describe('Save Custom Item Success', () => {
    it('should add a part to the list of parts', () => {
      const mockCustomItem = <any>{
        description: "created",
        id: "123456"
      }
      const initialState: ItemManagerState = <any>{
        childFolders: [],
        partList: [],
        materialsList: [],
        itemTypesList: [],
        manufacturersList: []
      };
      const action = ItemManagerActions.createCustomItemSuccess(mockCustomItem);

      // Act
      const newState: ItemManagerState = itemManagerReducer(initialState, action);

      // Assert
      expect(newState.partList.length).toBe(1);
      expect(newState.partList[0]).toEqual(mockCustomItem);
    });

    describe('Add Material', () => {

      it('should add the parts material to the materials list if it is not already in the list ', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          material: "new material"
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: ["existing material"],
          itemTypesList: [],
          manufacturersList: []
        };
        const action = ItemManagerActions.createCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.materialsList.length).toBe(2);
        expect(newState.materialsList).toEqual(["existing material","new material"]);
      });

      it('should not add the parts material to the materials list if it is already in the list', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          material: "existing material"
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: ["existing material"],
          itemTypesList: [],
          manufacturersList: []
        };
        const action = ItemManagerActions.createCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.materialsList.length).toBe(1);
        expect(newState.materialsList).toEqual(["existing material"]);
      });

      it('should not add the parts material to the materials list if it is null', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          material: null
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: ["existing material"],
          itemTypesList: [],
          manufacturersList: []
        };
        const action = ItemManagerActions.createCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.materialsList.length).toBe(1);
        expect(newState.materialsList).toEqual(["existing material"]);
      });

      it('should not add the parts material to the materials list if it is white space', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          material: "              "
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: ["existing material"],
          itemTypesList: [],
          manufacturersList: []
        };
        const action = ItemManagerActions.createCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.materialsList.length).toBe(1);
        expect(newState.materialsList).toEqual(["existing material"]);
      });
    });

    describe('Add ItemType', () => {

      it('should add the parts item type to the item Types list if it is not already in the list ', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          itemType: "new ItemType"
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: ["existing ItemType"],
          manufacturersList: []
        };
        const action = ItemManagerActions.createCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.itemTypesList.length).toBe(2);
        expect(newState.itemTypesList).toEqual(["existing ItemType","new ItemType"]);
      });

      it('should not add the parts ItemType to the ItemTypes list if it is already in the list', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          itemType: "existing ItemType"
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: ["existing ItemType"],
          manufacturersList: []
        };
        const action = ItemManagerActions.createCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.itemTypesList.length).toBe(1);
        expect(newState.itemTypesList).toEqual(["existing ItemType"]);
      });

      it('should not add the parts ItemType to the ItemTypes list if it is null', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          ItemType: null
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: ["existing ItemType"],
          manufacturersList: []
        };
        const action = ItemManagerActions.createCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.itemTypesList.length).toBe(1);
        expect(newState.itemTypesList).toEqual(["existing ItemType"]);
      });

      it('should not add the parts ItemType to the ItemTypes list if it is white space', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          ItemType: "              "
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: ["existing ItemType"],
          manufacturersList: []
        };
        const action = ItemManagerActions.createCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.itemTypesList.length).toBe(1);
        expect(newState.itemTypesList).toEqual(["existing ItemType"]);
      });
    });

    describe('Add manufacturer', () => {

      it('should add the parts item type to the item Types list if it is not already in the list ', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          manufacturer: "new manufacturer"
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: [],
          manufacturersList: ["existing manufacturer"]
        };
        const action = ItemManagerActions.createCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.manufacturersList.length).toBe(2);
        expect(newState.manufacturersList).toEqual(["existing manufacturer","new manufacturer"]);
      });

      it('should not add the parts manufacturer to the manufacturers list if it is already in the list', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          manufacturer: "existing manufacturer"
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: [],
          manufacturersList: ["existing manufacturer"]
        };
        const action = ItemManagerActions.createCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.manufacturersList.length).toBe(1);
        expect(newState.manufacturersList).toEqual(["existing manufacturer"]);
      });

      it('should not add the parts manufacturer to the manufacturers list if it is null', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          manufacturer: null
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: [],
          manufacturersList: ["existing manufacturer"]
        };
        const action = ItemManagerActions.createCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.manufacturersList.length).toBe(1);
        expect(newState.manufacturersList).toEqual(["existing manufacturer"]);
      });

      it('should not add the parts manufacturer to the manufacturers list if it is white space', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          manufacturer: "              "
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: [],
          manufacturersList: ["existing manufacturer"]
        };
        const action = ItemManagerActions.createCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.manufacturersList.length).toBe(1);
        expect(newState.manufacturersList).toEqual(["existing manufacturer"]);
      });
    });

  });

  describe('Edit Custom Item Success', () => {
    it('should edit an existing part', () => {
      const editedCustomItem = <any>{
        description: "edited",
        id: "123456"
      }
      const initialState: ItemManagerState = <any>{
        childFolders: [],
        partList: [{
          description: "created",
          id: "123456"
        }],
        materialsList: [],
        itemTypesList: [],
        manufacturersList: []
      };
      const action = ItemManagerActions.editCustomItemSuccess(editedCustomItem);

      // Act
      const newState: ItemManagerState = itemManagerReducer(initialState, action);

      // Assert
      expect(newState.partList.length).toBe(1);
      expect(newState.partList[0]).toEqual(editedCustomItem);
    });

    describe('Add Material', () => {

      it('should add the parts material to the materials list if it is not already in the list ', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          material: "new material"
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: ["existing material"],
          itemTypesList: [],
          manufacturersList: []
        };
        const action = ItemManagerActions.editCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.materialsList.length).toBe(2);
        expect(newState.materialsList).toEqual(["existing material","new material"]);
      });

      it('should not add the parts material to the materials list if it is already in the list', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          material: "existing material"
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: ["existing material"],
          itemTypesList: [],
          manufacturersList: []
        };
        const action = ItemManagerActions.editCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.materialsList.length).toBe(1);
        expect(newState.materialsList).toEqual(["existing material"]);
      });

      it('should not add the parts material to the materials list if it is null', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          material: null
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: ["existing material"],
          itemTypesList: [],
          manufacturersList: []
        };
        const action = ItemManagerActions.editCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.materialsList.length).toBe(1);
        expect(newState.materialsList).toEqual(["existing material"]);
      });

      it('should not add the parts material to the materials list if it is white space', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          material: "              "
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: ["existing material"],
          itemTypesList: [],
          manufacturersList: []
        };
        const action = ItemManagerActions.editCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.materialsList.length).toBe(1);
        expect(newState.materialsList).toEqual(["existing material"]);
      });
    });

    describe('Add ItemType', () => {

      it('should add the parts item type to the item Types list if it is not already in the list ', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          itemType: "new ItemType"
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: ["existing ItemType"],
          manufacturersList: []
        };
        const action = ItemManagerActions.editCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.itemTypesList.length).toBe(2);
        expect(newState.itemTypesList).toEqual(["existing ItemType","new ItemType"]);
      });

      it('should not add the parts ItemType to the ItemTypes list if it is already in the list', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          itemType: "existing ItemType"
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: ["existing ItemType"],
          manufacturersList: []
        };
        const action = ItemManagerActions.editCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.itemTypesList.length).toBe(1);
        expect(newState.itemTypesList).toEqual(["existing ItemType"]);
      });

      it('should not add the parts ItemType to the ItemTypes list if it is null', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          ItemType: null
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: ["existing ItemType"],
          manufacturersList: []
        };
        const action = ItemManagerActions.editCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.itemTypesList.length).toBe(1);
        expect(newState.itemTypesList).toEqual(["existing ItemType"]);
      });

      it('should not add the parts ItemType to the ItemTypes list if it is white space', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          ItemType: "              "
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: ["existing ItemType"],
          manufacturersList: []
        };
        const action = ItemManagerActions.editCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.itemTypesList.length).toBe(1);
        expect(newState.itemTypesList).toEqual(["existing ItemType"]);
      });
    });

    describe('Add manufacturer', () => {

      it('should add the parts item type to the item Types list if it is not already in the list ', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          manufacturer: "new manufacturer"
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: [],
          manufacturersList: ["existing manufacturer"]
        };
        const action = ItemManagerActions.editCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.manufacturersList.length).toBe(2);
        expect(newState.manufacturersList).toEqual(["existing manufacturer","new manufacturer"]);
      });

      it('should not add the parts manufacturer to the manufacturers list if it is already in the list', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          manufacturer: "existing manufacturer"
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: [],
          manufacturersList: ["existing manufacturer"]
        };
        const action = ItemManagerActions.editCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.manufacturersList.length).toBe(1);
        expect(newState.manufacturersList).toEqual(["existing manufacturer"]);
      });

      it('should not add the parts manufacturer to the manufacturers list if it is null', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          manufacturer: null
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: [],
          manufacturersList: ["existing manufacturer"]
        };
        const action = ItemManagerActions.editCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.manufacturersList.length).toBe(1);
        expect(newState.manufacturersList).toEqual(["existing manufacturer"]);
      });

      it('should not add the parts manufacturer to the manufacturers list if it is white space', () => {
        const mockCustomItem = <any>{
          description: "created",
          id: "123456",
          manufacturer: "              "
        }
        const initialState: ItemManagerState = <any>{
          childFolders: [],
          partList: [],
          materialsList: [],
          itemTypesList: [],
          manufacturersList: ["existing manufacturer"]
        };
        const action = ItemManagerActions.editCustomItemSuccess(mockCustomItem);

        // Act
        const newState: ItemManagerState = itemManagerReducer(initialState, action);

        // Assert
        expect(newState.manufacturersList.length).toBe(1);
        expect(newState.manufacturersList).toEqual(["existing manufacturer"]);
      });
    });

  });


  describe('Part List', () => {
    it('should set the part list', () =>{
      const initialState: ItemManagerState = <any> {
        partList: [],
        itemListPartsLoaded: false
      };
      const mockData: PartViewModel[] = [
        {
          id: '111',
          parentId: 'List1',
          description: 'Part 1',
          price: 10,
          pricePer: '1',
          labor: 1,
          sizes: [],
          sizeString: "42xABC",
          material: '',
          itemType: '',
          manufacturer: '',
          quantityIs: QuantityIs.CountBased
        },
        {
          id: '222',
          parentId: 'List1',
          description: 'Part 2',
          price: 100,
          pricePer: '100',
          labor: 1,
          sizes: [],
          sizeString: "42xABC",
          material: '',
          itemType: '',
          manufacturer: '',
          quantityIs: QuantityIs.CountBased
        }];
      const action = ItemManagerActions.getItemListPartsSuccess(mockData);
      const newState = itemManagerReducer(initialState, action);
      expect(newState.partList).toEqual(mockData);
      expect(newState.itemListPartsLoaded).toEqual(true);
    })
  });

  describe('loadMaterialsListSuccess', () => {
    it('should set the materialsList in state', () =>{
      const initialState: ItemManagerState = <any> {
        materialsList: []
      };
      const mockMaterialsList = ["copper", "steel", "plastic","iron"];

      const action = ItemManagerActions.loadMaterialsListSuccess(mockMaterialsList);

      const newState = itemManagerReducer(initialState, action);
      expect(newState.materialsList).toEqual(mockMaterialsList);
    })
  });

  describe('loadItemTypessListSuccess', () => {
    it('should set the ItemTypessList in state', () =>{
      const initialState: ItemManagerState = <any> {
        itemTypesList: []
      };
      const mockItemTypesList = ["Pipe", "sheet", "conduit","switches"];

      const action = ItemManagerActions.loadItemTypesListSuccess(mockItemTypesList);

      const newState = itemManagerReducer(initialState, action);
      expect(newState.itemTypesList).toEqual(mockItemTypesList);
    })
  });

  describe('loadManufacturersListSuccess', () => {
    it('should set the ManufacturersList in state', () =>{
      const initialState: ItemManagerState = <any> {
        manufacturersList: []
      };
      const mockManufacturersList = ["Wickes", "BandQ", "Bosch","Trimble"];
      const action = ItemManagerActions.loadManufacturersListSuccess(mockManufacturersList);

      const newState = itemManagerReducer(initialState, action);
      expect(newState.manufacturersList).toEqual(mockManufacturersList);
    })
  });

  describe('Delete Custom Item', () => {
    it('should remove the deleted item from the list', () => {
      const part1 = <any>{
        description: "Part1",
        id: "123456"
      };
      const initialState: ItemManagerState = <any>{
        childFolders: [],
        partList: [part1]
      };

      const action = ItemManagerActions.deleteCustomItemSuccess('123456');

      const newState: ItemManagerState = itemManagerReducer(initialState, action);
      expect(newState.partList.length).toBe(0);
    });
  });

  describe('resetFolderState', () => {
    it('should reset the current folder state', () =>{
      const initialState: ItemManagerState = <any>{
        id: "a",
        name: "b",
        parentFolders: ["c"],
        childFolders: ["d"],
        partList: ["e"],
        isItemList: true,
        itemListLoaded: true,
        itemListPartsLoaded: true
      };

      const expected: ItemManagerState = <any>{
        ...initFolderInfo,
        itemListLoaded: false,
        itemListPartsLoaded: false
      }

      const action = ItemManagerActions.resetFolderState(initFolderInfo);

      const newState = itemManagerReducer(initialState, action);
      expect(newState).toEqual(expected);
    })
  });


  describe('Unknown Action', () => {
    it('should return the initial state', () => {
      const initialState: ItemManagerState = <any>{};
      const action = {} as any;
      const newState = itemManagerReducer(initialState, action);
      expect(newState).toBe(initialState);
    });
  });

  describe('addFavoriteListItemSuccess', () => {
    it('should add to the selected Favorite items in state', () =>{
      const initialState: ItemManagerState = <any> {
        selectedFavorite: {
          items: [{id: "56123"}]
        }
      };
      
      const action = ItemManagerActions.addFavoriteListItemSuccess(<any>{sourceId: "12346"});

      const newState = itemManagerReducer(initialState, action);
      expect(newState.selectedFavorite).toEqual(<any>{
        items: [{id: "56123"},{sourceId: "12346"}]
      });
    })
  });

  describe('loadFavoriteSuccess', () => {
    it('should add to the selected Favorite items in state', () =>{
      const initialState: ItemManagerState = <any> { };
      
      const action = ItemManagerActions.loadFavoriteSuccess(<any>{
        id: "894121",
        items: [{id: "56123"}]
      });

      const newState = itemManagerReducer(initialState, action);
      expect(newState.selectedFavorite).toEqual(<any>{
        id: "894121",
        items: [{id: "56123"}]
      });
    })
  });

  describe('Delete Favorite List', () => {
    it('should remove a favorite list in the list of favorite lists', () => {
      let initialState: ItemManagerState = <any>{
        favoriteLists: [{ name: 'Fave1', id: '1111' }, { name: 'Fave2', id: '2222' }],
      };
      const initialAction = ItemManagerActions.deleteFavoriteListSuccess('1111');
      const newState: ItemManagerState = itemManagerReducer(initialState, initialAction);

      // Assert
      expect(newState.favoriteLists.length).toBe(1);
      expect(newState.selectedFavorite).toBeNull();
    });
  });

  describe('Delete Favorite Item', () => {
    it('should remove a favorite item from the list of favorite items', () => {
      const initialAction = ItemManagerActions.deleteFavoriteItemSuccess('8675309');
      const initialState: ItemManagerState = <any>{
        selectedFavorite: {
          items: [{id: '56123'},{id: '8675309'},{id: 'qwerty42'}]
        }
      };

      const newState: ItemManagerState = itemManagerReducer(initialState, initialAction);

      expect(newState.selectedFavorite.items.length).toBe(2);
      expect(newState.selectedFavorite.items.some(f => f.id === '8675309')).toEqual(false);
    });
  });

  describe('clearSelectedFavorite', () => {
    it('should set the selected Favorite to null', () =>{
      const initialState: ItemManagerState = <any> { };
      
      const action = ItemManagerActions.clearSelectedFavorite();

      const newState = itemManagerReducer(initialState, action);
      expect(newState.selectedFavorite).toEqual(null);
    })
  });

  describe('saveSeedDataSuccess', () => {
    it('should update any seed data that has been updated and set favoriteListsLoaded to true', () => {
      const initialState: ItemManagerState = <any>{
        favoriteLists: [{ name: 'Fave1', id: '1111' }, { name: 'Fave2', id: '2222' }],
        favoriteListsLoaded: false
      };
      const initialAction = ItemManagerActions.saveSeedDataSuccess([{ name: 'Fave3', id: '1111' }]);
      const newState: ItemManagerState = itemManagerReducer(initialState, initialAction);

      // Assert
      expect(newState.favoriteLists.length).toBe(2);
      expect(newState.favoriteLists).toEqual(<any>[ { name: 'Fave2', id: '2222' }, { name: 'Fave3', id: '1111' }])
      expect(newState.favoriteListsLoaded).toEqual(true);
    });

    it('should sort the returned data by sortOrder and then name favoriteListsLoaded to true', () => {
      let initialState: ItemManagerState = <any>{
        favoriteLists: [{ name: 'Fave3', id: '1111', sortOrder: 3 }, { name: 'Fave2', id: '2222' , sortOrder: 5}, { name: 'Fave3', id: '33333', sortOrder: 1 }],
        favoriteListsLoaded: false
      };
      const initialAction = ItemManagerActions.saveSeedDataSuccess([{ name: 'ZZZZ', id: '8901', sortOrder: null },{name: "AAAA", sortOrder:10}]);
      const newState: ItemManagerState = itemManagerReducer(initialState, initialAction);

      // Assert
      expect(newState.favoriteLists.length).toBe(5);
      expect(newState.favoriteLists[0]).toEqual(<any> { name: 'ZZZZ', id: '8901', sortOrder: null });
      expect(newState.favoriteLists[1]).toEqual(<any> { name: 'Fave3', id: '33333', sortOrder: 1 });
      expect(newState.favoriteLists[2]).toEqual(<any> { name: 'Fave3', id: '1111', sortOrder: 3 });
      expect(newState.favoriteLists[3]).toEqual(<any> { name: 'Fave2', id: '2222' , sortOrder: 5});
      expect(newState.favoriteLists[4]).toEqual(<any> {name: "AAAA", sortOrder:10});
    });
  });


});

