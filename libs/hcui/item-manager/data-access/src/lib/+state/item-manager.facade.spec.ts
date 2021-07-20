import { TestBed } from '@angular/core/testing';
import { Store, StoreModule } from '@ngrx/store';
import { AreaType } from '../models/area-type';
import { ItemManagerFacade } from './item-manager.facade';
import { provideMockStore } from '@ngrx/store/testing';
import * as ItemManagerActions from './item-manager.actions';
import { ItemManagerObject, Origin, Discriminator, initFolderInfo } from '../models/item-manager.model';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';
import { FavoriteViewModel } from '@hcworkspace/data-models/estimate-models';

let actions$: ReplaySubject<any>;
describe('ItemManagerFacade', () => {
  const mockFolder: ItemManagerObject = {
    id: null,
    name: null,
    sortOrder: 0,
    childFolders:[],
    partList: [],
    parentFolders: null,
    isItemList: false,
    parentId: null,
    version: null,
    origin: null,
    discriminator: null

  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({}),
      ],
      providers: [
        ItemManagerFacade,
        provideMockStore(),
        provideMockActions(() => actions$),
      ]
    });
  });

  describe('loadFolder', () => {
    it('should dispatch an action to load a folder', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.loadFolder("test-folder-id", Origin.ItemManager, Discriminator.US);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(ItemManagerActions.loadFolder("test-folder-id", Origin.ItemManager, Discriminator.US));
    });
  });

  describe('saveFolder', () => {
    it('should dispatch an action to save a folder', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.saveFolder(mockFolder);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.saveFolder(mockFolder));
    });
  });

  describe('editFolder', () => {
    it('should dispatch an action to edit a folder', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.editFolder(mockFolder);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.editFolder(mockFolder));
    });
  });

  describe('deleteFolder', () => {
    it('should dispatch an action to delete a folder', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.deleteFolder();
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.deleteFolder());
    });
  });

  describe('setBreadcrumbs', () => {
    it('should dispatch an action to set breadcrumbs', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      const breadCrumbData = [
        {
          name: "test",
          path: "/mycontent"
        }
      ];
      subject.setBreadcrumbs(breadCrumbData);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.setBreadCrumbs(breadCrumbData));
    });
  });

  describe('setToolbarItems', () => {
    it('should dispatch an action to set toolbar items', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      const toolbarItems = [
        {
          text: "test"
        }
      ] as any[];
      subject.setToolbarItems(toolbarItems);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.setToolbarItems(toolbarItems));
    });
  });

  describe('setHeader', () => {
    it('should dispatch an action to set the header', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      const header = "Mock header";
      subject.setHeader(header);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.setHeader(header));
    });
  });

  describe('loadItemList', () => {
    it('should dispatch an action to load an itemList', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.loadItemList("test-list-id", Origin.ItemManager, Discriminator.US);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(ItemManagerActions.loadItemList("test-list-id", Origin.ItemManager, Discriminator.US));
    });
  });

  describe('loadItemList', () => {
    it('should dispatch an action to load an itemList', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.loadItemListParts("test-list-id");
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(ItemManagerActions.getItemListParts("test-list-id"));
    });
  });

  describe('loadFavoriteLists', () => {
    it('should dispatch an action to get favorite lists', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.loadFavoriteLists();
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.loadFavoriteLists());
    })
  });

  describe('Selected Area', () => {
    it('should dispatch an action to set selected area', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      const mockSelectedArea = {id:'', name: '', isItemList: false, type: AreaType.ItemLibrary };
      subject.setSelectedArea(mockSelectedArea);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.setActiveArea(mockSelectedArea));
    });
  });

  describe('Selected Item', () => {
    it('should dispatch an action to set selected item', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      const mockSelectedId = '10001';
      subject.setSelectedItem(mockSelectedId);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.setSelectedItem('10001'));
    });
  });

  describe('Add Favorite List', () => {
    it('should dispatch an action to add a favorite list', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      const favoriteList = new FavoriteViewModel();

      subject.addFavoriteList(favoriteList);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.addFavoriteList(favoriteList));
    });
  });

  describe('createCustomItem', () => {
    it('should dispatch an action to create a custom Item', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.createCustomItem(<any>{description: "test"});
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.createCustomItem(<any>{description: "test"}));
    });
  });

  describe('editCustomItem', () => {
    it('should dispatch an action to edit a custom Item', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.editCustomItem(<any>{description: "test"});
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.editCustomItem(<any>{description: "test"}));
    });
  });

  describe('loadMaterialsList', () => {
    it('should dispatch an action to get the materials list', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.loadMaterialsList();
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.loadMaterialsList());
    })
  });

  describe('loadItemTypesList', () => {
    it('should dispatch an action to get the ItemTypes list', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.loadItemTypesList();
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.loadItemTypesList());
    })
  });

  describe('loadManufacturersList', () => {
    it('should dispatch an action to get the manufacturers list', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.loadManufacturersList();
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.loadManufacturersList());
    })
  });

  describe('resetFolderState', () => {
    it('should dispatch an action to reset the current folder state', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.resetFolderState();
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.resetFolderState(initFolderInfo));
    })
  });

  describe('addFavoriteListItem', () => {
    it('should dispatch an action to add the favourite List item', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      
      subject.addFavoriteListItem("123456", <any>{sourceId: "test"});
      
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.addFavoriteListItem({
        favoriteId: "123456",
        favoriteListItem: <any>{sourceId: "test"}
      }));
    })
  });

  describe('loadFavorite', () => {
    it('should dispatch an action to load a favourite', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);

      subject.loadFavorite("123456");

      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.loadFavorite("123456"));
    });
  });

  describe('deleteFavoriteList', () => {
    it('should dispatch an action to delete a favorite list', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.deleteFavoriteList('test');
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.deleteFavoriteList('test'));
    });
  });

  describe('clearSelectedFavorite', () => {
    it('should dispatch an action to clear the selected favourite item', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      
      subject.clearSelectedFavorite();
      
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.clearSelectedFavorite());
    });
  });

  describe('setIsFavoriteDataLoaded', () => {
    it('should dispatch an action to set the isFavoriteLoaded flag', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      
      subject.setIsFavoriteDataLoaded(true);
      
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.setIsFavoriteDataLoaded(true));
    });
  });

  describe('saveSeedData', () => {
    it('should dispatch an action to set the isFavoriteLoaded flag', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      
      subject.saveSeedData(<any>["123456"]);
      
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.saveSeedData(<any>["123456"]));

    });
  });
  describe('deleteFavoriteItem', () => {
    it('should dispatch an action to delete a favorite item', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.deleteFavoriteItem('faveId', 'faveItemId');
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.deleteFavoriteItem('faveId', 'faveItemId'));
    });
  });

});
