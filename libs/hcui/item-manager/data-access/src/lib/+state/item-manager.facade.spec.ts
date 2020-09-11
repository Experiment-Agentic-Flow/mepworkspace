import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { AreaType } from '../models/area-type';
import { ItemManagerFacade } from './item-manager.facade';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import * as ItemManagerActions from './item-manager.actions';
import { ItemManagerState, ItemManagerPartialState } from './item-manager.reducer';
import { ItemManagerObject, Origin, Discriminator } from '../models/item-manager.model';

interface TestSchema {
  itemManager: ItemManagerState;
}

describe('ItemManagerFacade', () => {
  let storeStub: MockStore<ItemManagerPartialState>;
  let mockFolder: ItemManagerObject;

  beforeEach(() => {
    mockFolder = {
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

    TestBed.configureTestingModule({
      providers: [
        provideMockStore()
      ]
    });
    storeStub = TestBed.get(Store);
  });

  describe('loadFolder', () => {
    it('should dispatch an action to load a folder', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ItemManagerFacade(storeStub);
      subject.loadFolder("test-folder-id", Origin.ItemManager, Discriminator.US);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(ItemManagerActions.loadFolder("test-folder-id", Origin.ItemManager, Discriminator.US));
    });
  });

  describe('saveFolder', () => {
    it('should dispatch an action to save a folder', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ItemManagerFacade(storeStub);
      subject.saveFolder(mockFolder);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.saveFolder(mockFolder));
    });
  });

  describe('editFolder', () => {
    it('should dispatch an action to edit a folder', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ItemManagerFacade(storeStub);
      subject.editFolder(mockFolder);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.editFolder(mockFolder));
    });
  });

  describe('deleteFolder', () => {
    it('should dispatch an action to delete a folder', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ItemManagerFacade(storeStub);
      subject.deleteFolder();
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.deleteFolder());
    });
  });

  describe('setBreadcrumbs', () => {
    it('should dispatch an action to set breadcrumbs', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ItemManagerFacade(storeStub);
      const breadCrumbData = [
        {
          name: "test",
          path: "/itemmanager"
        }
      ];
      subject.setBreadcrumbs(breadCrumbData);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.setBreadCrumbs(breadCrumbData));
    });
  });

  describe('setHeader', () => {
    it('should dispatch an action to set the header', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ItemManagerFacade(storeStub);
      const header = "Mock header";
      subject.setHeader(header);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.setHeader(header));
    });
  });

  describe('loadItemList', () => {
    it('should dispatch an action to load an itemList', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ItemManagerFacade(storeStub);
      subject.loadItemList("test-list-id", Origin.ItemManager, Discriminator.US);
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(ItemManagerActions.loadItemList("test-list-id", Origin.ItemManager, Discriminator.US));
    });
  });

  describe('setSelectedItemFilter', () => {
    it('should dispatch an action to set selected item filter', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ItemManagerFacade(storeStub);
      subject.setSelectedItemFilter("test-filter");
      expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(ItemManagerActions.setSelectedItemFilter("test-filter"));
    });
  });

  describe('loadTakeoffLists', () => {
    it('should dispatch an action to get takeoff lists', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ItemManagerFacade(storeStub);
      subject.loadTakeoffLists();
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.loadTakeoffLists());
    })
  });

  describe('Selected Area', () => {
    it('should dispatch an action to set selected area', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ItemManagerFacade(storeStub);
      const mockSelectedArea = {id:'', name: '', isItemList: false, type: AreaType.ItemLibrary };
      subject.setSelectedArea(mockSelectedArea);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.setActiveArea(mockSelectedArea));
    });
  });

  describe('Selected Item', () => {
    it('should dispatch an action to set selected item', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ItemManagerFacade(storeStub);
      const mockSelectedId = '10001';
      subject.setSelectedItem(mockSelectedId);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.setSelectedItem('10001'));
    });
  });

  describe('Add Takeoff list', () => {
    it('should dispatch an action to add takeoff lists', () => {
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = new ItemManagerFacade(storeStub);
      const takeoffListName = 'take-off-list';

      subject.addTakeoffList(takeoffListName);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.addTakeoffList(takeoffListName));
    });
  });

});
