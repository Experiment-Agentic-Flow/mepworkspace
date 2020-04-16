import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ContentPaneComponent } from '../.././components/content-pane/content-pane.component';
import { ItemListComponent } from '../.././components/item-list/item-list.component';
import { ShareModule } from '@hcworkspace/share';
import { ItemManagerComponent } from './item-manager.component';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { DxPopupModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { ItemManagerObject } from '../../models/item-manager.model';
import { RouterTestingModule } from '@angular/router/testing';
import { ItemManagerModalComponent } from '../../components/itemmanagermodal/itemmanagermodal.component';
import { FormsModule } from '@angular/forms';
import { MepFeatureApi } from '@hcworkspace/mepfeature';

describe('ItemManagerComponent', () => {
  let component: ItemManagerComponent;
  let fixture: ComponentFixture<ItemManagerComponent>;
  let mockFolderInfo: ItemManagerObject;
  let itemManagerFacade: ItemManagerFacade;

  beforeEach(async(() => {
    mockFolderInfo = <ItemManagerObject>{
      id: "mock",
      name: "Mock Folder",
      childFolders: [
        {
          id: "mockitem1",
          name: "Mock Item List 1",
          isItemList: true,
          sortOrder: 1
        },
        {
          id: "mockitem2",
          name: "Mock Item List 2",
          isItemList: true,
          sortOrder: 2
        },
        {
          id: "mockchild1",
          name: "Mock Child Folder 1",
          isItemList: false,
          sortOrder: 1
        },
        {
          id: "mockitem3",
          name: "Mock Item List 3",
          isItemList: true,
          sortOrder: 3
        },
        {
          id: "mockchild2",
          name: "Mock Child Folder 2",
          isItemList: false,
          sortOrder: 2
        },
        {
          id: "mockchild3",
          name: "Mock Child Folder 3",
          isItemList: false,
          sortOrder: 3
        },
        {
          id: "mockchild4",
          name: "Mock Child Folder 4",
          isItemList: false,
          sortOrder: 4
        }
      ],
      parentFolders: [
        {
          id: "mock",
          name: "Mock Folder",
          isItemList: false
        },
        {
          id: "mock parent",
          name: "Mock Parent",
          isItemList: false
        },
        {
          id: "mock root",
          name: "Mock Root",
          isItemList: false
        }
      ]
    };

    const modalService = {};
    const itemManagerFacadeStub = <any>{
      childFolders$: of([]),
      currentFolderInfo$: of(mockFolderInfo),
      loadFolder() {},
      saveFolder() {},
      editFolder() {}
    };

    const regionServiceStub = <any> {
      region$: of()
    }

    TestBed.configureTestingModule({
      imports:[TranslocoTestingModule, ShareModule, RouterTestingModule, DxPopupModule, FormsModule],
      declarations: [ ItemManagerComponent,
        ContentPaneComponent,
        ItemListComponent,
        ItemManagerModalComponent
      ],
      providers:[
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: MepFeatureApi, useFactory: () => regionServiceStub}
      ]
    })
    .compileComponents();

    itemManagerFacade = TestBed.get(ItemManagerFacade);
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemManagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('populateChildFolders should fill the folders and itemlists arrays', () => {
    component.folders = [];
    component.itemLists = [];

    component.populateChildFolders(mockFolderInfo);

    expect(component.folders.length).toEqual(4);

    expect(component.folders[0]).toEqual(<ItemManagerObject>{
      id: "mockchild1",
      name: "Mock Child Folder 1",
      isItemList: false,
      sortOrder: 1
    });
    expect(component.folders[1]).toEqual(<ItemManagerObject>{
      id: "mockchild2",
      name: "Mock Child Folder 2",
      isItemList: false,
      sortOrder: 2
    });
    expect(component.folders[2]).toEqual(<ItemManagerObject>{
      id: "mockchild3",
      name: "Mock Child Folder 3",
      isItemList: false,
      sortOrder: 3
    });
    expect(component.folders[3]).toEqual(<ItemManagerObject>{
      id: "mockchild4",
      name: "Mock Child Folder 4",
      isItemList: false,
      sortOrder: 4
    });

    expect(component.itemLists.length).toEqual(3);

    expect(component.itemLists[0]).toEqual(<ItemManagerObject>{
      id: "mockitem1",
      name: "Mock Item List 1",
      isItemList: true,
      sortOrder: 1
    });

    expect(component.itemLists[1]).toEqual(<ItemManagerObject>{
      id: "mockitem2",
      name: "Mock Item List 2",
      isItemList: true,
      sortOrder: 2
    });

    expect(component.itemLists[2]).toEqual(<ItemManagerObject>{
      id: "mockitem3",
      name: "Mock Item List 3",
      isItemList: true,
      sortOrder: 3
    });
  });

  it('populateBreadcrumbs should populate breadcrumbArray from parentFolders', () => {
    component.breadcrumbArray = [];
    component.populateBreadcrumbs(mockFolderInfo);

    expect(component.breadcrumbArray.length).toEqual(3);

    expect(component.breadcrumbArray[2]).toEqual({
      path: "/itemmanager/mock",
      name: "Mock Folder"
    });

    expect(component.breadcrumbArray[1]).toEqual({
      path: "/itemmanager/mock parent",
      name: "Mock Parent"
    });

    expect(component.breadcrumbArray[0]).toEqual({
      path: "/itemmanager/",
      name: "Mock Root"
    });
  });

  it('setActiveElement should make an element active if given valid id', () => {
    component.activeElement = undefined;
    component.setActiveElement('mockitem1');
    expect(component.activeElement).toEqual('mockitem1');
  });

  it('setActiveElement should not make an element active if not given valid id', () => {
    component.activeElement = undefined;
    component.setActiveElement('invalid id');
    expect(component.activeElement).toEqual(undefined);
  });

  it('setActiveElement should set activeElementUpdated if clicked and given valid id', () => {
    component.activeElement = undefined;
    component.activeElementUpdated = false;
    component.setActiveElement('mockitem1');
    expect(component.activeElementUpdated).toEqual(true);
  });

  it('setActiveElement should not set activeElementUpdated if isClick is false and given valid id', () => {
    component.activeElement = undefined;
    component.activeElementUpdated = false;
    component.setActiveElement('mockitem1', false);
    expect(component.activeElementUpdated).toEqual(false);
  });

  it('setHasNewElement() should set hasNewElement to true if true', () => {
    component.hasNewElement = false;
    component.setHasNewElement(true);
    expect(component.hasNewElement).toBeTruthy();
  });

  it('setHasNewElement() should set hasNewElement to false if false', () => {
    component.hasNewElement = true;
    component.setHasNewElement(false);
    expect(component.hasNewElement).toBeFalsy();
  });

  it('should force reset active element', ()=>{
    component.isWindowClick = true;
    component.isBenignClick = true;
    component.activeElementUpdated = true;
    component.activeElement = 'something';
    component.resetActiveElement(true);

    expect(component.isWindowClick).toBeFalsy();
    expect(component.activeElement).toBeUndefined();
    expect(component.activeElementUpdated).toBeFalsy();
    expect(component.isBenignClick).toBeFalsy();

  });

  it('should return null if getting an active element name is called without an active element', ()=>{
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = null;
    let activeName = component.getActiveElementName();
    expect(activeName).toBe(null);
  });

  it('should get an active elements name', ()=>{
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = 'mockchild1';
    let activeName = component.getActiveElementName();
    expect(activeName).toBe('Mock Child Folder 1');
  });

  it('should return null if getting an active elements sort order is called without an active element', ()=>{
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = null;
    let activeSort = component.getActiveElementSortOrder();
    expect(activeSort).toBe(null);
  });

  it('should get an active elements sort order', ()=>{
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = 'mockchild1';
    let activeSort = component.getActiveElementSortOrder();
    expect(activeSort).toBe(1);
  });

  it('should get active element type for itemLists', ()=>{
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = 'mockitem1';
    let activeType = component.getActiveElementType();
    expect(activeType).toBe('itemList');
  });

  it('should get active element type for folders', ()=>{
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = 'mockchild1';
    let activeType = component.getActiveElementType();
    expect(activeType).toBe('folder');
  });

  it('should return null if no active element', ()=>{
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = null;
    let activeType = component.getActiveElementType();
    expect(activeType).toBe(null);
  });

  it('should return null if no match', ()=>{
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = 'whatwhat';
    let activeType = component.getActiveElementType();
    expect(activeType).toBe(null);
  });


  it('onModalHidden should null the modalParameters.input', () => {
    component.modalParameters = {
      input: "NOT NULL"
    }

    expect(component.modalParameters.input).not.toBeNull();
    component.onModalHidden({});
    expect(component.modalParameters.input).toBeNull();
  });

  it('editButtonClick should call updateElement with result from getActiveElementType()', () => {
    spyOn(component, 'getActiveElementType').and.returnValue("folder");
    spyOn(component, 'updateElement');

    component.editButtonClick();

    expect(component.getActiveElementType).toHaveBeenCalled();
    expect(component.updateElement).toHaveBeenCalledWith("folder");
  });

  it('deleteButtonClick should set isBenignClick to true', () => {
    component.isBenignClick = false;

    component.deleteButtonClick();
    expect(component.isBenignClick).toEqual(true);
  });

  it('newFolderButtonClick should call createNewElement with "folder"', () => {
    spyOn(component, 'createNewElement');

    component.newFolderButtonClick();
    expect(component.createNewElement).toHaveBeenCalledWith("folder");
  });

  it('newItemListButtonClick should call createNewElement with "itemList"', () => {
    spyOn(component, 'createNewElement');

    component.newItemListButtonClick();
    expect(component.createNewElement).toHaveBeenCalledWith("itemList");
  });

  describe('upsert', () => {
    it('isEdit false with type "folder" should create a new object and call facade saveFolder', () => {
      spyOn(itemManagerFacade, 'saveFolder');
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert("folder", "newFolder");

      expect(itemManagerFacade.saveFolder).toHaveBeenCalled();
      expect(itemManagerFacade.editFolder).not.toHaveBeenCalled();
    });

    it('isEdit false with type "itemList" should create a new object and call facade saveFolder', () => {
      spyOn(itemManagerFacade, 'saveFolder');
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert("itemList", "newFolder");

      expect(itemManagerFacade.saveFolder).toHaveBeenCalled();
      expect(itemManagerFacade.editFolder).not.toHaveBeenCalled();
    });

    it('isEdit true with type "folder" should and call facade editFolder', () => {
      spyOn(itemManagerFacade, 'saveFolder');
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert("folder", "newFolderName", true);

      expect(itemManagerFacade.editFolder).toHaveBeenCalled();
      expect(itemManagerFacade.saveFolder).not.toHaveBeenCalled();
    });

    it('isEdit true with type "itemList" should call facade editFolder', () => {
      spyOn(itemManagerFacade, 'saveFolder');
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert("itemList", "newFolderName", true);

      expect(itemManagerFacade.editFolder).toHaveBeenCalled();
      expect(itemManagerFacade.saveFolder).not.toHaveBeenCalled();
    });

    it('isEdit false with type "folder" should create a new object and call facade saveFolder', () => {
      spyOn(itemManagerFacade, 'saveFolder');
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert("folder", "newFolder");

      expect(itemManagerFacade.saveFolder).toHaveBeenCalled();
      expect(itemManagerFacade.editFolder).not.toHaveBeenCalled();
    });

    it('isEdit true with activeElement should call editFolder with the activeElement as id', () => {
      spyOn(itemManagerFacade, 'editFolder');
      component.activeElement = "activeId";
      component.childFolders = [ // setting up child "folder" (mocks)
        {
          id: 'activeId',
          name: "oldFolderName",
          sortOrder: 1,
          parentId: null,
          isItemList: false,
          partList: [],
          parentFolders: [],
          childFolders: [],
          version: null, 
          origin: null,
          discriminator: null
    
        },
        {
          id: 'notActiveId',
          name: "otherFolder",
          sortOrder: 2,
          parentId: null,
          isItemList: false,
          partList: [],
          parentFolders: [],
          childFolders: [],
          version: null, 
          origin: null,
          discriminator: null
    
        }
      ]

      component.upsert("folder", "newFolderName", true);

      expect(itemManagerFacade.editFolder).toHaveBeenCalledWith(jasmine.objectContaining( { id: 'activeId', name: "newFolderName"}));
    });

  });

  it('submitButtonIsEnabled should return false if null or only empty/whitespace', () => {
    var test1 = component.submitButtonIsEnabled(null);
    var test2 = component.submitButtonIsEnabled("");
    var test3 = component.submitButtonIsEnabled("            ");

    expect(test1).toEqual(false);
    expect(test2).toEqual(false);
    expect(test3).toEqual(false);
  });

  it('submitButtonIsEnabled should return true if input is not null or only empty/whitespace', () => {
    var test1 = component.submitButtonIsEnabled("null");
    var test2 = component.submitButtonIsEnabled("____");
    var test3 = component.submitButtonIsEnabled(" name trim front");
    var test4 = component.submitButtonIsEnabled("name trim end     ");

    expect(test1).toEqual(true);
    expect(test2).toEqual(true);
    expect(test3).toEqual(true);
    expect(test4).toEqual(true);
  });

});
