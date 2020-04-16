import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ContentPaneComponent } from '../.././components/content-pane/content-pane.component';
import { ItemListComponent } from '../.././components/item-list/item-list.component';
import { ShareModule } from '@hcworkspace/share';
import { ItemManagerComponent } from './item-manager.component';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { DxPopupModule } from 'devextreme-angular';
import { of, ReplaySubject } from 'rxjs';
import { ItemManagerObject } from '../../models/item-manager.model';
import { RouterTestingModule } from '@angular/router/testing';
import { ItemManagerModalComponent } from '../../components/itemmanagermodal/itemmanagermodal.component';
import { FormsModule } from '@angular/forms';
import { ActiveArea } from '../../models/active-area';
import { EventEmitter } from '@angular/core';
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
      currentFolderInfo$: of({}),
      activeArea$: of({}),
      loadFolder() {},
      saveFolder() {},
      editFolder() {}
    };

    const regionServiceStub = <any> {
      region$: of()
    };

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


  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemManagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ItemManagerComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });


  describe('ngOnInit', () => {
    it('should call populateBreadcrumbs passing in the currentFolderInfo from the itemManagerFacade', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      const mockFolderInfo = <any>{
        id: "mock",
        name: "Mock Folder",
      };
      itemManagerFacadeStub.currentFolderInfo$ = <any>of(mockFolderInfo);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.populateBreadcrumbs = jasmine.createSpy('populateBreadcrumbs');

      fixture.detectChanges();

      expect(component.populateBreadcrumbs).toHaveBeenCalledWith(mockFolderInfo);
    });

    it('should set showList to true if the active area is Area.ItemLists ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);

      itemManagerFacadeStub.activeArea$ = <any>of(ActiveArea.ItemLists);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.showList = false;
      component.populateBreadcrumbs = jasmine.createSpy('populateBreadcrumbs');

      fixture.detectChanges();
      expect(component.showList).toEqual(true);
    });

    it('should set showList to false if the active area is not Area.ItemLists ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);

      itemManagerFacadeStub.activeArea$ = <any>of(ActiveArea.ItemLibrary);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.showList = true;
      component.populateBreadcrumbs = jasmine.createSpy('populateBreadcrumbs');

      fixture.detectChanges();
      expect(component.showList).toEqual(false);
    });
  });

  it('populateBreadcrumbs should populate breadcrumbArray from parentFolders', () => {
    const fixture = TestBed.createComponent(ItemManagerComponent);
    const component = fixture.componentInstance;

    const mockFolderInfo = <ItemManagerObject>{
      id: "mock",
      name: "Mock Folder",
      childFolders: [],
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

  describe('onActivate', () => {
    it('should set the activeComponent to the current child component', () => {
      const childComponent = {
        itemSelected: of({})
      };
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;

      component.activeComponent = null;
      component.onActivate(childComponent);

      expect(component.activeComponent).toEqual(<any>childComponent);
    });

    it('should set the activeElement to the child Component itemSelected when the itemSelected is fired on the child component', () => {
      const childComponent = {
        itemSelected: new EventEmitter()
      };

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeElement = '';

      component.onActivate(childComponent);
      childComponent.itemSelected.emit('new active element');
      expect(component.activeElement).toEqual('new active element');
    });
  });


  describe('editButtonClicked', () => {
    it('should call editItem on the activeComponent', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        editItem() {}
      };

      component.activeComponent.editItem = jasmine.createSpy('editItem');
      component.editButtonClick();

      expect(component.activeComponent.editItem).toHaveBeenCalled();
    });
  });

  describe('deleteButtonClick', () => {
    it('should set isBenignClick to true', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.isBenignClick = false;


      component.deleteButtonClick();

      expect(component.isBenignClick).toEqual(true);
    });
  });

  describe('newFolderButtonClick', () => {
    it('should call addItem on the activeComponent with the argument "folder"', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        editItem() {}
      };

      component.activeComponent.addItem = jasmine.createSpy('addItem');
      component.newFolderButtonClick();

      expect(component.activeComponent.addItem).toHaveBeenCalledWith('folder');
    });
  });

  describe('newItemListButtonClick', () => {
    it('should call addItem on the activeComponent with the argument "itemList"', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        editItem() {}
      };

      component.activeComponent.addItem = jasmine.createSpy('addItem');
      component.newItemListButtonClick();

      expect(component.activeComponent.addItem).toHaveBeenCalledWith('itemList');
    });
  });







});
