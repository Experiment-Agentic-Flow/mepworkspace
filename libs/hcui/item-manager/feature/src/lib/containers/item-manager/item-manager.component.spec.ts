import { async, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContentPaneComponent } from '../.././components/content-pane/content-pane.component';
import { ShareModule } from '@hcworkspace/share';
import { UniqueItemNameStubDirective } from '../../components/item-manager-modal/unique-item-name-stub.directive';
import { ItemManagerComponent } from './item-manager.component';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import {
  DxDataGridModule,
  DxColorBoxModule,
  DxSelectBoxModule,
  DxTextBoxModule,
  DxTooltipModule,
  DxDropDownBoxModule,
  DxTreeViewModule,
  DxPopupModule,
  DxListModule,
  DxFileUploaderModule
} from 'devextreme-angular';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { ItemManagerModalComponent } from '../../components/item-manager-modal/item-manager-modal.component';
import { FormsModule } from '@angular/forms';
import { AreaType } from '@hcworkspace/hcui/item-manager/data-access';
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { ItemManagerListComponent } from '../../components/item-list/item-list.component';
import { ItemFilterComponent } from '../../components/item-filter/item-filter.component';

describe('ItemManagerComponent', () => {
  beforeEach(async(() => {
    const itemManagerFacadeStub = <any>{
      childFolders$: of([]),
      currentFolderInfo$: of({}),
      activeArea$: of({}),
      breadCrumbs$: of(""),
      loadFolder() { },
      saveFolder() { },
      editFolder() { },
      setSelectedArea() { },
      selectedItemFilter$: of({}),
      selectedItemFilters$: of([]),
      selectedItemId$: of([]),
      selectedItemName$: of([]),
    };

    const regionServiceStub = <any>{
      region$: of()
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule,
        ShareModule,
        RouterTestingModule,
        DxDataGridModule,
        DxColorBoxModule,
        DxSelectBoxModule,
        DxFileUploaderModule,
        DxTextBoxModule,
        DxTooltipModule,
        DxDropDownBoxModule,
        DxPopupModule,
        DxListModule,
        DxTreeViewModule,
        FormsModule,
        TranslocoLocaleModule.init()],
      declarations: [ItemManagerComponent,
        ItemFilterComponent,
        ContentPaneComponent,
        ItemManagerListComponent,
        ItemManagerModalComponent,
        UniqueItemNameStubDirective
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

  describe('ngOnInit', () => {
    it('should set navitems to an empty array if the selectedItemFilters length is greater than 0', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.selectedItemFilters$ = <any>of(["test"]);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;


      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();

      expect(component.navDataItems).toEqual([]);
    }));

    it('should set itemFilters to the selectedItemFilters emitted from the ItemManagerFacade if selectedItems length is greater than 0', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.selectedItemFilters$ = <any>of(["test"]);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;


      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();

      expect(component.itemFilters).toEqual(["test"]);
    }));

    it('should set navitems to the _navItems array if the selectedItemFilters length is 0', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.selectedItemFilters$ = <any>of([]);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component._navDataItems = [
        {
          path: '/itemmanager',
          name: "test1",
          area: AreaType.ItemLibrary,
          childElements: []
        },
        {
          path: 'takeofflists',
          name: "test2",
          area: AreaType.TakeoffLists,
          childElements: []
        }
      ]


      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();

      expect(component.navDataItems).toEqual([
        {
          path: '/itemmanager',
          name: "test1",
          area: AreaType.ItemLibrary,
          childElements: []
        },
        {
          path: 'takeofflists',
          name: "test2",
          area: AreaType.TakeoffLists,
          childElements: []
        }
      ] );
    }));

    it('should set navitems to the _navItems array if the selectedItemFilters is null', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.selectedItemFilters$ = <any>of(null);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component._navDataItems = [
        {
          path: '/itemmanager',
          name: "test1",
          area: AreaType.ItemLibrary,
          childElements: []
        },
        {
          path: 'takeofflists',
          name: "test2",
          area: AreaType.TakeoffLists,
          childElements: []
        }
      ]


      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();

      expect(component.navDataItems).toEqual([
        {
          path: '/itemmanager',
          name: "test1",
          area: AreaType.ItemLibrary,
          childElements: []
        },
        {
          path: 'takeofflists',
          name: "test2",
          area: AreaType.TakeoffLists,
          childElements: []
        }
      ] );
    }));

    it('should set itemFilters to the and empty array if selectedItems length is 0', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.selectedItemFilters$ = <any>of([]);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;


      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();

      expect(component.itemFilters).toEqual([]);
    }));

    it('should set itemFilters to the and empty array if selectedItems is null', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.selectedItemFilters$ = <any>of(null);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;


      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();

      expect(component.itemFilters).toEqual([]);
    }));

    it('should set the selectedFilter to the same as the selectedItemFilter in state', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.selectedItemFilter$ = of("Test slected item");

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;


      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();

      expect(component.selectedFilter).toEqual("Test slected item");
    }));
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

  describe('onDestroy', () => {
    it('should set alive to false', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;

      component.activeComponent = null;
      component.alive = true;
      component.ngOnDestroy();

      expect(component.alive).toEqual(false);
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
    // it('should call deleteItem on the activeComponent', () => {
    //   const fixture = TestBed.createComponent(ItemManagerComponent);
    //   const component = fixture.componentInstance;
    //   component.activeComponent = <any>{
    //     deleteItem() { }
    //   };
    //
    //   component.activeComponent.deleteItem = jasmine.createSpy('deleteItem');
    //   component.deleteButtonClick();
    //   expect(component.activeComponent.deleteItem).toHaveBeenCalled();
    // });

    it('should display a confirmation modal when delete button is clicked', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.deleteButtonClick();
      const dialog = document.querySelectorAll('.dx-overlay-wrapper');
      expect(dialog).toBeTruthy();
    });

    it('should call deleteItem on the activeComponent when the confirm button is clicked', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        deleteItem() { }
      };
      component.activeComponent.deleteItem = jasmine.createSpy('deleteItem');
      component.deleteButtonClick();
      const confirmDeleteButton = document.querySelector('.modal-delete-button');
      // @ts-ignore
      confirmDeleteButton.click();
      fixture.detectChanges();
      expect(component.activeComponent.deleteItem).toHaveBeenCalled();
    });

    it('should dismiss the dialog when cancel button is clicked', () =>{
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        deleteItem() { }
      };
      component.activeComponent.deleteItem = jasmine.createSpy('deleteItem');

      component.deleteButtonClick();
      const cancelDeleteButton = document.querySelector('.modal-cancel-button');
      //@ts-ignore
      cancelDeleteButton.click();
      fixture.detectChanges();
      const dialogWithButtons = document.querySelectorAll('.dx-overlay-wrapper .dx-button');
      expect(dialogWithButtons.length).toBe(0);
    });
  });

  describe('setSelectedFilter', () => {
    it('should call the itemManagerFacade setting the filter to the value passed in from when the add item is clicked and an item type selected', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItemFilter = jasmine.createSpy('setSelectedItemFilter');


      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;

      component.setSelectedFilter("Test item type");

      expect(itemManagerFacadeStub.setSelectedItemFilter).toHaveBeenCalledWith("Test item type");
    }));
  });

  describe('mousedown', () => {
    it('should set the selected Item in state to undefined if event.value equals selected and call clear selected item on the child component', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;

      component.activeComponent = <any>{
        clearSelectedItem() { }
      };

      component.activeComponent.clearSelectedItem = jasmine.createSpy('clearSelectedItem');
      component.mousedown({
        value: "selected"
      });

      expect(itemManagerFacadeStub.setSelectedItem).toHaveBeenCalledWith(undefined);
      expect(component.activeComponent.clearSelectedItem).toHaveBeenCalled();

    }));

    it('should not set the selected Item in state to undefined if event is null and not call clear selected item on the child component', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;

      component.activeComponent = <any>{
        clearSelectedItem() { }
      };

      component.activeComponent.clearSelectedItem = jasmine.createSpy('clearSelectedItem');
      component.mousedown(null);

      expect(itemManagerFacadeStub.setSelectedItem).not.toHaveBeenCalled();
      expect(component.activeComponent.clearSelectedItem).not.toHaveBeenCalled();

    }));

    it('should not set the selected Item in state to undefined if event.value does not equal selected and not call clear selected item on the child component', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.get(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;

      component.activeComponent = <any>{
        clearSelectedItem() { }
      };

      component.activeComponent.clearSelectedItem = jasmine.createSpy('clearSelectedItem');
      component.mousedown({
        value: "not selected"
      });

      expect(itemManagerFacadeStub.setSelectedItem).not.toHaveBeenCalled();
      expect(component.activeComponent.clearSelectedItem).not.toHaveBeenCalled();

    }));
  });





});
