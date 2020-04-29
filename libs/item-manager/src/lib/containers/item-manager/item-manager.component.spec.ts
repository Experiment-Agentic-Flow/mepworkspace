import { async, ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContentPaneComponent } from '../.././components/content-pane/content-pane.component';
import { ShareModule } from '@hcworkspace/share';
import { ItemManagerComponent } from './item-manager.component';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { DxPopupModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { ItemManagerObject } from '../../models/item-manager.model';
import { RouterTestingModule } from '@angular/router/testing';
import { ItemManagerModalComponent } from '../../components/item-manager-modal/item-manager-modal.component';
import { FormsModule } from '@angular/forms';
import { AreaType } from '../../models/area-type';
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { ActiveArea } from '../../models/active-area';
import { ItemManagerListComponent } from '../../components/item-list/item-list.component';

import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { ItemFilterComponent } from '../../components/item-filter/item-filter.component';

describe('ItemManagerComponent', () => {
  beforeEach(async(() => {
    const itemManagerFacadeStub = <any>{
      childFolders$: of([]),
      currentFolderInfo$: of({}),
      activeArea$: of({}),
      loadFolder() { },
      saveFolder() { },
      editFolder() { },
      setSelectedArea() { },
      selectedItemFilter$: of({}),
      selectedItemFilters$: of([]),
    };

    const regionServiceStub = <any>{
      region$: of()
    }

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, ShareModule, RouterTestingModule, DxPopupModule, FormsModule, WjGridModule],
      declarations: [ItemManagerComponent,
        ItemFilterComponent,
        ContentPaneComponent,
        ItemManagerListComponent,
        ItemManagerModalComponent
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: MepFeatureApi, useFactory: () => regionServiceStub }
      ]
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(ItemManagerComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('Add New Button', () => {
    it('should be hidden when the active area is Item Lists', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = <any>of({ id: '', isItemList: false, type: AreaType.ItemLists });
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);

      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();

      const addNewButton = fixture.debugElement.nativeElement.querySelector('#itemMgrAddNew');
      expect(addNewButton).toBeNull();
    }));

    it('should have a dropdown when the active area is Item Library ', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = <any>of({ id: '', isItemList: false, type: AreaType.ItemLibrary });
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);

      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();

      const addNewDropDown = fixture.debugElement.nativeElement.querySelector('#itemMgrAddNewDropDown');
      expect(addNewDropDown).not.toBeNull();
    }));

    it('should NOT have a dropdown when the active area is Takeoff Lists', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = <any>of({ id: '', isItemList: false, type: AreaType.TakeoffLists });
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{ addItem() { } }

      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();

      const addNewDropDown = fixture.debugElement.nativeElement.querySelector('#itemMgrAddNewDropDown');
      expect(addNewDropDown).toBeNull();
    }));

    it('should call addItem on the active component when clicked and the active area is Takeoff Lists', fakeAsync(async () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = <any>of({ id: '', isItemList: false, type: AreaType.TakeoffLists });
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        clearSelectedItem(){},
        addItem: jasmine.createSpy('addItem')
      };

      fixture.detectChanges();
      tick(50);
      fixture.detectChanges();

      const addNewButton = fixture.debugElement.nativeElement.querySelector('#itemMgrAddNew');
      addNewButton.click();
      fixture.detectChanges();

      expect(component.activeComponent.addItem).toHaveBeenCalled();
    }));

    it('should call addItem on the active component with the list option "folder"', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = <any>of({ id: '', isItemList: false, type: AreaType.ItemLibrary });
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        addItem: jasmine.createSpy('addItem'),
        clearSelectedItem(){}
      };

      fixture.detectChanges();
      tick(50);
      fixture.detectChanges();

      const addNewFolder = fixture.debugElement.nativeElement.querySelector('#addNewFolderOption');
      addNewFolder.click();
      fixture.detectChanges();

      expect(component.activeComponent.addItem).toHaveBeenCalledWith('folder');
    }));

    it('should call addItem on the active component with the list option "itemList"', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = <any>of({ id: '', isItemList: false, type: AreaType.ItemLibrary });
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        addItem: jasmine.createSpy('addItem'),
        clearSelectedItem(){}
      };

      fixture.detectChanges();
      tick(50);
      fixture.detectChanges();

      const addNewList = fixture.debugElement.nativeElement.querySelector('#addNewItemListOption');
      addNewList.click();
      fixture.detectChanges();

      expect(component.activeComponent.addItem).toHaveBeenCalledWith('itemList');
    }));
  });

  describe('ngOnInit', () => {
    it('should call populateBreadcrumbs passing in the currentFolderInfo from the itemManagerFacade', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = <any>of({ id: '', isItemList: false, type: AreaType.ItemLibrary });
      const mockFolderInfo = <any>{
        id: "mock",
        name: "Mock Folder",
      };
      itemManagerFacadeStub.currentFolderInfo$ = <any>of(mockFolderInfo);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.populateNavItems = jasmine.createSpy('populateNavItems');
      fixture.detectChanges();
      tick(100);

      expect(component.populateNavItems).toHaveBeenCalledWith(mockFolderInfo, { id: '', isItemList: false, type: AreaType.ItemLibrary });
    }));

    it('populateBreadcrumbs should populate breadcrumbArray from parentFolders', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      const selectedArea: ActiveArea = { id: '', isItemList: false, type: AreaType.TakeoffLists };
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
      component.populateNavItems(mockFolderInfo, selectedArea);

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
  });

  describe('editButtonClicked', () => {
    it('should call editItem on the activeComponent', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        editItem() { }
      };

      component.activeComponent.editItem = jasmine.createSpy('editItem');
      component.editButtonClick();

      expect(component.activeComponent.editItem).toHaveBeenCalled();
    });
  });

  describe('deleteButtonClicked', () => {
    it('should call deleteItem on the activeComponent', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        deleteItem() { }
      };

      component.activeComponent.deleteItem = jasmine.createSpy('deleteItem');
      component.deleteButtonClick();

      expect(component.activeComponent.deleteItem).toHaveBeenCalled();
    });
  });

  describe('newFolderButtonClick', () => {
    it('should call addItem on the activeComponent with the argument "folder"', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        editItem() { }
      };

      component.activeComponent.addItem = jasmine.createSpy('addItem');
      component.newFolderButtonClick();

      expect(component.activeComponent.addItem).toHaveBeenCalledWith('folder');
    });
  });

  describe('newItemListButtonClick', () => {
    it('should call addItem on the activeComponent with the argument "itemList"', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        editItem() { }
      };

      component.activeComponent.addItem = jasmine.createSpy('addItem');
      component.newItemListButtonClick();

      expect(component.activeComponent.addItem).toHaveBeenCalledWith('itemList');
    });
  });

  describe('addNewButtonClick', () => {
    it('should call addItem on the activeComponent with the argument ""', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        editItem() { }
      };

      component.activeComponent.addItem = jasmine.createSpy('addItem');
      component.addNewButtonClick();

      expect(component.activeComponent.addItem).toHaveBeenCalledWith('');
    });
  });

  describe('activeAreaChanged', () => {
    it('should call itemManagerFacade.setSelectedArea with the activeArea passed in', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      spyOn(itemManagerFacadeStub, 'setSelectedArea');

      component.activeAreaChanged(ActiveArea.ItemLibrary);

      expect(itemManagerFacadeStub.setSelectedArea).toHaveBeenCalledWith(ActiveArea.ItemLibrary);
    });
  });


});
