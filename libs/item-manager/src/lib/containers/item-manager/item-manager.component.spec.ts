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
import { ActiveArea } from '../../models/active-area';
import { EventEmitter } from '@angular/core';
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { ItemManagerListComponent } from '../../components/item-list/item-list.component';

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
    };

    const regionServiceStub = <any>{
      region$: of()
    }

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, ShareModule, RouterTestingModule, DxPopupModule, FormsModule],
      declarations: [ItemManagerComponent,
        ContentPaneComponent,
        ItemManagerListComponent,
        ItemManagerModalComponent
      ],
      providers:[
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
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

  describe('constructor', () => {
    it('should set showAddNewButtonWithDropDown$ and showAddNewButtonNoDropDown$ to false if the active area is Area.ItemLists ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;

      component.populateBreadcrumbs = jasmine.createSpy('populateBreadcrumbs');
      itemManagerFacadeStub.activeArea$ = <any>of(ActiveArea.ItemLibrary);

      const noDropEmissions = [];
      component.showAddNewButtonNoDropDown$.subscribe(v => noDropEmissions.push(v));

      const withDropEmissions = [];
      component.showAddNewButtonNoDropDown$.subscribe(v => withDropEmissions.push(v));

      fixture.detectChanges();
      expect(noDropEmissions).toEqual([false]);
      expect(withDropEmissions).toEqual([false]);
    });

    it('should set showAddNewButtonWithDropDown$ to true if the active area is Area.ItemLibrary ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);

      itemManagerFacadeStub.activeArea$ = <any>of(ActiveArea.ItemLibrary);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;

      component.populateBreadcrumbs = jasmine.createSpy('populateBreadcrumbs');

      const withDropEmissions = [];
      component.showAddNewButtonWithDropDown$.subscribe(v => withDropEmissions.push(v));

      fixture.detectChanges();
      expect(withDropEmissions).toEqual([true]);
    });

    it('should set showAddNewButtonNoDropDown$ to true if the active area is Area.TakeoffLists', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);

      itemManagerFacadeStub.activeArea$ = <any>of(ActiveArea.TakeoffLists);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;

      component.populateBreadcrumbs = jasmine.createSpy('populateBreadcrumbs');

      const noDropEmissions = [];
      component.showAddNewButtonNoDropDown$.subscribe(v => noDropEmissions.push(v));

      fixture.detectChanges();
      expect(noDropEmissions).toEqual([true]);
    });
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
