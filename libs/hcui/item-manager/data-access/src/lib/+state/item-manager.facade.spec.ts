import { TestBed } from '@angular/core/testing';
import { Store, StoreModule } from '@ngrx/store';
import { AreaType } from '../models/area-type';
import { ItemManagerFacade } from './item-manager.facade';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import * as ItemManagerActions from './item-manager.actions';
import { ItemManagerState, ItemManagerPartialState } from './item-manager.reducer';
import { ItemManagerObject, Origin, Discriminator } from '../models/item-manager.model';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject } from 'rxjs';

interface TestSchema {
  itemManager: ItemManagerState;
}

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

  describe('loadTakeoffLists', () => {
    it('should dispatch an action to get takeoff lists', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      subject.loadTakeoffLists();
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.loadTakeoffLists());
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

  describe('Add Takeoff list', () => {
    it('should dispatch an action to add takeoff lists', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      const takeoffListName = 'take-off-list';

      subject.addTakeoffList(takeoffListName);
      expect(dispatchSpy).toHaveBeenCalledWith(ItemManagerActions.addTakeoffList(takeoffListName));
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

  describe('createCustomItemSuccess$', () => {
    it('should be dispatched when the createCustomActionSuccess action is fired', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(ItemManagerFacade);
      let result;
      subject.createCustomItemSuccess$.pipe().subscribe(action => result = action);
      const expectedResult = ItemManagerActions.createCustomItemSuccess(<any>{description: "test"});
      // Act
      actions$.next(ItemManagerActions.createCustomItemSuccess(<any>{description: "test"}));

      // Assert
      expect(result).toEqual(expectedResult);
    });
  });

});
