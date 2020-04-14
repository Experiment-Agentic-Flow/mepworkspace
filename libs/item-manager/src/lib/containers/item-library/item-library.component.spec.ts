import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { ContentPaneComponent } from '../.././components/content-pane/content-pane.component';
import { ItemListComponent } from '../.././components/item-list/item-list.component';
import { ShareModule } from '@hcworkspace/share';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { DxPopupModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { ItemManagerObject } from '../../models/item-manager.model';
import { RouterTestingModule } from '@angular/router/testing';
import { ItemManagerModalComponent } from '../../components/itemmanagermodal/itemmanagermodal.component';
import { FormsModule } from '@angular/forms';
import { ItemLibraryComponent } from './item-library.component';
import { Router, ActivatedRoute } from '@angular/router';

describe('ItemLibraryComponent', () => {
  
  let mockFolderInfo: ItemManagerObject;
  let itemManagerFacade: ItemManagerFacade;

  const router: Router = <any>{
    navigate() { }
  };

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

    const activatedRouteMock = <any>{
      snapshot: {
        queryParams:{
          code: "test"
        },
        
      },
      paramMap: of({
        get(){}
      })
    }

    const translocoServiceStub: TranslocoService = <any>{
      translateObject() { return {}; },
      getActiveLang() { return "" },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false
      },
      langChanges$: of()
    };

    const modalService = {};
    const itemManagerFacadeStub = <any>{
      childFolders$: of([]),
      currentFolderInfo$: of(mockFolderInfo),
      loadFolder() {},
      saveFolder() {},
      editFolder() {},
      setSelectedArea() {},
    };

    TestBed.configureTestingModule({
      imports:[TranslocoTestingModule, ShareModule, RouterTestingModule, DxPopupModule, FormsModule],
      declarations: [
        ItemLibraryComponent,
        ContentPaneComponent,
        ItemListComponent,
        ItemManagerModalComponent
      ],
      providers:[
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: Router, useFactory: () => router },
        { provide: ActivatedRoute, useValue : activatedRouteMock},
      ]
    })
    .compileComponents();

    itemManagerFacade = TestBed.get(ItemManagerFacade);
  }));

 
  it('should create', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  fdescribe('ngOnInit', () => {
    it('should set the current folder id to the value from the itemManagerFacade.currentFolderInfo$', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      const mockFolderInfo = <any>{
        id: "current folder test",
        name: "Mock Folder",
      };
      itemManagerFacadeStub.currentFolderInfo$ = <any>of(mockFolderInfo);

      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.populateChildFolders = jasmine.createSpy('populateChildFolders');
      component.folders = [];
      component.itemLists = [];

      fixture.detectChanges();
      
      expect(component.currentFolderId).toEqual('current folder test');
    });

    it('should call populateChildFolders with currentfolderinfo', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      const mockFolderInfo = <any>{
        id: "current folder test",
        name: "Mock Folder",
      };
      itemManagerFacadeStub.currentFolderInfo$ = <any>of(mockFolderInfo);

      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      component.populateChildFolders = jasmine.createSpy('populateChildFolders');
      component.folders = [];
      component.itemLists = [];
     
      fixture.detectChanges();
      expect(component.populateChildFolders).toHaveBeenCalledWith(mockFolderInfo);
    });

   
  });


  it('populateChildFolders should fill the folders and itemlists arrays', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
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

 

  it('setActiveElement should make an element active if given valid id', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.activeElement = undefined;
    component.setActiveElement('mockitem1');
    expect(component.activeElement).toEqual('mockitem1');
  });

  it('setActiveElement should not make an element active if not given valid id', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.activeElement = undefined;
    component.setActiveElement('invalid id');
    expect(component.activeElement).toEqual(undefined);
  });

  it('setActiveElement should set activeElementUpdated if clicked and given valid id', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.activeElement = undefined;
    component.activeElementUpdated = false;
    component.setActiveElement('mockitem1');
    expect(component.activeElementUpdated).toEqual(true);
  });

  it('setActiveElement should not set activeElementUpdated if isClick is false and given valid id', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.activeElement = undefined;
    component.activeElementUpdated = false;
    component.setActiveElement('mockitem1', false);
    expect(component.activeElementUpdated).toEqual(false);
  });

  it('setHasNewElement() should set hasNewElement to true if true', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.hasNewElement = false;
    component.setHasNewElement(true);
    expect(component.hasNewElement).toBeTruthy();
  });

  it('setHasNewElement() should set hasNewElement to false if false', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.hasNewElement = true;
    component.setHasNewElement(false);
    expect(component.hasNewElement).toBeFalsy();
  });

  it('should force reset active element', ()=>{
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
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
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = null;
    let activeName = component.getActiveElementName();
    expect(activeName).toBe(null);
  });

  it('should get an active elements name', ()=>{
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = 'mockchild1';
    let activeName = component.getActiveElementName();
    expect(activeName).toBe('Mock Child Folder 1');
  });

  it('should return null if getting an active elements sort order is called without an active element', ()=>{
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = null;
    let activeSort = component.getActiveElementSortOrder();
    expect(activeSort).toBe(null);
  });

  it('should get an active elements sort order', ()=>{
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = 'mockchild1';
    let activeSort = component.getActiveElementSortOrder();
    expect(activeSort).toBe(1);
  });

  it('should get active element type for itemLists', ()=>{
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = 'mockitem1';
    let activeType = component.getActiveElementType();
    expect(activeType).toBe('itemList');
  });

  it('should get active element type for folders', ()=>{
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = 'mockchild1';
    let activeType = component.getActiveElementType();
    expect(activeType).toBe('folder');
  });

  it('should return null if no active element', ()=>{
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = null;
    let activeType = component.getActiveElementType();
    expect(activeType).toBe(null);
  });

  it('should return null if no match', ()=>{
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.populateChildFolders(mockFolderInfo);
    component.activeElement = 'whatwhat';
    let activeType = component.getActiveElementType();
    expect(activeType).toBe(null);
  });


  it('onModalHidden should null the modalParameters.input', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.modalParameters = {
      input: "NOT NULL"
    }

    expect(component.modalParameters.input).not.toBeNull();
    component.onModalHidden({});
    expect(component.modalParameters.input).toBeNull();
  });


  it('deleteButtonClick should set isBenignClick to true', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    component.isBenignClick = false;

    component.deleteButtonClick();
    expect(component.isBenignClick).toEqual(true);
  });

  // it('newFolderButtonClick should call createNewElement with "folder"', () => {
  //   spyOn(component, 'createNewElement');

  //   component.newFolderButtonClick();
  //   expect(component.createNewElement).toHaveBeenCalledWith("folder");
  // });

  // it('newItemListButtonClick should call createNewElement with "itemList"', () => {
  //   spyOn(component, 'createNewElement');

  //   component.newItemListButtonClick();
  //   expect(component.createNewElement).toHaveBeenCalledWith("itemList");
  // });

  describe('upsert', () => {
    it('isEdit false with type "folder" should create a new object and call facade saveFolder', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      spyOn(itemManagerFacade, 'saveFolder');
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert("folder", "newFolder");

      expect(itemManagerFacade.saveFolder).toHaveBeenCalled();
      expect(itemManagerFacade.editFolder).not.toHaveBeenCalled();
    });

    it('isEdit false with type "itemList" should create a new object and call facade saveFolder', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      spyOn(itemManagerFacade, 'saveFolder');
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert("itemList", "newFolder");

      expect(itemManagerFacade.saveFolder).toHaveBeenCalled();
      expect(itemManagerFacade.editFolder).not.toHaveBeenCalled();
    });

    it('isEdit true with type "folder" should and call facade editFolder', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      spyOn(itemManagerFacade, 'saveFolder');
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert("folder", "newFolderName", true);

      expect(itemManagerFacade.editFolder).toHaveBeenCalled();
      expect(itemManagerFacade.saveFolder).not.toHaveBeenCalled();
    });

    it('isEdit true with type "itemList" should call facade editFolder', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      spyOn(itemManagerFacade, 'saveFolder');
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert("itemList", "newFolderName", true);

      expect(itemManagerFacade.editFolder).toHaveBeenCalled();
      expect(itemManagerFacade.saveFolder).not.toHaveBeenCalled();
    });

    it('isEdit false with type "folder" should create a new object and call facade saveFolder', () => {
      spyOn(itemManagerFacade, 'saveFolder');
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
      spyOn(itemManagerFacade, 'editFolder');

      component.upsert("folder", "newFolder");

      expect(itemManagerFacade.saveFolder).toHaveBeenCalled();
      expect(itemManagerFacade.editFolder).not.toHaveBeenCalled();
    });

    it('isEdit true with activeElement should call editFolder with the activeElement as id', () => {
      const fixture = TestBed.createComponent(ItemLibraryComponent);
      const component = fixture.componentInstance;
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
          takeoffLists:[]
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
          takeoffLists: []
        }
      ];

      component.upsert("folder", "newFolderName", true);

      expect(itemManagerFacade.editFolder).toHaveBeenCalledWith(jasmine.objectContaining( { id: 'activeId', name: "newFolderName"}));
    });

  });

  it('submitButtonIsEnabled should return false if null or only empty/whitespace', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
    var test1 = component.submitButtonIsEnabled(null);
    var test2 = component.submitButtonIsEnabled("");
    var test3 = component.submitButtonIsEnabled("            ");

    expect(test1).toEqual(false);
    expect(test2).toEqual(false);
    expect(test3).toEqual(false);
  });

  it('submitButtonIsEnabled should return true if input is not null or only empty/whitespace', () => {
    const fixture = TestBed.createComponent(ItemLibraryComponent);
    const component = fixture.componentInstance;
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
