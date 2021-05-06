import { async, TestBed } from '@angular/core/testing';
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
import { ItemManagerStateService } from '../../application-services/item-manager-state.service';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { FavoriteViewModel } from 'libs/hcui/item-manager/data-access/src/lib/models/favorite.model';

class MockItemManagerFacade {
  addTakeoffList = undefined;
  loadTakeoffLists = jasmine.createSpy('loadTakeoffLists');
  setSelectedArea = jasmine.createSpy();
  get takeoffLists$() {
    return of();
  }
  setHeader(header: string) {}
  setBreadcrumbs(breadcrumbs: string) {}
}

describe('TakeoffListsComponent', () => {
  beforeEach(async(() => {
    const itemManagerFacade = new MockItemManagerFacade();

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
        MockComponent(GridViewComponent),
        UniqueItemNameStubDirective
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ItemManagerFacade, useValue: itemManagerFacade },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ItemManagerStateService, useFactory: () => itemManagerStateService },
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
    }).compileComponents();
  }));

  beforeEach(() => {});

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffListsComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('Constructor', () => {
    it('should set the companyIndustry', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      expect(component.companyIndustry).toBe("Electrical");
    });
  });

  describe('ngOnInit', () => {
    it('Should create an array of industries', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();

      expect(component.industryList).toEqual([
        { industry: "Mechanical", localisedIndustry: "region.mechanical" },
        { industry: "Electrical", localisedIndustry: "region.electrical" }
      ]);
    });
  });

  describe('ngOnDestroy', () => {
    it('Should set alive to false on destroy', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
      component.alive = true;

      component.ngOnDestroy();
      expect(component.alive).toBe(false);
    });
  });

  describe('Modal Submit Button', () => {
    it('should be disabled if there is no input or only empty/whitespace', () => {
      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;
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
      expect(component.modalParameters.list$).toEqual(component.takeoffLists$); //Needs to be changed when takeoffLists$ is reimplemented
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

  it('should display a title for the take off lists if takeoffLists$ has elements', async () => {
    const itemManagerFacade = TestBed.inject(ItemManagerFacade);
    spyOnProperty(itemManagerFacade, "takeoffLists$").and.returnValue(of([{}, {}]));

    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();
    fixture.whenStable();

    const listComponent = fixture.debugElement.query(By.directive(GridViewComponent)).injector.get(GridViewComponent);
    expect(listComponent.title).toBeDefined();
  });

  it('should display the take off lists as a card view if takeoffLists$ has elements', () => {
    const itemManagerFacade = TestBed.inject(ItemManagerFacade);
    spyOnProperty(itemManagerFacade, "takeoffLists$").and.returnValue(of([{}, {}]));

    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();

    const listComponent = fixture.debugElement.query(By.directive(GridViewComponent)).injector.get(GridViewComponent);
    expect(listComponent.gridStyle).toEqual('card');
  });

  it('should provide a list of takeoff lists', async () => {
    const facadeStub = TestBed.inject(ItemManagerFacade);
    spyOnProperty(facadeStub, 'takeoffLists$').and.returnValue(of([{ id: '1', name: 'list a' }]));

    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();
    fixture.whenStable();

    const listComponent = fixture.debugElement.query(By.directive(GridViewComponent)).injector.get(GridViewComponent);

    expect(listComponent.items).toEqual([{id:"12345", name: "test", industry: "Electrical"}]);
   // expect(listComponent.items).toEqual([{ id: '1', name: 'list a',  }]); reimplements when takeoffLists$ is reimplemented
  });

  it('should display the name of takeoff list items', async () => {
    const facadeStub = TestBed.inject(ItemManagerFacade);
    spyOnProperty(facadeStub, 'takeoffLists$').and.returnValue(of([{ id: '1', name: 'list a' }]));

    const fixture = TestBed.createComponent(TakeoffListsComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const listComponent = fixture.debugElement.query(By.directive(GridViewComponent)).injector.get(GridViewComponent);

    expect(listComponent.displayName).toEqual('name');
  });

  it('should set the currently active area to be Takeoff Lists', () => {
    const itemManagerFacade = TestBed.inject(ItemManagerFacade);

    TestBed.createComponent(TakeoffListsComponent);
    expect(itemManagerFacade.setSelectedArea).toHaveBeenCalledWith({
      id: '',
      isItemList: false,
      type: AreaType.TakeoffLists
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

  describe('selectTakeOffList', () => {
    it('should set the selected item in state to the takkeoff list id ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      component.selectTakeOffList(<any>{ id: 'takeoff list id' });

      expect(itemManagerFacadeStub.setSelectedItem).toHaveBeenCalledWith('takeoff list id');
    });

    it('should set the selected item in state to undefined if the takeoff list is null', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      component.selectTakeOffList(null);

      expect(itemManagerFacadeStub.setSelectedItem).toHaveBeenCalledWith(undefined);
    });
  });

  describe('clearSelectedItem', () => {
    it('should set the selected item to undefined ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      component.clearSelectedItem();

      expect(itemManagerFacadeStub.setSelectedItem).toHaveBeenCalledWith(undefined);
    });

    it('should set the selected item in state to undefined if the takeoff list is null', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(TakeoffListsComponent);
      const component = fixture.componentInstance;

      component.selectTakeOffList(null);

      expect(itemManagerFacadeStub.setSelectedItem).toHaveBeenCalledWith(undefined);
    });
  });
});
