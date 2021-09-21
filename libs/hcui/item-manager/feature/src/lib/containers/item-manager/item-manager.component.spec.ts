import { waitForAsync, TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import { getValue, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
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
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { Component, Input } from '@angular/core';
import { dxToolbarItem } from 'devextreme/ui/toolbar';

@Component({ selector: 'mep-slider-panel', template: '' })
class SliderPanelStub {
  @Input() canTrapFocus: boolean= false;
  @Input() slideDirection: string = 'right';
  @Input() panelWidth: string = '300';
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showCloseBtn = true;
  @Input() closePanelTitle: string = null;
  @Input() showMepBusy = false;
  @Input() mepBusySize = 'small';
  @Input() mepBusyPosition = 'centre';
  @Input() translocoRead = null;
  @Input() isOpen = false;
  @Input() isHeaderHidden = false;
}

describe('ItemManagerComponent', () => {
  @Component({ selector: 'mep-toolbar', template: '' })
  class MepToolBarComponentMock {
    @Input() toolbarItems;
    @Input() toolbarHeight;
  }

  beforeEach(() => {

    const itemManagerFacadeStub = <any>{
      childFolders$: of([]),
      currentFolderInfo$: of({}),
      activeArea$: of({}),
      breadCrumbs$: of(""),
      loadFolder() { },
      saveFolder() { },
      editFolder() { },
      setSelectedArea() { },
      selectedItemId$: of(),
      header$: of()
    };

    const stateServiceStub = <any>{
      featureFavoriteListMgmt$: of(),
      clearSelectedEstimate(){}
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
        MockComponent(NavigationBreadcrumbsComponent),
        SliderPanelStub,
        MepToolBarComponentMock
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: MepFeatureApi, useFactory: () => regionServiceStub }
      ]
    })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ItemManagerComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('Constructor', () => {
    it('Should call clearSelectedEstimate', () => {
      const stateService = TestBed.inject(StateService);
      const stateServiceSpy = spyOn(stateService, 'clearSelectedEstimate');
      
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;

      expect(stateServiceSpy).toHaveBeenCalled();
    });

  })

  describe('ngOnInit', () => {
    describe('"Favorites" sidebar link', () => {
      it('should be shown when featureFavoriteListMgmt$ is true', () => {
        const stateServiceStub = <StateService>TestBed.inject(StateService);
        stateServiceStub.featureFavoriteListMgmt$ = of(true);

        const fixture = TestBed.createComponent(ItemManagerComponent);
        const component = fixture.componentInstance;
        component.header$ = of('');
        fixture.detectChanges();

        expect(component.navDataItems.length).toEqual(2);
        expect(component.navDataItems.some(item=>item.path==="/mycontent")).toEqual(true);
        expect(component.navDataItems.some(item=>item.path==="favorites")).toEqual(true);
      });

      it('should not be shown when featureFavoriteListMgmt$ is false', () => {
        const stateServiceStub = <StateService>TestBed.inject(StateService);
        stateServiceStub.featureFavoriteListMgmt$ = of(false);

        const fixture = TestBed.createComponent(ItemManagerComponent);
        const component = fixture.componentInstance;
        component.header$ = of('');
        fixture.detectChanges();

        expect(component.navDataItems.length).toEqual(1);
        expect(component.navDataItems.some(item=>item.path==="/mycontent")).toEqual(true);
        expect(component.navDataItems.some(item=>item.path==="favorites")).toEqual(false);
      });
    });
  });

  describe('isItemLibraryActive$', () => {
    it('should be true if active area is ItemLibrary', async () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = of(<any>{ id: '', isItemList: true, type: AreaType.ItemLibrary });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      // component.activeComponent = <any>{ toolbarItems: [{id: "123456"}] };

      let result;
      component.isItemLibraryActive$.subscribe(isActive => result = isActive);
      fixture.detectChanges();
      await fixture.whenStable();

      expect(result).toBe(true);
    });
  });

  describe('isItemListActive$', () => {
    it('should be true if active area is ItemLists', async () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.activeArea$ = of(<any>{ id: '', isItemList: true, type: AreaType.ItemLists });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{ toolbarItems: [{id: "123456"}] };

      let result;
      component.isItemListActive$.subscribe(isActive => result = isActive);
      fixture.detectChanges();
      await fixture.whenStable();

      expect(result).toBe(true);
    });

    it('should set mep-toolbar items using active component toolbarItems', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{ toolbarItems: [{id: "123456"}] };
      component.isItemListActive$ = of(true);

      fixture.detectChanges();

      const toolbarMock = fixture.debugElement.query(By.directive(MepToolBarComponentMock)).injector.get(MepToolBarComponentMock);
      expect(toolbarMock.toolbarItems).toEqual([{id: "123456"}]);
    });
  });

  describe('isFavoritesActive$', () => {
    [AreaType.FavoriteLists, AreaType.FavoriteItems].forEach(areaType => {
      it(`should be true if active area is ${AreaType[areaType]}`, async () => {
        const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
        itemManagerFacadeStub.activeArea$ = of(<any>{ id: '', isItemList: true, type: areaType });
        const fixture = TestBed.createComponent(ItemManagerComponent);
        const component = fixture.componentInstance;
        component.activeComponent = <any>{ toolbarItems: [{id: "123456"}] };
  
        let result;
        component.isFavoritesActive$.subscribe(isActive => result = isActive);
        fixture.detectChanges();
        await fixture.whenStable();
  
        expect(result).toBe(true);
      });
    });

    it('should set mep-toolbar items using active component toolbarItems', () => {
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{ toolbarItems: [{id: "123456"}] };
      component.isFavoritesActive$ = of(true);

      fixture.detectChanges();

      const toolbarMock = fixture.debugElement.query(By.directive(MepToolBarComponentMock)).injector.get(MepToolBarComponentMock);
      expect(toolbarMock.toolbarItems).toEqual([{id: "123456"}]);
    });
  });

  describe('Add New Button', () => {
    it('should be hidden when the active area is Item Lists', async () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.header$ = of('');
      component.activeComponent = <any>{ toolbarItems: [{id: "123456"}] };
      component.isItemListActive$ = of(true);

      await fixture.whenStable();

      const addNewButton = fixture.debugElement.nativeElement.querySelector('#itemMgrAddNew');
      expect(addNewButton).toBeNull();
    });

    // it('should show the Create Item button when Item List is the active area', async () =>{
    //   const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
    //   itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
    //   const fixture = TestBed.createComponent(ItemManagerComponent);
    //   const component = fixture.componentInstance;
    //   component.header$ = of('');
    //   component.activeComponent = <any>{ toolbarItems: [{id: "123456"}] };
    //   component.isItemListActive$ = of(true);

    //   fixture.detectChanges();
    //   await fixture.whenStable();

    //   const createButton = fixture.debugElement.nativeElement.querySelector('#btnCreateCustomItem');
    //   expect(createButton).toBeTruthy();
    // });

    it('should have a dropdown when the active area is Item Library ', async () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.header$ = of('');
      component.isItemLibraryActive$ = of(true);

      fixture.detectChanges();
      await fixture.whenStable();
      
      const addNewDropDown = fixture.debugElement.nativeElement.querySelector('#itemMgrAddNewDropDown');
      expect(addNewDropDown).not.toBeNull();
    });

    it('should NOT have a dropdown when the active area is Favorite Lists', async () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{ addItem() { }, toolbarItems: [{id: "123456"}] }
      component.header$ = of('');
      component.isFavoritesActive$ = of(true);

      await fixture.whenStable();

      const addNewDropDown = fixture.debugElement.nativeElement.querySelector('#itemMgrAddNewDropDown');
      expect(addNewDropDown).toBeNull();
    });

    it('should NOT show the nav sidebar when the active area is Item List', async () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{ addItem() { } }
      component.header$ = of('');
      component.activeComponent = <any>{ toolbarItems: [{id: "123456"}] };
      component.isItemListActive$ = of(true);

      await fixture.whenStable();

      const navSidebar = fixture.debugElement.nativeElement.querySelector('#itemMgrNavSidebar');
      expect(navSidebar).toBeNull();
    });

    it('should call addItem on the active component when clicked and the active area is Favorite Lists', async () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.header$ = of('');
      component.activeComponent = <any>{
        clearSelectedItem() { },
        addItem: jasmine.createSpy('addItem'),
        toolbarItems: [{id: "123456"}]
      };
      component.isFavoritesActive$ = of(true);

      fixture.detectChanges();
      await fixture.whenStable();

      const actionToolBar = fixture.debugElement.query(By.css('#actionToolBar'));
      actionToolBar.triggerEventHandler('actionItemClicked','create');
      expect(component.activeComponent.addItem).toHaveBeenCalled();
    });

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
    it('should do nothing if active area is not Item Library', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        clearSelectedItem: jasmine.createSpy('clearSelectedItem'),
        activeArea: { type: null }
      };

      component.mousedown({ value: "selected" });

      expect(itemManagerFacadeStub.setSelectedItem).not.toHaveBeenCalled();
      expect(component.activeComponent.clearSelectedItem).not.toHaveBeenCalled();
    });

    it('should set selectedItem on state to undefined and clear selected item on the child component', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        clearSelectedItem: jasmine.createSpy('clearSelectedItem'),
        activeArea: { type: AreaType.ItemLibrary }
      };

      component.mousedown({ value: "selected" });

      expect(itemManagerFacadeStub.setSelectedItem).toHaveBeenCalledWith(undefined);
      expect(component.activeComponent.clearSelectedItem).toHaveBeenCalled();
    }));

    it('should NOT set selectedItem on state to undefined nor clear selected item on the child component if input event is falsy', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        clearSelectedItem: jasmine.createSpy('clearSelectedItem'),
        activeArea: { type: AreaType.ItemLibrary }
      };

      component.mousedown(null);

      expect(itemManagerFacadeStub.setSelectedItem).not.toHaveBeenCalled();
      expect(component.activeComponent.clearSelectedItem).not.toHaveBeenCalled();
    }));

    it('should NOT set selectedItem on state to undefined nor clear selected item on the child component if input event.value is falsy', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        clearSelectedItem: jasmine.createSpy('clearSelectedItem'),
        activeArea: { type: AreaType.ItemLibrary }
      };

      component.mousedown({ value: "not selected" });

      expect(itemManagerFacadeStub.setSelectedItem).not.toHaveBeenCalled();
      expect(component.activeComponent.clearSelectedItem).not.toHaveBeenCalled();
    }));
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

    it('should call importFiles in the activecomponent  if action is importList', () =>{
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{ importFiles() { } }
      const importSpy = spyOn(component.activeComponent, 'importFiles');

      component.onActionItemClicked('importList');

      expect(importSpy).toHaveBeenCalled();
    });
  })
});
