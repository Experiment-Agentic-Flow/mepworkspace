import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UniqueItemNameStubDirective } from '../../components/item-manager-modal/unique-item-name-stub.directive';
import { FavoriteListsComponent } from './favorite-lists.component';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG, TRANSLOCO_LOADER } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { MockComponent } from 'ng-mocks';
import { ItemManagerModalComponent } from '../../components/item-manager-modal/item-manager-modal.component';
import { StateService } from '../../application-services/state.service';
import { ContentLanguage, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { FavouritesGridConfig } from './configuration/favourites-grid.config';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { Router } from '@angular/router';
import { using } from 'jasmine-test-cases';
import { Component, Input, Directive } from '@angular/core';
import { skip, take } from 'rxjs/operators';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

@Component({ selector: 'mep-no-items', template: '' })
class NoItemsStub {
  @Input() message: null;
  @Input() toolbarHeight: 0;
}

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('FavoriteListsComponent', () => {
  let component: FavoriteListsComponent;
  let fixture: ComponentFixture<FavoriteListsComponent>;

  beforeEach(() => {
    const itemManagerStateServiceStub = {
      companySettings$: of(<any>{
        region: 'CA',
        industry: 'Electrical',
        selectedIndustries: [],
      }),
      companyIndustry$: of('Electrical'),
      importFavourites$: of(false),
      customerId$: of('testId123'),
      improveIndustrySelectionEnabled$: of(false),
    };

    const favouritesGridConfigStub = {
      getGridOptions() {
        return {
          editing: {
            mode: '',
          },
          scrolling: {
            showScrollbar: '',
            rowRenderingMode: '',
            mode: '',
          },
          paging: {
            pageSize: 0,
          },
          remoteOperations: false,
          wordWrapEnabled: true,
          hoverStateEnabled: false,
        };
      },
    };

    const router: Router = <any>{
      navigateByUrl() {},
    };

    const itemManagerFacadeStub = {
      addFavoriteList() {},
      loadFavoriteLists() {},
      deleteFavoriteList(favoriteId: string) {},
      setSelectedItem(id: string) {},
      favoriteLists$: of(<any>[]),
      setHeader(header: string) {},
      setBreadcrumbs(breadcrumbs: string) {},
      selectedItemId$: of(null),
      favoriteListsLoaded$: of(true),
      setIsFavoriteDataLoaded(isLoaded) {},
      saveSeedData(files) {},
    };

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
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    const confirmationDialogStub: MepDialogService = <any>{
      deleteConfirmation() {},
    };

    TestBed.configureTestingModule({
      imports: [DxPopupModule, FormsModule, TranslocoTestingModule],
      declarations: [
        FavoriteListsComponent,
        ItemManagerModalComponent,
        MockComponent(MEPGridComponent),
        UniqueItemNameStubDirective,
        NoItemsStub,
        MepSpinnerDirectiveStub,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ItemManagerFacade, useValue: itemManagerFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => itemManagerStateServiceStub },
        { provide: Router, useFactory: () => router },
        { provide: FavouritesGridConfig, useFactory: () => favouritesGridConfigStub },
        { provide: MepDialogService, useValue: confirmationDialogStub },
        {
          provide: TRANSLOCO_LOADER,
          useFactory: () => {
            return {
              getTranslation() {
                return of();
              },
            };
          },
        },
      ],
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FavoriteListsComponent);
    component = fixture.componentInstance;

    window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(undefined);
    window.localStorage.setItem = jasmine.createSpy('setItem');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Constructor', () => {
    it('should set the companyIndustry', () => {
      fixture.detectChanges();
      expect(component.companyIndustry).toBe('Electrical');
    });

    it('should set the companyRegion', () => {
      fixture.detectChanges();
      expect(component.companyRegion).toBe('CA');
    });

    it('should call loadFavoriteLists', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      spyOn(itemManagerFacade, 'loadFavoriteLists');

      TestBed.createComponent(FavoriteListsComponent);
      expect(itemManagerFacade.loadFavoriteLists).toHaveBeenCalled();
    });

    it('should set the gridoptions', () => {
      const gridConfigFactory = TestBed.inject(FavouritesGridConfig);
      spyOn(gridConfigFactory, 'getGridOptions').and.returnValue(<any>{
        editing: {
          mode: '',
        },
        scrolling: {
          showScrollbar: '',
          rowRenderingMode: '',
          mode: '',
        },
        paging: {
          pageSize: 0,
        },
        remoteOperations: false,
        wordWrapEnabled: true,
        hoverStateEnabled: false,
      });

      TestBed.createComponent(FavoriteListsComponent);
      expect(gridConfigFactory.getGridOptions).toHaveBeenCalled();
      expect(component.gridOptions).toEqual(<any>{
        editing: {
          mode: 'cell',
        },
        scrolling: {
          showScrollbar: 'onHover',
          rowRenderingMode: '',
          mode: '',
        },
        paging: {
          pageSize: 100,
        },
        remoteOperations: true,
        wordWrapEnabled: false,
        hoverStateEnabled: true,
        onRowDblClick: component.onRowDblClick,
      });
    });

    it('should set isDataLoaded', () => {
      expect(component.isDataLoaded).toBe(true);
    });

    it('filesLoadCompleted$: should call saveSeedData on the itemManager facade if the files array has items', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      spyOn(itemManagerFacade, 'saveSeedData');

      component.filesLoadCompleted$.next(<any>['file1', 'file2', 'file3']);

      fixture.detectChanges();
      expect(itemManagerFacade.saveSeedData).toHaveBeenCalledWith(<any>['file1', 'file2', 'file3']);
    });

    it('filesLoadCompleted$: call setIsFavoriteDataLoaded on the itemManager facade if the files array is  empty', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      spyOn(itemManagerFacade, 'saveSeedData');
      spyOn(itemManagerFacade, 'setIsFavoriteDataLoaded');

      component.filesLoadCompleted$.next(<any>[]);

      fixture.detectChanges();
      expect(itemManagerFacade.setIsFavoriteDataLoaded).toHaveBeenCalledWith(true);
    });

    it('filesLoadCompleted$: call setIsFavoriteDataLoaded on the itemManager facade if the files array is  null', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      spyOn(itemManagerFacade, 'saveSeedData');
      spyOn(itemManagerFacade, 'setIsFavoriteDataLoaded');

      component.filesLoadCompleted$.next(<any>[]);

      fixture.detectChanges();
      expect(itemManagerFacade.setIsFavoriteDataLoaded).toHaveBeenCalledWith(true);
      expect(itemManagerFacade.saveSeedData).not.toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('should create an array of industries when TruEstImproveIndustrySelection flag is off', () => {
      const stateService = TestBed.inject(StateService);
      stateService.improveIndustrySelectionEnabled$ = of(false);

      component.ngOnInit();

      expect(component.industryList).toEqual([
        { industry: 'Mechanical', localisedIndustry: 'region.mechanical' },
        { industry: 'Electrical', localisedIndustry: 'region.electrical' },
        { industry: 'HVAC', localisedIndustry: 'region.hvac' },
      ]);
      expect(component.allIndustriesList).toEqual([
        { industry: 'Mechanical', localisedIndustry: 'region.mechanical' },
        { industry: 'Electrical', localisedIndustry: 'region.electrical' },
        { industry: 'HVAC', localisedIndustry: 'region.hvac' },
      ]);
    });

    it('should create array of industries matching selected company ones when TruEstImproveIndustrySelection flag is on (single)', () => {
      const stateService = TestBed.inject(StateService);
      stateService.improveIndustrySelectionEnabled$ = of(true);
      stateService.companySettings$ = of(<any>{
        region: 'CA',
        industry: 'Electrical',
        selectedIndustries: ['Electrical'],
      });

      component.ngOnInit();

      expect(component.industryList).toEqual([{ industry: 'Electrical', localisedIndustry: 'region.electrical' }]);
    });

    it('should create array of industries matching selected company ones when TruEstImproveIndustrySelection flag is on (multiple)', () => {
      const stateService = TestBed.inject(StateService);
      stateService.improveIndustrySelectionEnabled$ = of(true);
      stateService.companySettings$ = of(<any>{
        region: 'CA',
        industry: 'Electrical',
        selectedIndustries: ['Electrical', 'Mechanical'],
      });

      component.ngOnInit();

      expect(component.industryList).toEqual([
        { industry: 'Mechanical', localisedIndustry: 'region.mechanical' },
        { industry: 'Electrical', localisedIndustry: 'region.electrical' },
      ]);
      expect(component.allIndustriesList).toEqual([
        { industry: 'Mechanical', localisedIndustry: 'region.mechanical' },
        { industry: 'Electrical', localisedIndustry: 'region.electrical' },
        { industry: 'HVAC', localisedIndustry: 'region.hvac' },
      ]);
    });

    it('should set hasFavourites to true if the favourites list is greater or equal to one', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.favoriteLists$ = of(<any>[{ id: '12346', industry: 'Electrical' }]);
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      component.hasFavourites = false;

      fixture.detectChanges();

      expect(component.hasFavourites).toBe(true);
    });

    it('should set hasFavourites to false if the favourites list is empty', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.favoriteLists$ = of(<any>[]);

      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      component.hasFavourites = true;

      fixture.detectChanges();
      expect(component.hasFavourites).toBe(false);
    });

    it('should set hasFavourites to false if the favourites list is null', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.favoriteLists$ = of(null);

      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      component.hasFavourites = true;

      fixture.detectChanges();
      expect(component.hasFavourites).toBe(false);
    });

    it('should set gridOptions datasource to the favoriteLists and isDataLoaded to true', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.favoriteLists$ = of(<any>[{ id: '12346', industry: 'Electrical' }]);
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      component.hasFavourites = false;

      fixture.detectChanges();

      expect(component.isDataLoaded).toBe(true);
      expect(component.gridOptions.dataSource).toEqual(<any>[{ id: '12346', industry: 'region.electrical' }]);
    });

    it('should set gridOptions datasource to include seed lists with matching companyRegion', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.favoriteLists$ = of(<any>[
        { id: '12346', industry: 'Electrical', region: 'UK', isSeedData: true },
      ]);
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      stateService.companySettings$ = of(<any>{
        region: 'UK',
        industry: 'Electrical',
        selectedIndustries: ['Electrical'],
      });
      component.companyRegion = 'UK';
      component.hasFavourites = false;

      fixture.detectChanges();

      expect(component.isDataLoaded).toBe(true);
      expect(component.gridOptions.dataSource).toEqual(<any>[
        { id: '12346', industry: 'region.electrical', region: 'UK', isSeedData: true },
      ]);
    });

    it('should set gridOptions datasource to exclude seed lists without matching companyRegion', () => {
      const itemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.favoriteLists$ = of(<any>[
        { id: '12346', industry: 'Electrical', region: 'US', isSeedData: true },
      ]);
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      component.companyRegion = 'UK';
      component.hasFavourites = false;

      fixture.detectChanges();

      expect(component.isDataLoaded).toBe(true);
      expect(component.gridOptions.dataSource).toEqual(<any>[]);
    });
  });

  describe('setToolbarItems', () => {
    it('should get the seed tooltip for edit if isSeedData is true', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      component.selectedFavoriteList = { isSeedData: true } as any;

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('itemManagerFeature.favorites.seed.editItemTooltip');
    });

    it('should get the non-seed tooltip for edit if isSeedData is false', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      component.selectedFavoriteList = { isSeedData: false } as any;

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('toolbarTemplates.editItemTooltip');
    });

    it('should get the seed tooltip for delete if isSeedData is true', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      component.selectedFavoriteList = { isSeedData: true } as any;

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('itemManagerFeature.favorites.seed.deleteItemTooltip');
    });

    it('should get the non-seed tooltip for delete if isSeedData is false', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      component.selectedFavoriteList = { isSeedData: false } as any;

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('toolbarTemplates.deleteItemTooltip');
    });

    it('should set disableItem$ on delete and edit to a reference of menuItemDisabled and to of(false) on add item', (done) => {
      component.selectedFavoriteList = { isSeedData: true } as any;

      component.setToolbarItems();

      expect(component.toolbarItems[0].disableItem$).toEqual(component.menuItemDisabled$);
      expect(component.toolbarItems[1].disableItem$).toEqual(component.menuItemDisabled$);

      component.toolbarItems[2].disableItem$.pipe(take(1)).subscribe((result) => {
        expect(result).toEqual(false);
        done();
      });
    });
  });

  describe('ngOnDestroy', () => {
    it('should set isAlive to false on destroy', () => {
      const fixture = TestBed.createComponent(FavoriteListsComponent);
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
      const fixture = TestBed.createComponent(FavoriteListsComponent);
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
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      component.companyIndustry = 'Electrical';
      const languageSpy = spyOn(component, 'setupContentLanguageSelection');

      component.addItem('');

      expect(component.modalParameters.action).toEqual('create');
      expect(component.modalParameters.type).toEqual('');
      expect(component.modalParameters.title).toEqual('itemManagerFeature.favorites.createList');
      expect(component.modalParameters.name.label).toEqual('name');
      expect(component.modalParameters.name.placeholder).toEqual('itemManagerFeature.itemManager.namePlaceholder');
      expect(component.modalParameters.name.value).toEqual('');
      expect(component.modalParameters.industry.label).toEqual('itemManagerFeature.itemManager.industry');
      expect(component.modalParameters.industry.value).toEqual({
        industry: 'Electrical',
        localisedIndustry: 'region.electrical',
      });
      expect(component.modalParameters.cancel).toEqual('cancel');
      expect(component.modalParameters.submit).toEqual('create');
      expect(component.modalParameters.sender).toEqual(component);
      expect(component.modalParameters.duplicateNameErrorMessage).toEqual(
        'itemManagerFeature.favorites.duplicateNameMessage'
      );
      expect(component.modalParameters.list$).toEqual(component.favouriteLists$); //Needs to be changed when favoriteLists$ is reimplemented
      expect(component.modalHeight).toBeTruthy();
      expect(languageSpy).toHaveBeenCalled();
    });

    it(`should set companyIndustry to the 1st value in industryList when selectIndustryEnabled is true AND not found in local storage`, () => {
      const appSettingsStateService = TestBed.inject(StateService);
      appSettingsStateService.improveIndustrySelectionEnabled$ = of(true);

      fixture = TestBed.createComponent(FavoriteListsComponent);
      component = fixture.componentInstance;
      component.industryList = [
        { industry: DiscriminatorIndustry.Electrical, localisedIndustry: 'en.mepEstimates.industry.electrical' },
        { industry: DiscriminatorIndustry.Mechanical, localisedIndustry: 'en.mepEstimates.industry.mechanical' },
      ];
      fixture.detectChanges();
      component.addItem('');

      expect(component.companyIndustry).toEqual('Electrical');
    });

    it(`should set companyIndustry to the previously used industry when selectIndustryEnabled is true`, () => {
      const appSettingsStateService = TestBed.inject(StateService);
      appSettingsStateService.improveIndustrySelectionEnabled$ = of(true);

      fixture = TestBed.createComponent(FavoriteListsComponent);
      component = fixture.componentInstance;
      component.industryList = [
        { industry: DiscriminatorIndustry.Electrical, localisedIndustry: 'en.mepEstimates.industry.electrical' },
        { industry: DiscriminatorIndustry.Mechanical, localisedIndustry: 'en.mepEstimates.industry.mechanical' },
      ];

      window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue('Mechanical');
      fixture.detectChanges();
      component.addItem('');

      expect(component.companyIndustry).toEqual('Mechanical');
    });

    it(`should set companyIndustry to the 1st value in industryList when selectIndustryEnabled is true BUT previously used industry isn't available`, () => {
      const appSettingsStateService = TestBed.inject(StateService);
      appSettingsStateService.improveIndustrySelectionEnabled$ = of(true);

      fixture = TestBed.createComponent(FavoriteListsComponent);
      component = fixture.componentInstance;
      component.industryList = [
        { industry: DiscriminatorIndustry.Electrical, localisedIndustry: 'en.mepEstimates.industry.electrical' },
        { industry: DiscriminatorIndustry.Mechanical, localisedIndustry: 'en.mepEstimates.industry.mechanical' },
      ];

      window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue('Another');
      fixture.detectChanges();
      component.addItem('');

      expect(component.companyIndustry).toEqual('Electrical');
    });
  });

  describe('editItem', () => {
    it('should set the modal parameters with TruEstImproveIndustrySelection flag off', () => {
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const appSettingsStateService = TestBed.inject(StateService);
      const component = fixture.componentInstance;
      component.selectedFavoriteList = <any>{ industry: 'Électricité', name: 'Favorito' };
      appSettingsStateService.improveIndustrySelectionEnabled$ = of(false);

      const languageSpy = spyOn(component, 'setupContentLanguageSelection');
      component.industryList = [{ industry: 'Electrical', localisedIndustry: 'Électricité' }];
      component.allIndustriesList = [
        { industry: 'Electrical', localisedIndustry: 'Électricité' },
        { industry: 'Mechanical', localisedIndustry: 'CVS' },
      ];

      component.editItem();
      fixture.detectChanges();

      expect(component.modalParameters.action).toEqual('edit');
      expect(component.modalParameters.type).toEqual('');
      expect(component.modalParameters.title).toEqual('itemManagerFeature.favorites.editList');
      expect(component.modalParameters.name.label).toEqual('name');
      expect(component.modalParameters.name.placeholder).toEqual('itemManagerFeature.itemManager.namePlaceholder');
      expect(component.modalParameters.name.value).toEqual('Favorito');
      expect(component.modalParameters.industry.label).toEqual('itemManagerFeature.itemManager.industry');
      expect(component.modalParameters.industry.value).toEqual({
        industry: 'Electrical',
        localisedIndustry: 'Électricité',
      });
      expect(component.modalParameters.cancel).toEqual('cancel');
      expect(component.modalParameters.submit).toEqual('save');
      expect(component.modalParameters.sender).toEqual(component);
      expect(component.modalParameters.duplicateNameErrorMessage).toEqual(
        'itemManagerFeature.favorites.duplicateNameMessage'
      );
      expect(component.modalParameters.list$).toEqual(component.favouriteLists$);
      expect(component.modalHeight).toBeTruthy();
      expect(languageSpy).toHaveBeenCalled();
    });

    it('should set the modal parameters with TruEstImproveIndustrySelection flag on', () => {
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const appSettingsStateService = TestBed.inject(StateService);
      const component = fixture.componentInstance;
      component.selectedFavoriteList = <any>{ industry: 'Électricité', name: 'Favorito' };
      appSettingsStateService.improveIndustrySelectionEnabled$ = of(true);

      const languageSpy = spyOn(component, 'setupContentLanguageSelection');
      component.industryList = [{ industry: 'Mechanical', localisedIndustry: 'CVS' }];
      component.allIndustriesList = [
        { industry: 'Electrical', localisedIndustry: 'Électricité' },
        { industry: 'Mechanical', localisedIndustry: 'CVS' },
      ];

      component.editItem();
      fixture.detectChanges();

      expect(component.modalParameters.action).toEqual('edit');
      expect(component.modalParameters.type).toEqual('');
      expect(component.modalParameters.title).toEqual('itemManagerFeature.favorites.editList');
      expect(component.modalParameters.name.label).toEqual('name');
      expect(component.modalParameters.name.placeholder).toEqual('itemManagerFeature.itemManager.namePlaceholder');
      expect(component.modalParameters.name.value).toEqual('Favorito');
      expect(component.modalParameters.industry.label).toEqual('itemManagerFeature.itemManager.industry');
      expect(component.modalParameters.industry.value).toEqual({
        industry: 'Electrical',
        localisedIndustry: 'Électricité',
      });
      expect(component.modalParameters.cancel).toEqual('cancel');
      expect(component.modalParameters.submit).toEqual('save');
      expect(component.modalParameters.sender).toEqual(component);
      expect(component.modalParameters.duplicateNameErrorMessage).toEqual(
        'itemManagerFeature.favorites.duplicateNameMessage'
      );
      expect(component.modalParameters.list$).toEqual(component.favouriteLists$);
      expect(component.modalHeight).toBeTruthy();
      expect(languageSpy).toHaveBeenCalled();
    });
  });

  describe('Create Favorite List Popup Submit', () => {
    it('modalCallback() should save the new favorite list and hide modal', () => {
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      component.modal = <any>{ instance: { hide() {} } };
      const itemManagerFacadeStub = TestBed.inject(ItemManagerFacade);
      const mockFavorite = <any>{ name: 'asdf', industry: 'Electrical' };
      const createSpy = spyOn(component, 'createFavorite').and.returnValue(mockFavorite);
      const addFavoriteSpy = spyOn(itemManagerFacadeStub, 'addFavoriteList');
      const hideSpy = spyOn(component.modal.instance, 'hide');
      const clearSpy = spyOn(component, 'clearSelectedItem');
      const mockData = {
        action: 'create',
        name: { value: 'asdf' },
        industry: { value: { industry: 'Electrical' } },
      };

      component.modalCallback(mockData);

      expect(createSpy).toHaveBeenCalledWith(mockData);
      expect(addFavoriteSpy).toHaveBeenCalledWith(mockFavorite);
      expect(hideSpy).toHaveBeenCalled();
      expect(clearSpy).toHaveBeenCalled();
    });

    it('should store the selected industry in local storage if TruEst_ImproveIndustrySelection is true', () => {
      const appSettingsStateService = TestBed.inject(StateService);
      appSettingsStateService.improveIndustrySelectionEnabled$ = of(true);
      fixture = TestBed.createComponent(FavoriteListsComponent);
      component = fixture.componentInstance;
      component.companyIndustry = 'Electrical';
      fixture.detectChanges();

      component.modalParameters = { industry: { value: { industry: component.companyIndustry } } };
      const mockData = {
        action: 'create',
        name: { value: 'asdf' },
        industry: { value: { industry: 'Electrical' } },
      };
      component.modalCallback(mockData);

      expect(window.localStorage.setItem).toHaveBeenCalledWith('lastFavIndustrySelected', component.companyIndustry);
    });

    it('should not store the selected industry in local storage if TruEst_ImproveIndustrySelection is false', () => {
      const appSettingsStateService = TestBed.inject(StateService);
      appSettingsStateService.improveIndustrySelectionEnabled$ = of(false);
      fixture = TestBed.createComponent(FavoriteListsComponent);
      component = fixture.componentInstance;
      component.companyIndustry = 'Electrical';
      fixture.detectChanges();

      component.modalParameters = { industry: { value: { industry: component.companyIndustry } } };
      const mockData = {
        action: 'create',
        name: { value: 'asdf' },
        industry: { value: { industry: 'Electrical' } },
      };
      component.modalCallback(mockData);

      expect(window.localStorage.setItem).not.toHaveBeenCalled();
    });
  });

  describe('Edit Favorite List Popup Submit', () => {
    it('modalCallback() should save the updated favorite list and hide modal', () => {
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      component.modal = <any>{ instance: { hide() {} } };
      const itemManagerFacadeStub = TestBed.inject(ItemManagerFacade);
      const mockFavorite = <any>{ name: 'qwerty' };
      const editSpy = spyOn(component, 'editFavorite').and.returnValue(mockFavorite);
      const addFavoriteSpy = spyOn(itemManagerFacadeStub, 'addFavoriteList');
      const hideSpy = spyOn(component.modal.instance, 'hide');
      const clearSpy = spyOn(component, 'clearSelectedItem');
      const mockData = {
        action: 'edit',
        name: { value: 'qwerty' },
        industry: { value: { industry: 'Electrical' } },
      };

      component.modalCallback(mockData);

      expect(editSpy).toHaveBeenCalledWith(mockData);
      expect(addFavoriteSpy).toHaveBeenCalledWith(mockFavorite);
      expect(hideSpy).toHaveBeenCalled();
      expect(clearSpy).toHaveBeenCalled();
    });
  });

  describe('Create/Edit Favorite List Popup Cancel', () => {
    it('should hide the modal popup', () => {
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      component.modal = <any>{
        instance: {
          hide() {},
        },
      };
      component.modal.instance.hide = jasmine.createSpy('hide');

      component.modalHide({});

      expect(component.modal.instance.hide).toHaveBeenCalled();
    });
  });

  describe('onModalHidden', () => {
    it('should null the modalParameters.input', () => {
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      component.modalParameters = {
        input: 'NOT NULL',
      };

      expect(component.modalParameters.input).not.toBeNull();
      component.onModalHidden({});
      expect(component.modalParameters.input).toBeNull();
    });
  });

  describe('deleteFavoriteList', () => {
    let confirmationDialogStub;
    let itemManagerFacadeStub;

    beforeEach(() => {
      confirmationDialogStub = TestBed.inject(MepDialogService);
      itemManagerFacadeStub = TestBed.inject(ItemManagerFacade);
      fixture = TestBed.createComponent(FavoriteListsComponent);
      component = fixture.componentInstance;
      component.selectedFavoriteList = <any>{ name: 'asdf', industry: 'Électricité', companyId: 'abc42', id: 'test' };
      fixture.detectChanges();

      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');
    });

    it('should call deleteConfirmation if selectedFavoriteList is set', async () => {
      component.dialogFns.custom = jasmine.createSpy('custom');
      const deleteSpy = spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({
        afterClosed$: of(false),
      });

      component.deleteItem();

      await fixture.whenStable();

      expect(deleteSpy).toHaveBeenCalled();
    });

    it('should NOT call deleteConfirmation if selectedFavoriteList is NOT set', async () => {
      component.selectedFavoriteList = null;
      const deleteSpy = spyOn(confirmationDialogStub, 'deleteConfirmation');

      component.deleteItem();
      fixture.detectChanges();

      await fixture.whenStable();

      expect(deleteSpy).not.toHaveBeenCalled();
    });

    it('should call itemManagerFacade.deleteFavoriteList with the selectedFavoriteListId if dialogResult is true', async () => {
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      const deleteFavoriteSpy = spyOn(itemManagerFacadeStub, 'deleteFavoriteList');

      component.deleteItem();
      fixture.detectChanges();

      await fixture.whenStable();

      expect(deleteFavoriteSpy).toHaveBeenCalledWith('test');
    });

    it('should call clearSelectedItem if dialogResult is true', async () => {
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      const clearSpy = spyOn(component, 'clearSelectedItem');

      component.deleteItem();
      fixture.detectChanges();

      await fixture.whenStable();

      expect(clearSpy).toHaveBeenCalled();
    });

    it('should NOT call itemManagerFacade.deleteFavoriteList with the selectedFavoriteListId if dialogResult is false', async () => {
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });
      const deleteFavoriteSpy = spyOn(itemManagerFacadeStub, 'deleteFavoriteList');

      component.deleteItem();
      fixture.detectChanges();

      await fixture.whenStable();

      expect(deleteFavoriteSpy).not.toHaveBeenCalled();
    });

    it('should NOT call clearSelectedItem if dialogResult is false', async () => {
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });
      const clearSpy = spyOn(component, 'clearSelectedItem');

      component.deleteItem();
      fixture.detectChanges();

      await fixture.whenStable();

      expect(clearSpy).not.toHaveBeenCalled();
    });
  });

  describe('populateNavItems', () => {
    it('should call itemManagerFacade.setHeader passing in the name ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);

      itemManagerFacadeStub.setHeader = jasmine.createSpy('setHeader');

      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;

      component.populateNavItems();

      expect(itemManagerFacadeStub.setHeader).toHaveBeenCalledWith('');
    });

    it('should call itemManagerFacade.setBreadcrumbs passing in an array of breadcrumbs conataining only the root to favorites ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);

      itemManagerFacadeStub.setBreadcrumbs = jasmine.createSpy('setBreadcrumbs');

      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;

      component.populateNavItems();

      expect(itemManagerFacadeStub.setBreadcrumbs).toHaveBeenCalledWith([
        { name: 'itemManagerFeature.favorites.favoriteLists', path: '/mycontent/favorites' },
      ]);
    });
  });

  describe('onFavouriteListSelected', () => {
    it('should set the selected item in state to the favorite list id ', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            deselectAll() {},
          },
        },
      };
      component.onFavouriteListSelected(<any>[{ id: 'favorite list id' }]);

      expect(itemManagerFacadeStub.setSelectedItem).toHaveBeenCalledWith('favorite list id');
    });

    it('should set menuItemDisabled$ value to true if isSeedData is true on the selected favorite list', () => {
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            deselectAll() {},
          },
        },
      };
      component.onFavouriteListSelected(<any>[{ id: 'favorite list id', isSeedData: true }]);

      expect(component.menuItemDisabled$.value).toEqual(true);
    });

    it('should set menuItemDisabled$ value to false if isSeedData is false on the selected favorite list', () => {
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            deselectAll() {},
          },
        },
      };
      component.onFavouriteListSelected(<any>[{ id: 'favorite list id', isSeedData: false }]);

      expect(component.menuItemDisabled$.value).toEqual(false);
    });

    it('should call clearSelectedItem if the favorite list is empty', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;

      component.clearSelectedItem = jasmine.createSpy('setSelectedItem');

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            deselectAll() {},
          },
        },
      };

      component.onFavouriteListSelected([]);

      expect(component.clearSelectedItem).toHaveBeenCalled();
    });

    it('should call clearSelectedItem if the favorite list is null', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.setSelectedItem = jasmine.createSpy('setSelectedItem');

      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;

      component.clearSelectedItem = jasmine.createSpy('setSelectedItem');

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            deselectAll() {},
          },
        },
      };

      component.onFavouriteListSelected(null);

      expect(component.clearSelectedItem).toHaveBeenCalled();
    });
  });

  describe('clearSelectedItem', () => {
    it('should set selectedFavoriteList to null', () => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      spyOn(facadeStub, 'setSelectedItem');
      component.selectedFavoriteList = <any>{};

      component.clearSelectedItem(true);

      expect(component.selectedFavoriteList).toBeNull();
    });

    it('should deselect rows in the grid', () => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      spyOn(facadeStub, 'setSelectedItem');

      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            deselectAll() {},
          },
        },
      };
      const gridSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

      component.clearSelectedItem(true);

      expect(gridSpy).toHaveBeenCalled();
    });

    it('should call itemManagerFacade.setSelectedItem()', () => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const facadeSpy = spyOn(facadeStub, 'setSelectedItem');

      component.clearSelectedItem(true);

      expect(facadeSpy).toHaveBeenCalled();
    });

    it('should not call itemManagerFacade.setSelectedItem() if called from another component', () => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const facadeSpy = spyOn(facadeStub, 'setSelectedItem');

      component.clearSelectedItem();

      expect(facadeSpy).not.toHaveBeenCalled();
    });

    it('should set menuItemDisabled$ value to true', () => {
      component.menuItemDisabled$.next(false);

      component.clearSelectedItem(true);

      expect(component.menuItemDisabled$.value).toEqual(true);
    });
  });

  describe('onRowDblClick()', () => {
    it('should clear the current selected favourite and then navigate to the favorite items component with the selected favorite list ID', () => {
      const itemManagerFacadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      itemManagerFacadeStub.clearSelectedFavorite = jasmine.createSpy('clearSelectedFavourite');

      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      const routerStub = <Router>TestBed.inject(Router);
      const routeSpy = spyOn(routerStub, 'navigateByUrl');
      const expected = 'asdf123';
      const fakeEvent = { data: { id: expected } };

      component.onRowDblClick(fakeEvent);

      expect(itemManagerFacadeStub.clearSelectedFavorite).toHaveBeenCalledWith();
      expect(routeSpy).toHaveBeenCalledWith(`/mycontent/favorites/${expected}`);
    });
  });

  describe('createFavorite()', () => {
    it('should create and return a favorite view model', () => {
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      component.companyRegion = 'UK';
      component.companyId = 'abc123';

      const mockData = {
        name: { value: 'Fave 42' },
        industry: { value: { industry: 'Mechanical' } },
        language: { value: { language: 'de-CH' } },
      };

      const result = component.createFavorite(mockData);

      expect(result.name).toEqual('Fave 42');
      expect(result.industry).toEqual(DiscriminatorIndustry.Mechanical);
      expect(result.companyId).toEqual('abc123');
      expect(result.region).toEqual('UK');
      expect(result.isSeedData).toEqual(false);
      expect(result.language).toEqual('de-CH');
    });

    it('should set language to null on the favorite data if language not set on the modal', () => {
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      component.selectedFavoriteList = <any>{};

      const mockData = {
        name: { value: 'qwerty' },
        industry: { value: { industry: 'Electrical' } },
        language: undefined,
      };

      const result = component.editFavorite(mockData);

      expect(result.language).toBeNull();
    });
  });

  describe('editFavorite()', () => {
    it('should return the selected favorite list with updated data from the modal', () => {
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      component.selectedFavoriteList = <any>{ name: 'asdf', industry: 'Électricité', companyId: 'abc42' };

      const mockData = {
        name: { value: 'qwerty' },
        industry: { value: { industry: 'Electrical' } },
        language: { value: { language: 'fr-CH' } },
      };

      const result = component.editFavorite(mockData);

      expect(result.name).toEqual('qwerty');
      expect(result.industry).toEqual('Electrical');
      expect(result.language).toEqual('fr-CH');
      expect(result.companyId).toEqual('abc42');
    });

    it('should set language to null on the favorite data if language not set on the modal', () => {
      const fixture = TestBed.createComponent(FavoriteListsComponent);
      const component = fixture.componentInstance;
      component.selectedFavoriteList = <any>{};

      const mockData = {
        name: { value: 'qwerty' },
        industry: { value: { industry: 'Electrical' } },
        language: undefined,
      };

      const result = component.editFavorite(mockData);

      expect(result.language).toBeNull();
    });
  });

  describe('importFiles()', () => {
    it('should call the click method on the imprtFilePicker', () => {
      component.importFilePicker = {
        nativeElement: <any>{
          click() {},
        },
      };
      const clickSpy = spyOn(component.importFilePicker.nativeElement, 'click');

      component.importFiles();

      expect(clickSpy).toHaveBeenCalled();
    });
  });

  describe('onFilesSelected()', () => {
    it('should emit an array of FavoriteViewModels', (done) => {
      component.importFilePicker = {
        nativeElement: <any>{
          click() {},
        },
      };
      component.numberOfFiles = 0;

      const obj = {
        _id: {
          $oid: '60ccc3c34135482edccc4f03',
        },
        Name: 'Malleable Iron, Black, 150#, Thread',
        Industry: 'Mechanical',
        CompanyId: null,
        SortOrder: null,
        Discriminator: 'US',
        IsSeedData: true,
        Items: [
          {
            SourceId: '10302',
            Source: 'BuildingData',
            SortOrder: 15,
            Description: 'Flush Bushing',
            Manufacturer: 'Anvil',
            ItemType: 'Bsh',
          },
        ],
      };

      const returnObj = {
        seedId: '60ccc3c34135482edccc4f03',
        Name: 'Malleable Iron, Black, 150#, Thread',
        Industry: DiscriminatorIndustry.Mechanical,
        isSeedData: true,
        Items: [
          {
            SourceId: '10302',
            Source: 'BuildingData',
            SortOrder: 15,
            Description: 'Flush Bushing',
            Manufacturer: 'Anvil',
            ItemType: 'Bsh',
          },
        ],
      };

      const file1 = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
      file1['lastModifiedDate'] = '';
      file1['name'] = 'filename';
      const fakeFile1 = <File>file1;

      component.filesLoadCompleted$.pipe(skip(1)).subscribe((result) => {
        expect(result[0]).toEqual(jasmine.objectContaining(returnObj));
        expect(component.numberOfFiles).toEqual(1);
        done();
      });

      component.onFilesSelected({
        target: {
          files: [fakeFile1],
        },
      });
    });

    it('should only emit valid items', (done) => {
      component.importFilePicker = {
        nativeElement: <any>{
          click() {},
        },
      };
      component.numberOfFiles = 0;

      const obj = {
        _id: {
          $oid: '60ccc3c34135482edccc4f03',
        },
        Name: '',
      };

      const file1 = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
      file1['lastModifiedDate'] = '';
      file1['name'] = 'filename';
      const fakeFile1 = <File>file1;

      component.filesLoadCompleted$.pipe(skip(1)).subscribe((result) => {
        expect(result).toEqual([]);
        expect(component.numberOfFiles).toEqual(0);
        done();
      });

      component.onFilesSelected({
        target: {
          files: [fakeFile1],
        },
      });
    });
  });

  describe('validateSeedDataJson()', () => {
    it('should return the string as a favoriteViewModel if valid and set isSeedData to true and seedId to the _id value', () => {
      const obj = {
        _id: {
          $oid: '60ccc3c34135482edccc4f03',
        },
        Name: 'Malleable Iron, Black, 150#, Thread',
        Industry: 'Mechanical',
        CompanyId: null,
        SortOrder: null,
        Discriminator: 'US',
        IsSeedData: false,
        Items: [
          {
            SourceId: '10302',
            Source: 'BuildingData',
            SortOrder: 15,
            Description: 'Flush Bushing',
            Manufacturer: 'Anvil',
            ItemType: 'Bsh',
          },
        ],
      };

      const objectAsString = JSON.stringify(obj);

      const returnObj = {
        seedId: '60ccc3c34135482edccc4f03',
        Name: 'Malleable Iron, Black, 150#, Thread',
        Industry: DiscriminatorIndustry.Mechanical,
        isSeedData: true,
        Items: [
          {
            SourceId: '10302',
            Source: 'BuildingData',
            SortOrder: 15,
            Description: 'Flush Bushing',
            Manufacturer: 'Anvil',
            ItemType: 'Bsh',
          },
        ],
      };

      const result = component.validateSeedDataJson(objectAsString);

      expect(result).toEqual(jasmine.objectContaining(returnObj));
    });

    it('should return null and error to the console if the string errors while parsing', () => {
      spyOn(console, 'error');

      expect(component.validateSeedDataJson('')).toEqual(null);
      expect(console.error).toHaveBeenCalled();
    });

    it('should return null and error to the console if the name and  Name is falsy', () => {
      const obj = {
        _id: {
          $oid: '60ccc3c34135482edccc4f03',
        },
        Name: '',
        name: '',
        Industry: 'Mechanical',
        CompanyId: null,
        SortOrder: null,
        Discriminator: 'US',
        IsSeedData: false,
        Items: [
          {
            SourceId: '10302',
            Source: 'BuildingData',
            SortOrder: 15,
            Description: 'Flush Bushing',
            Manufacturer: 'Anvil',
            ItemType: 'Bsh',
          },
        ],
      };

      const objectAsString = JSON.stringify(obj);

      spyOn(console, 'error');

      expect(component.validateSeedDataJson(objectAsString)).toEqual(null);
      expect(console.error).toHaveBeenCalledWith('Seed data must have a name');
    });

    it('should return null and error to the console if the _id is not set', () => {
      const obj = {
        Name: 'test',
        name: 'test',
        Industry: 'Mechanical',
        CompanyId: null,
        SortOrder: null,
        Discriminator: 'US',
        IsSeedData: false,
        Items: [
          {
            SourceId: '10302',
            Source: 'BuildingData',
            SortOrder: 15,
            Description: 'Flush Bushing',
            Manufacturer: 'Anvil',
            ItemType: 'Bsh',
          },
        ],
      };

      const objectAsString = JSON.stringify(obj);

      spyOn(console, 'error');

      expect(component.validateSeedDataJson(objectAsString)).toEqual(null);
      expect(console.error).toHaveBeenCalledWith(
        `Seed data (test):  doesnt contain a unique id to identify it by, $oid cant be empty`
      );
    });

    it('should return null and error to the console if the industry is falsy', () => {
      const obj = {
        _id: {
          $oid: '60ccc3c34135482edccc4f03',
        },
        Name: 'test',
        name: 'test',
        Industry: '',
        CompanyId: null,
        SortOrder: null,
        Discriminator: 'US',
        IsSeedData: false,
        Items: [
          {
            SourceId: '10302',
            Source: 'BuildingData',
            SortOrder: 15,
            Description: 'Flush Bushing',
            Manufacturer: 'Anvil',
            ItemType: 'Bsh',
          },
        ],
      };

      const objectAsString = JSON.stringify(obj);

      spyOn(console, 'error');

      expect(component.validateSeedDataJson(objectAsString)).toEqual(null);
      expect(console.error).toHaveBeenCalledWith(`Seed data (test):  Industry cannot be null`);
    });

    it('should return null and error to the console if any items source is not set', () => {
      const obj = {
        _id: {
          $oid: '60ccc3c34135482edccc4f03',
        },
        Name: 'test',
        name: 'test',
        Industry: 'Test',
        CompanyId: null,
        SortOrder: null,
        Discriminator: 'US',
        IsSeedData: false,
        Items: [
          {
            SourceId: '10302',
            Source: 'BuildingData',
            SortOrder: 15,
            Description: 'Flush Bushing',
            Manufacturer: 'Anvil',
            ItemType: 'Bsh',
          },
          {
            SourceId: '10304',
            Source: '',
            SortOrder: 17,
            Description: 'Test data',
            Manufacturer: 'Anvil',
            ItemType: 'Bsh',
          },
        ],
      };

      const objectAsString = JSON.stringify(obj);

      spyOn(console, 'error');

      expect(component.validateSeedDataJson(objectAsString)).toEqual(null);
      expect(console.error).toHaveBeenCalledWith(`Seed data item (Test data):  Source cannot be null`);
    });

    using
      .cases(['source', 'items', 'description'], ['Source', 'Items', 'Description'])
      .it('should try both upper and lower case property names', (sourceString, itemsAsString, descriptionString) => {
        const obj = {
          _id: {
            $oid: '60ccc3c34135482edccc4f03',
          },
          Name: 'Malleable Iron, Black, 150#, Thread',
          Industry: 'Mechanical',
          CompanyId: null,
          SortOrder: null,
          Discriminator: 'US',
          IsSeedData: false,
          itemsAsString: [
            {
              SourceId: '10302',
              sourceString: 'BuildingData',
              SortOrder: 15,
              descriptionString: 'Flush Bushing',
              Manufacturer: 'Anvil',
              ItemType: 'Bsh',
            },
          ],
        };

        const objectAsString = JSON.stringify(obj);

        const returnObj = {
          seedId: '60ccc3c34135482edccc4f03',
          Name: 'Malleable Iron, Black, 150#, Thread',
          Industry: DiscriminatorIndustry.Mechanical,
          isSeedData: true,
          itemsAsString: [
            {
              SourceId: '10302',
              sourceString: 'BuildingData',
              SortOrder: 15,
              descriptionString: 'Flush Bushing',
              Manufacturer: 'Anvil',
              ItemType: 'Bsh',
            },
          ],
        };

        const result = component.validateSeedDataJson(objectAsString);

        expect(result).toEqual(jasmine.objectContaining(returnObj));
      });
  });

  describe('setupContentLanguageSelection()', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(FavoriteListsComponent);
      component = fixture.componentInstance;
      component.contentLanguages = <any>[
        { language: ContentLanguage.FRCH, localisedLanguage: 'frfrfr' },
        { language: ContentLanguage.DECH, localisedLanguage: 'dedede' },
      ];
    });

    it('should return null if company region is not CH', () => {
      component.companyRegion = 'US';
      const result = component.setupContentLanguageSelection(null);
      expect(result).toBeNull();
    });

    describe('create favorite', () => {
      it('should return an object based on FR content language if browser language is FR', () => {
        const translocoStub = TestBed.inject(TranslocoService);
        const activeLangSpy = spyOn(translocoStub, 'getActiveLang').and.returnValue('fr');
        const translateSpy = spyOn(translocoStub, 'translate');
        component.companyRegion = 'CH';
        component.modalHeight = null;

        const result = component.setupContentLanguageSelection(null);

        expect(result.value).toEqual(component.contentLanguages[0]);
        expect(component.modalHeight).toBeTruthy();
        expect(activeLangSpy).toHaveBeenCalled();
        expect(translateSpy).toHaveBeenCalled();
      });

      it('should return an object based on DE content language if browser language is DE', () => {
        const translocoStub = TestBed.inject(TranslocoService);
        const activeLangSpy = spyOn(translocoStub, 'getActiveLang').and.returnValue('de');
        const translateSpy = spyOn(translocoStub, 'translate');
        component.companyRegion = 'CH';
        component.modalHeight = null;

        const result = component.setupContentLanguageSelection(null);

        expect(result.value).toEqual(component.contentLanguages[1]);
        expect(component.modalHeight).toBeTruthy();
        expect(activeLangSpy).toHaveBeenCalled();
        expect(translateSpy).toHaveBeenCalled();
      });

      it('should return an object based on DE content language if browser language is not FR and not DE', () => {
        const translocoStub = TestBed.inject(TranslocoService);
        const activeLangSpy = spyOn(translocoStub, 'getActiveLang').and.returnValue('en');
        const translateSpy = spyOn(translocoStub, 'translate');
        component.companyRegion = 'CH';
        component.modalHeight = null;

        const result = component.setupContentLanguageSelection(null);

        expect(result.value).toEqual(component.contentLanguages[1]);
        expect(component.modalHeight).toBeTruthy();
        expect(activeLangSpy).toHaveBeenCalled();
        expect(translateSpy).toHaveBeenCalled();
      });
    });

    describe('edit favorite', () => {
      it('should return an object based on FR content language if selected favorite language is FR', () => {
        const translocoStub = TestBed.inject(TranslocoService);
        spyOn(translocoStub, 'getActiveLang');
        const translateSpy = spyOn(translocoStub, 'translate');
        component.companyRegion = 'CH';
        component.modalHeight = null;
        const mockFavoriteList = <any>{ language: ContentLanguage.FRCH };

        const result = component.setupContentLanguageSelection(mockFavoriteList);

        expect(result.value).toEqual(component.contentLanguages[0]);
        expect(component.modalHeight).toBeTruthy();
        expect(translateSpy).toHaveBeenCalled();
      });

      it('should return an object based on DE content language if selected favorite language is DE', () => {
        const translocoStub = TestBed.inject(TranslocoService);
        spyOn(translocoStub, 'getActiveLang');
        const translateSpy = spyOn(translocoStub, 'translate');
        component.companyRegion = 'CH';
        component.modalHeight = null;
        const mockFavoriteList = <any>{ language: ContentLanguage.DECH };

        const result = component.setupContentLanguageSelection(mockFavoriteList);

        expect(result.value).toEqual(component.contentLanguages[1]);
        expect(component.modalHeight).toBeTruthy();
        expect(translateSpy).toHaveBeenCalled();
      });

      it('should return an object based on DE content language if selected favorite language is not FR and not DE', () => {
        const translocoStub = TestBed.inject(TranslocoService);
        spyOn(translocoStub, 'getActiveLang');
        const translateSpy = spyOn(translocoStub, 'translate');
        component.companyRegion = 'CH';
        component.modalHeight = null;
        const mockFavoriteList = <any>{ language: 'en' };

        const result = component.setupContentLanguageSelection(mockFavoriteList);

        expect(result.value).toEqual(component.contentLanguages[1]);
        expect(component.modalHeight).toBeTruthy();
        expect(translateSpy).toHaveBeenCalled();
      });
    });
  });
});
