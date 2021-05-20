import { async, ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { UniqueItemNameStubDirective } from '../../components/item-manager-modal/unique-item-name-stub.directive';
import { TakeoffListsComponent } from './takeoff-lists.component';
import { AreaType, ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG, TRANSLOCO_LOADER } from '@ngneat/transloco';
import { AppSettingsStateService } from '@hcworkspace/application-settings';
import { DxPopupModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { EMPTY, of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { GridViewComponent } from '@hcworkspace/share';
import { MockComponent } from 'ng-mocks';
import { ItemManagerModalComponent } from '../../components/item-manager-modal/item-manager-modal.component';
import { StateService } from '../../application-services/state.service';
import { FavoriteViewModel } from 'libs/hcui/item-manager/data-access/src/lib/models/favorite.model';
import { FavouritesGridConfig } from './configuration/favourites-grid.config';
import { MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { RouterTestingModule } from '@angular/router/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { MEPToolbarItem } from 'libs/hcui/shared/ui/src/lib/components/mep-grid/options/toolbar-options';


describe('TakeoffListsComponent', () => {
  let component: TakeoffListsComponent;
  let fixture: ComponentFixture<TakeoffListsComponent>;
  beforeEach(() => {

    const favouritesGridConfigStub = {
      getGridOptions() {return {
        editing: {
          mode:""
        },
        scrolling: {
          showScrollbar:"",
          rowRenderingMode: "",
          mode: ""
        },
        paging:{
          pageSize: 0
        },
        remoteOperations: false,
        wordWrapEnabled: true,
        hoverStateEnabled: false

      } }
    }

    const router: Router = <any>{
      navigateByUrl() { }
    };

    const itemManagerFacadeStub = {
      addTakeoffList: undefined,
      loadTakeoffLists() {},
      setSelectedArea() {},
      takeoffLists$: of(<any>[]),
      setHeader(header: string) {},
      setBreadcrumbs(breadcrumbs: string) {},
      setToolbarItems(toolbarItems: MEPToolbarItem[]) {},
      selectedItemId$: of(null)

    }

    const itemManagerStateService = {
      companyIndustry$: of("Electrical")
    }

    const translocoServiceStub: TranslocoService = <any>{
      translateObject() {
        return {};
      },
      translate(item) {
        return item;
      },
      getActiveLang() {
        return '';
      },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false
      },
      langChanges$: of()
    };

    const appSettingsStateServiceStub: AppSettingsStateService = <any>{
      selectedCustomer$: of(<any>{ accountId: 'testId123' }),
      isIndustryRequired$: of(true),
      license$: of({
        productSku: '' // Empty productSku should not restrict the region options at all
      })
    };

    TestBed.configureTestingModule({
      imports: [DxPopupModule, FormsModule, TranslocoTestingModule],
      declarations: [
        TakeoffListsComponent,
        ItemManagerModalComponent,
        MockComponent(MEPGridComponent),
        UniqueItemNameStubDirective
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ItemManagerFacade, useValue: itemManagerFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => itemManagerStateService },
        { provide: Router, useFactory: () => router },
        { provide: FavouritesGridConfig, useFactory: () => favouritesGridConfigStub },
        { provide: AppSettingsStateService, useFactory: () => appSettingsStateServiceStub },
        {
          provide: TRANSLOCO_LOADER,
          useFactory: () => {
            return {
              getTranslation() {
                return of();
              }
            };
          }
        }
      ]
    });

    fixture = TestBed.createComponent(TakeoffListsComponent);
    component = fixture.componentInstance;
  });

  beforeEach(() => {});

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Constructor', () => {
    it('should set the companyIndustry', () => {
      expect(component.companyIndustry).toBe("Electrical");
    });

    it('should set the currently active area to be Takeoff Lists', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      spyOn(itemManagerFacade,'setSelectedArea');

      TestBed.createComponent(TakeoffListsComponent);
      expect(itemManagerFacade.setSelectedArea).toHaveBeenCalledWith({
        id: '',
        isItemList: false,
        type: AreaType.TakeoffLists
      });
    });

    it('should call loadTakeoffLists', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      spyOn(itemManagerFacade,'loadTakeoffLists');

      TestBed.createComponent(TakeoffListsComponent);
      expect(itemManagerFacade.loadTakeoffLists).toHaveBeenCalled();
    });

    it('should set the gridoptions', () => {
      const gridConfigFactory = TestBed.inject(FavouritesGridConfig);
      spyOn(gridConfigFactory,'getGridOptions').and.returnValue(<any>{
        editing: {
          mode:""
        },
        scrolling: {
          showScrollbar:"",
          rowRenderingMode: "",
          mode: ""
        },
        paging:{
          pageSize: 0
        },
        remoteOperations: false,
        wordWrapEnabled: true,
        hoverStateEnabled: false
      });

      TestBed.createComponent(TakeoffListsComponent);
      expect(gridConfigFactory.getGridOptions).toHaveBeenCalled();
      expect(component.gridOptions).toEqual(<any>{
        editing: {
          mode:'cell'
        },
        scrolling: {
          showScrollbar:"onHover",
          rowRenderingMode: "",
          mode: ""
        },
        paging:{
          pageSize: 100
        },
        remoteOperations: true,
        wordWrapEnabled: false,
        hoverStateEnabled: true,
        onRowDblClick: component.onRowDblClick
      })
    });
  });

  describe('ngOnInit', () => {
    it('Should create an array of industries', () => {
      component.ngOnInit();

      expect(component.industryList).toEqual([
        { industry: "Mechanical", localisedIndustry: "region.mechanical" },
        { industry: "Electrical", localisedIndustry: "region.electrical" }
      ]);
    });

    it('Should set hasFavourites to true if the favourites list is greater or equal to one', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.takeoffLists$ = of(<any>[{id: "12346", industry: "Electrical"}]);
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      component.hasFavourites = false;

      fixture.detectChanges();

      expect(component.hasFavourites).toBe(true);
    });

    it('Should set hasFavourites to false if the favourites list is empty', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.takeoffLists$ = of(<any>[]);

      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      component.hasFavourites = true;


      fixture.detectChanges();
      expect(component.hasFavourites).toBe(false);

    });

    it('Should set hasFavourites to false if the favourites list is null', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.takeoffLists$ = of(null);

      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      component.hasFavourites = true;


      fixture.detectChanges();
      expect(component.hasFavourites).toBe(false);

    });

    it('Should set gridOptions datasource to the takeoffLists and isDataLoaded to true', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.takeoffLists$ = of(<any>[{id: "12346", industry: "Electrical"}]);
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      component.hasFavourites = false;

      fixture.detectChanges();

      expect(component.isDataLoaded).toBe(true);
      expect(component.gridOptions.dataSource).toEqual(<any>[{id: "12346", industry: "region.electrical"}]);
    });

    it('disableToolbarItem$ should emit true if no item is selected', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.selectedItemId$ = of();
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      component.disableToolbarItem$.subscribe((disableToolbar) => {
        expect(disableToolbar).toBe(true);
      });
    });

    it('disableToolbarItem$ should emit false if an item is selected', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.selectedItemId$ = of("123456");
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      component.disableToolbarItem$.subscribe((disableToolbar) => {
        expect(disableToolbar).toBe(false);
      });
    });
  });

  describe('ngOnDestroy', () => {
    it('Should set isAlive to false on destroy', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      component.isAlive = true;

      component.ngOnDestroy();
      expect(component.isAlive).toBe(false);
    });
  });

  describe('Modal Submit Button', () => {
    it('should be disabled if there is no input or only empty/whitespace', () => {
      const test1 = component.submitButtonIsEnabled(null);
      const test2 = component.submitButtonIsEnabled('');
      const test3 = component.submitButtonIsEnabled('  ');

      expect(test1).toEqual(false);
      expect(test2).toEqual(false);
      expect(test3).toEqual(false);
    });

    it('should be enabled when there is input and not only empty/whitespace', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      const test1 = component.submitButtonIsEnabled('____');
      const test2 = component.submitButtonIsEnabled(' name trim front');
      const test3 = component.submitButtonIsEnabled('name trim end     ');

      expect(test1).toEqual(true);
      expect(test2).toEqual(true);
      expect(test3).toEqual(true);
    });
  });

  describe('addItem', () => {
    it('should set the modal parameters', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      component.companyIndustry = "Electrical";

      component.addItem('');

      expect(component.modalParameters.action).toEqual('create');
      expect(component.modalParameters.type).toEqual('');
      expect(component.modalParameters.title).toEqual('itemManager.createList');
      expect(component.modalParameters.name.label).toEqual('name');
      expect(component.modalParameters.name.placeholder).toEqual('itemManager.namePlaceholder');
      expect(component.modalParameters.name.value).toEqual('');
      expect(component.modalParameters.industry.label).toEqual('itemManager.industry');
      expect(component.modalParameters.industry.value).toEqual({ industry: "Electrical", localisedIndustry: 'region.electrical' });
      expect(component.modalParameters.cancel).toEqual('cancel');
      expect(component.modalParameters.submit).toEqual('create');
      expect(component.modalParameters.sender).toEqual(component);
      expect(component.modalParameters.duplicateNameErrorMessage).toEqual('itemManager.takeoffListsDuplicateNameMessage');
      expect(component.modalParameters.list$).toEqual(component.favouriteLists$); //Needs to be changed when takeoffLists$ is reimplemented
    });
  });

  describe('Create New Takeoff List Popup Submit', () => {
    it('should hide the create new takeoff list popup', () => {
      const itemManagerService = TestBed.inject(ItemManagerFacade);
      itemManagerService.addTakeoffList = () => {};
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      const inputData = { name: {value: "test"}, industry: {value: {industry: "Electrical"}} };
      component.modal = <any>{
        instance: {
          hide() {}
        }
      };

      component.modal.instance.hide = jasmine.createSpy('hide');
      component.modalCallback(inputData);
      expect(component.modal.instance.hide).toHaveBeenCalled();
    });

    it('should create a FavoriteViewModel with the data returned from the modal', () => {
      const itemManagerService = TestBed.inject(ItemManagerFacade);
      itemManagerService.addTakeoffList = jasmine.createSpy('addTakeoffList');
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      const createSpy = spyOn(component, "createFavorite");
      const inputData = { name: {value: "test"}, industry: {value: {industry: "Electrical"}} };
      component.modal = <any>{
        instance: {
          hide() {}
        }
      };

      component.modalCallback(inputData);
      expect(createSpy).toHaveBeenCalledWith("test", "Electrical");
    });

    it('should call addTakeoffList with the data returned from the modal', () => {
      const itemManagerService = TestBed.inject(ItemManagerFacade);
      itemManagerService.addTakeoffList = jasmine.createSpy('addTakeoffList');
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      const inputData = { name: {value: "test"}, industry: {value: {industry: "Electrical"}} };
      const favoriteViewModel = new FavoriteViewModel();
      spyOn(component, "createFavorite").and.returnValue(favoriteViewModel);
      component.modal = <any>{
        instance: {
          hide() {}
        }
      };

      component.modalCallback(inputData);
      expect(itemManagerService.addTakeoffList).toHaveBeenCalledWith(favoriteViewModel);
    });
  });

  describe('Create New Takeoff List Popup Cancel', () => {
    it('should hide the modal popup', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      component.modal = <any>{
        instance: {
          hide() {}
        }
      };
      component.modal.instance.hide = jasmine.createSpy('hide');

      component.modalHide({});

      expect(component.modal.instance.hide).toHaveBeenCalled();
    });
  });

  describe('onModalHidden', () => {
    it('should null the modalParameters.input', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      component.modalParameters = {
        input: 'NOT NULL'
      };

      expect(component.modalParameters.input).not.toBeNull();
      component.onModalHidden({});
      expect(component.modalParameters.input).toBeNull();
    });
  });

  describe('editItem', () => {
    it('should throw not implemented error', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      expect(component.editItem).toThrowError('Method not implemented.');
    });
  });

  describe('deleteItem', () => {
    it('should throw not implemented error', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      expect(component.deleteItem).toThrowError('Method not implemented.');
    });
  });

  describe('populateNavItems', () => {
    it('should call itemManagerFacade.setHeader passing in the name ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);

      itemManagerFacadeStub.setHeader = jasmine.createSpy('setHeader');

      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      component.populateNavItems();

      expect(itemManagerFacadeStub.setHeader).toHaveBeenCalledWith('');
    });

    it('should call itemManagerFacade.setBreadcrumbs passing in an array of breadcrumbs conataining only the root to takeofflists ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);

      itemManagerFacadeStub.setBreadcrumbs = jasmine.createSpy('setBreadcrumbs');

      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      component.populateNavItems();

      expect(itemManagerFacadeStub.setBreadcrumbs).toHaveBeenCalledWith([
        { name: 'itemManager.takeoffLists', path: '/mycontent/takeofflists' }
      ]);
    });
  });

  describe('onFavouriteListSelected', () => {
    it('should set the selected item in state to the takeoff list id ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            deselectAll(){}
          }
        }
      }
      component.onFavouriteListSelected(<any>[{ id: 'takeoff list id' }]);

      expect(itemManagerFacadeStub.setSelectedItem).toHaveBeenCalledWith('takeoff list id');
    });

    it('should call clearSelectedItem if the takeoff list is empty', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');


      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      component.clearSelectedItem = jasmine.createSpy('setSelectedItem');

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            deselectAll(){}
          }
        }
      }

      component.onFavouriteListSelected([]);

      expect(component.clearSelectedItem).toHaveBeenCalled();
    });

    it('should call clearSelectedItem if the takeoff list is null', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');


      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      component.clearSelectedItem = jasmine.createSpy('setSelectedItem');

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            deselectAll(){}
          }
        }
      }

      component.onFavouriteListSelected(null);

      expect(component.clearSelectedItem).toHaveBeenCalled();
    });
  });

  describe('clearSelectedItem', () => {
    it('should set the selected item to undefined and deselect all rows on the grid', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            deselectAll(){}
          }
        }
      }

      component.mepGrid.dxGrid.instance.deselectAll = jasmine.createSpy('deselectAll');

      component.clearSelectedItem();

      expect(itemManagerFacadeStub.setSelectedItem).toHaveBeenCalledWith(undefined);
      expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalled();
    });
  });

  describe('onRowDblClick()', () => {
    it('should navigate to the favorite items component with the selected favorite list ID', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      const routerStub = <Router>TestBed.inject(Router);
      const routeSpy = spyOn(routerStub, 'navigateByUrl');
      const expected = "asdf123";
      const fakeEvent = { data: { id: expected } };

      component.onRowDblClick(fakeEvent);

      expect(routeSpy).toHaveBeenCalledWith(`/mycontent/takeofflists/${expected}`);
    });
  });
});
