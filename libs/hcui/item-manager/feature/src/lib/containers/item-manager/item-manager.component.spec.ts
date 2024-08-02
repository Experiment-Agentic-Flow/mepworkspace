import { TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@ngneat/transloco';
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
  DxFileUploaderModule,
} from 'devextreme-angular';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { ItemManagerModalComponent } from '../../components/item-manager-modal/item-manager-modal.component';
import { FormsModule } from '@angular/forms';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ItemManagerListComponent } from '../../components/item-list/item-list.component';
import { MockComponent, MockService } from 'ng-mocks';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { StateService } from '../../application-services/state.service';
import { Component, Input, signal } from '@angular/core';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';

@Component({ selector: 'mep-slider-panel', template: '' })
class SliderPanelStub {
  @Input() canTrapFocus: boolean = false;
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
}

describe('ItemManagerComponent', () => {
  @Component({ selector: 'mep-toolbar', template: '' })
  class MepToolBarComponentMock {
    @Input() toolbarItems;
    @Input() toolbarHeight;
  }

  let applicationSettingsApi: ApplicationSettingsApi;

  beforeEach(() => {
    const itemManagerFacadeStub = <any>{
      childFolders$: of([]),
      currentFolderInfo$: of({}),
      breadCrumbs$: of(''),
      loadFolder() {},
      saveFolder() {},
      editFolder() {},
      selectedItemId$: of()
    };

    const stateServiceStub = <any>{
      clearSelectedEstimate() {},
      companySettings$: of({}),
      accessCraftTableEnabled$: of(true),
    };

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      get region() {
        return signal('US' as const);
      },
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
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
        TranslocoLocaleModule,
      ],
      declarations: [
        ItemManagerComponent,
        ContentPaneComponent,
        ItemManagerListComponent,
        ItemManagerModalComponent,
        UniqueItemNameStubDirective,
        MockComponent(MepBreadcrumbComponent),
        SliderPanelStub,
        MepToolBarComponentMock,
      ],
      providers: [
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ApplicationSettingsApi, useFactory: () => applicationSettingsApi },
      ],
    }).compileComponents();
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
  });

  describe('onActivate', () => {
    let fixture;
    let component;
    beforeEach(() => {
      fixture = TestBed.createComponent(ItemManagerComponent);
      component = fixture.componentInstance;
      component.isItemListActive = false;
      component.isItemLibraryActive = false;
      component.isFavoritesActive = false;
    });

    it('should set the activeComponent to the current child component', fakeAsync(() => {
      const childComponent = <any>{
        activeArea: { type: null },
      };
      component.activeComponent = null;

      component.onActivate(childComponent);
      flush();

      expect(component.activeComponent).toEqual(childComponent);
    }));

    [
      { active: true, area: AreaType.ItemLists, variable: 'isItemListActive' },
      { active: false, area: AreaType.ItemLibrary, variable: 'isItemListActive' },
      { active: true, area: AreaType.ItemLibrary, variable: 'isItemLibraryActive' },
      { active: false, area: AreaType.ItemLists, variable: 'isItemLibraryActive' },
      { active: true, area: AreaType.FavoriteLists, variable: 'isFavoritesActive' },
      { active: false, area: AreaType.ItemLibrary, variable: 'isFavoritesActive' },
      { active: true, area: AreaType.FavoriteItems, variable: 'isFavoritesActive' },
      { active: false, area: AreaType.ItemLibrary, variable: 'isFavoritesActive' },
      { active: false, area: AreaType.ItemLists, variable: 'showNavSidebar' },
      { active: true, area: AreaType.ItemLibrary, variable: 'showNavSidebar' },
    ].forEach(({ active, area, variable }) => {
      it(`should set ${variable} to ${active} if active area is ${AreaType[area]}`, fakeAsync(() => {
        const componentReference = { activeArea: { type: area } };

        component.onActivate(componentReference);
        flush();

        expect(component[variable]).toBe(active);
      }));
    });
  });

  describe('Add New Button', () => {
    it('should be hidden when the active area is Item Lists', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{ toolbarItems: [{ id: '123456' }] };
      component.isItemListActive = true;

      const addNewButton = fixture.debugElement.nativeElement.querySelector('#itemMgrAddNew');
      expect(addNewButton).toBeNull();
    });

    it('should have a dropdown when the active area is Item Library ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.isItemLibraryActive = true;

      fixture.detectChanges();

      const addNewDropDown = fixture.debugElement.nativeElement.querySelector('#itemMgrAddNewDropDown');
      expect(addNewDropDown).not.toBeNull();
    });

    it('should NOT have a dropdown when the active area is Favorite Lists', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });
      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{ addItem() {}, toolbarItems: [{ id: '123456' }] };
      component.isFavoritesActive = true;

      const addNewDropDown = fixture.debugElement.nativeElement.querySelector('#itemMgrAddNewDropDown');
      expect(addNewDropDown).toBeNull();
    });

    it('should call addItem on the active component with the list option "folder"', fakeAsync(() => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });

      const stateService = TestBed.inject(StateService);
      stateService.companySettings$ = of({
        region: Discriminator.CA,
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [DiscriminatorIndustry.Electrical],
      } as CompanySettings);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        addItem: jasmine.createSpy('addItem'),
        clearSelectedItem() {},
      };
      component.isItemLibraryActive = true;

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
      itemManagerFacadeStub.currentFolderInfo$ = <any>of({ parentFolders: [] });

      const stateService = TestBed.inject(StateService);
      stateService.companySettings$ = of({
        region: Discriminator.US,
        industry: DiscriminatorIndustry.Electrical,
        selectedIndustries: [DiscriminatorIndustry.Electrical],
      } as CompanySettings);

      const fixture = TestBed.createComponent(ItemManagerComponent);
      const component = fixture.componentInstance;
      component.activeComponent = <any>{
        addItem: jasmine.createSpy('addItem'),
        clearSelectedItem() {},
      };
      component.isItemLibraryActive = true;

      fixture.detectChanges();
      tick(50);
      fixture.detectChanges();

      const addNewList = fixture.debugElement.nativeElement.querySelector('#addNewItemListOption');
      addNewList.click();
      fixture.detectChanges();

      expect(component.activeComponent.addItem).toHaveBeenCalledWith('itemList');
    }));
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
        editItem() {},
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
        deleteItem() {},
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
        activeArea: { type: null },
      };

      component.mousedown({ value: 'selected' });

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
        activeArea: { type: AreaType.ItemLibrary },
      };

      component.mousedown({ value: 'selected' });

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
        activeArea: { type: AreaType.ItemLibrary },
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
        activeArea: { type: AreaType.ItemLibrary },
      };

      component.mousedown({ value: 'not selected' });

      expect(itemManagerFacadeStub.setSelectedItem).not.toHaveBeenCalled();
      expect(component.activeComponent.clearSelectedItem).not.toHaveBeenCalled();
    }));
  });
});
