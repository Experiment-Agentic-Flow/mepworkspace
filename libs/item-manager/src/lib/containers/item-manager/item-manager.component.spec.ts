import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContentPaneComponent } from '../.././components/content-pane/content-pane.component';
import { ShareModule } from '@hcworkspace/share';
import { ItemManagerComponent } from './item-manager.component';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { DxPopupModule } from 'devextreme-angular';
import { of, ReplaySubject } from 'rxjs';
import { ItemManagerObject } from '../../models/item-manager.model';
import { RouterTestingModule } from '@angular/router/testing';
import { ItemManagerModalComponent } from '../../components/item-manager-modal/item-manager-modal.component';
import { FormsModule } from '@angular/forms';
import { AreaType } from '../../models/area-type';
import { EventEmitter } from '@angular/core';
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
      selectedItemFilter$: of({}),
      selectedItemFilters$: of([]),
      loadFolder() {},
      saveFolder() {},
      editFolder() {}
    };

    const regionServiceStub = <any> {
      region$: of()
    }

    TestBed.configureTestingModule({
      imports:[TranslocoTestingModule, ShareModule, RouterTestingModule, DxPopupModule, FormsModule, WjGridModule],
      declarations: [ ItemManagerComponent,
        ItemFilterComponent,
        ContentPaneComponent,
        ItemManagerListComponent,
        ItemManagerModalComponent
      ],
      providers:[
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: MepFeatureApi, useFactory: () => regionServiceStub}
      ]
    })
    .compileComponents();
  }));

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
      const mockActiveArea = <ActiveArea>{
        id: "mock",
        type:  AreaType.ItemLibrary,
        isItemList: false
      }
      itemManagerFacadeStub.currentFolderInfo$ = <any>of(mockFolderInfo);
      itemManagerFacadeStub.activeArea$ = <any>of(mockActiveArea);
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.populateNavItems = jasmine.createSpy('populateBreadcrumbs');

      fixture.detectChanges();

      expect(component.populateNavItems).toHaveBeenCalledWith(mockFolderInfo, mockActiveArea);
    });

    it('should set showAddNewButton to false if the active area is Area.ItemLists ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);

      const mockActiveArea = <ActiveArea>{
        id: "mock",
        type:  AreaType.ItemLists,
        isItemList: true
      }
      itemManagerFacadeStub.activeArea$ = <any>of(mockActiveArea);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.showAddNewButton = true;
      component.populateNavItems = jasmine.createSpy('populateBreadcrumbs');

      fixture.detectChanges();
      expect(component.showAddNewButton).toEqual(false);
    });

    it('should set showAddNewButton to true if the active area is NOT Area.ItemLists ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      const mockActiveArea = <ActiveArea>{
        id: "mock",
        type:  AreaType.ItemLibrary,
        isItemList: false
      }
      itemManagerFacadeStub.activeArea$ = <any>of(mockActiveArea);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.showAddNewButton = false;
      component.populateNavItems = jasmine.createSpy('populateBreadcrumbs');

      fixture.detectChanges();
      expect(component.showAddNewButton).toEqual(true);
    });
  });

  it('populateBreadcrumbs should populate breadcrumbArray from parentFolders', () => {
    const fixture = TestBed.createComponent(ItemManagerComponent);
    const component = fixture.componentInstance;
    const selectedArea: ActiveArea = {id: '', isItemList: false, type:  AreaType.TakeoffLists};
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

  describe('deleteButtonClicked', () => {
    it('should call deleteItem on the activeComponent', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        deleteItem() {}
      };

      component.activeComponent.deleteItem = jasmine.createSpy('deleteItem');
      component.deleteButtonClick();

      expect(component.activeComponent.deleteItem).toHaveBeenCalled();
    });
  });

  describe('addNewButtonClicked', () => {
    it('should call resetItem on the activeComponent', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        resetItem() {}      
      };

      component.activeComponent.resetItem = jasmine.createSpy('resetItem');
      component.addNewButtonClick();

      expect(component.activeComponent.resetItem).toHaveBeenCalled();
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
