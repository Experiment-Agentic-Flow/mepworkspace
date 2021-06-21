import { async, TestBed, fakeAsync, tick } from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContentPaneComponent } from '../.././components/content-pane/content-pane.component';
import { UniqueItemNameStubDirective } from '../../components/item-manager-modal/unique-item-name-stub.directive';
import { ItemManagerComponent } from './item-manager.component';
import { AreaType, ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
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
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { ItemManagerListComponent } from '../../components/item-list/item-list.component';
import { MockComponent } from 'ng-mocks';
import { NavigationBreadcrumbsComponent } from '@hcworkspace/shared/ui';
import { StateService } from '../../application-services/state.service';
import { MEPToolbarItem } from '@hcworkspace/hcui/shared/ui';

describe('ItemManagerComponent', () => {
  beforeEach(async(() => {

    const toolbarItems = [
      {
        location: "after",
        template: "deleteAction",
        disableItem$: true,
        tooltipText: "testDelete"
      },
      {
        location: "after",
        template: "editAction",
        disableItem$: false,
        tooltipText: "testEdit"
      },
      {
        location: "after",
        template: "createAction",
        text: "testCreate"
      }
    ] as MEPToolbarItem[];

    const itemManagerFacadeStub = <any>{
      childFolders$: of([]),
      currentFolderInfo$: of({}),
      activeArea$: of({}),
      breadCrumbs$: of(""),
      toolbarItems$: of(toolbarItems),
      loadFolder() { },
      saveFolder() { },
      editFolder() { },
      setSelectedArea() { },
      createCustomItemModalState$: of(),
      openCreateCustomItemModal: () => {},
      closeCreateCustomItemModal: () => {},
      selectedItemId$: of(),
      header$: of()
    };

    const stateServiceStub = <any>{
      featureFavoriteListMgmt$: of()
    }

    const regionServiceStub = <any>{
      region$: of()
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule,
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
        TranslocoLocaleModule.init()
      ],
      declarations: [ItemManagerComponent,
        ContentPaneComponent,
        ItemManagerListComponent,
        ItemManagerModalComponent,
        UniqueItemNameStubDirective,
        MockComponent(NavigationBreadcrumbsComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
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
    it('should include the "Favorites" nav data item for users in non-Swiss region with the feature flag', () => {
      const stateServiceStub = <StateService>TestBed.inject(StateService);
      stateServiceStub.featureFavoriteListMgmt$ = of(true);
      stateServiceStub.isSwissRegion$ = of(false);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.header$ = of('');
      fixture.detectChanges();

      expect(component.navDataItems.length).toEqual(2);
      expect(component.navDataItems.some(item=>item.path==="/mycontent")).toEqual(true);
      expect(component.navDataItems.some(item=>item.path==="favorites")).toEqual(true);
    });

    it('should NOT include the "Favorites" nav data item for users in non-Swiss regions WITHOUT the feature flag', () => {
      const stateServiceStub = <StateService>TestBed.inject(StateService);
      stateServiceStub.featureFavoriteListMgmt$ = of(false);
      stateServiceStub.isSwissRegion$ = of(false);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.header$ = of('');
      fixture.detectChanges();

      expect(component.navDataItems.length).toEqual(1);
      expect(component.navDataItems.some(item=>item.path==="/mycontent")).toEqual(true);
      expect(component.navDataItems.some(item=>item.path==="favorites")).toEqual(false);
    });

    it('should NOT include the "Favorites" nav data item for users in the Swiss region with the feature flag', () => {
      const stateServiceStub = <StateService>TestBed.inject(StateService);
      stateServiceStub.featureFavoriteListMgmt$ = of(true);
      stateServiceStub.isSwissRegion$ = of(true);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.header$ = of('');
      component.ngOnInit();
      fixture.detectChanges();

      expect(component.navDataItems.length).toEqual(1);
      expect(component.navDataItems.some(item=>item.path==="/mycontent")).toEqual(true);
      expect(component.navDataItems.some(item=>item.path==="favorites")).toEqual(false);
    });

    it('should NOT include the "Favorites" nav data item for users in Swiss region without the feature flag', () => {
      const stateServiceStub = <StateService>TestBed.inject(StateService);
      stateServiceStub.featureFavoriteListMgmt$ = of(false);
      stateServiceStub.isSwissRegion$ = of(true);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.header$ = of('');
      component.ngOnInit();
      fixture.detectChanges();
      
      expect(component.navDataItems.length).toEqual(1);
      expect(component.navDataItems.some(item=>item.path==="/mycontent")).toEqual(true);
      expect(component.navDataItems.some(item=>item.path==="favorites")).toEqual(false);
    });

    it('should set isToolbarDisabled to false if selectedItemId$ is not null', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.selectedItemId$ = of('test');
      component.isToolbarDisabled = true;
      component.alive = true;

      fixture.detectChanges();

      expect(component.isToolbarDisabled).toBe(false);
    });

    it('should set isToolbarDisabled to true if selectedItemId$ is null', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.selectedItemId$ = of(null);
      component.isToolbarDisabled = false;
      component.alive = true;

      fixture.detectChanges();

      expect(component.isToolbarDisabled).toBe(true);
    });

    it('should configure the toolbar items', fakeAsync(() => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      tick(6);

      expect(component.toolbarItems.length).toEqual(3);
    }));
  });

  describe('Add New Button', () => {
    it('should be hidden when the active area is Item Lists', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = <any>of({ id: '', isItemList: false, type: AreaType.ItemLists });
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.header$ = of('');
      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();

      const addNewButton = fixture.debugElement.nativeElement.querySelector('#itemMgrAddNew');
      expect(addNewButton).toBeNull();
    }));

    it('should have a dropdown when the active area is Item Library ', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = <any>of({ id: '', isItemList: false, type: AreaType.ItemLibrary });
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.header$ = of('');
      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();

      const addNewDropDown = fixture.debugElement.nativeElement.querySelector('#itemMgrAddNewDropDown');
      expect(addNewDropDown).not.toBeNull();
    }));

    it('should NOT have a dropdown when the active area is Favorite Lists', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = <any>of({ id: '', isItemList: false, type: AreaType.FavoriteLists });
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{ addItem() { } }
      component.header$ = of('');

      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();

      const addNewDropDown = fixture.debugElement.nativeElement.querySelector('#itemMgrAddNewDropDown');
      expect(addNewDropDown).toBeNull();
    }));

    it('should NOT show the nav sidebar when the active area is Item List', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = <any>of({ id: '', isItemList: true, type: AreaType.ItemLists });
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{ addItem() { } }
      component.header$ = of('');

      fixture.detectChanges();
      tick(10);
      fixture.detectChanges();

      const navSidebar = fixture.debugElement.nativeElement.querySelector('#itemMgrNavSidebar');
      expect(navSidebar).toBeNull();
    }));

    it('should call addItem on the active component when clicked and the active area is Favorite Lists', fakeAsync(async () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = <any>of({ id: '', isItemList: false, type: AreaType.FavoriteLists });
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;


      component.header$ = of('');
      component.activeComponent = <any>{
        clearSelectedItem() { },
        addItem: jasmine.createSpy('addItem')
      };

      fixture.detectChanges();
      tick(50);
      fixture.detectChanges();
      const actionToolBar = fixture.debugElement.query(By.css('#actionToolBar'));
      actionToolBar.triggerEventHandler('actionItemClicked','create');

     fixture.detectChanges();

      expect(component.activeComponent.addItem).toHaveBeenCalled();
    }));

    it('should call addItem on the active component with the list option "folder"', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = <any>of({ id: '', isItemList: false, type: AreaType.ItemLibrary });
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.header$ = of('');
      component.activeComponent = <any>{
        addItem: jasmine.createSpy('addItem'),
        clearSelectedItem() { }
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
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = <any>of({ id: '', isItemList: false, type: AreaType.ItemLibrary });
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.header$ = of('');
      component.activeComponent = <any>{
        addItem: jasmine.createSpy('addItem'),
        clearSelectedItem() { }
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

  describe('mousedown', () => {
    it('should set the selected Item in state to undefined if event.value equals selected and call clear selected item on the child component', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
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
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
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
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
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

  describe ('create new item', () => {

    it('should display the Create Item button when on the Item List url', () =>{
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      const element = fixture.debugElement;
      component.header$ = of('');
      spyOn(component, 'isItemListUrl').and.returnValue(true);
      fixture.detectChanges();

      const createButton = element.query(By.css('#btnCreateCustomItem'));
      expect(createButton).toBeTruthy();
    });

    it('should call openCreateCustomItemModal method on the item manager facade when the create item button is clicked', () =>{
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      const element = fixture.debugElement;
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);

      const openPanelSpy = spyOn(itemManagerFacade, 'openCreateCustomItemModal');

      component.header$ = of('');
      spyOn(component, 'isItemListUrl').and.returnValue(true);
      fixture.detectChanges();

      const createButton = element.query(By.css('#btnCreateCustomItem'));
      createButton.triggerEventHandler('click', null);
      fixture.detectChanges();
      expect(openPanelSpy).toHaveBeenCalled();
    });

    it('should call closeCreateCustomItemModal method on the item manager facade when createCustomItem is called and sidePanelOpen is false', () =>{
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      const element = fixture.debugElement;
      component.sidePanelOpen = true;
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);

      const closePanelSpy = spyOn(itemManagerFacade, 'closeCreateCustomItemModal');

      component.header$ = of('');
      spyOn(component, 'isItemListUrl').and.returnValue(true);
      component.createCustomItem();
      fixture.detectChanges();

      expect(closePanelSpy).toHaveBeenCalled();
    });

  });

  describe('onActionItemClicked()', () => {
    it('should call addNewClicked() if action is create', () =>{
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      const addSpy = spyOn(component, 'addNewClicked');

      component.onActionItemClicked('create');

      expect(addSpy).toHaveBeenCalled();
    });

    it('should call editButtonClick() if action is edit', () =>{
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      const editSpy = spyOn(component, 'editButtonClick');

      component.onActionItemClicked('edit');

      expect(editSpy).toHaveBeenCalled();
    });

    it('should call deleteButtonClick() if action is delete', () =>{
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      const deleteSpy = spyOn(component, 'deleteButtonClick');

      component.onActionItemClicked('delete');

      expect(deleteSpy).toHaveBeenCalled();
    });

  })
});
