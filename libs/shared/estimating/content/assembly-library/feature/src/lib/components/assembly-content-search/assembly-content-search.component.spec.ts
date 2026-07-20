/* tslint:disable:no-unused-variable */
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import {
  AssemblyItemUi,
  CalculationBaseType,
  ContentSearchType,
  ItemSourceType,
  MeasureType,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';

import { CUSTOM_ELEMENTS_SCHEMA, signal, provideZoneChangeDetection } from '@angular/core';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Guid } from 'guid-typescript';
import { AssemblyContentSearchComponent } from './assembly-content-search.component';
import { AssembliesSearchConfigFactoryService } from '../../services/assemblies-search-config-factory.service';
import { AssembliesContentSearchConfigFactoryService } from '../../services/assemblies-content-search-config-factory.service';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

describe('AssemblyContentSearchComponent', () => {
  let component: AssemblyContentSearchComponent;
  let fixture: ComponentFixture<AssemblyContentSearchComponent>;
  let authenticateApi: AuthenticateApi;

  const fakeGuid = '10000001-1000-0000-0000-000000000000';
  const fakeGuidAsGuid = Guid.parse(fakeGuid);
  jest.spyOn(Guid, 'create').mockReturnValue(fakeGuidAsGuid);

  const assembliesSearchConfigFactoryService = MockService(AssembliesSearchConfigFactoryService, {
    contentSearchProvidersConfig$: EMPTY,
  });

  const assembliesContentSearchConfigFactoryService = MockService(AssembliesContentSearchConfigFactoryService, {
    designationsSearchProviderConfigs$: EMPTY,
    assemblyLibrarySearchProviderConfigs$: EMPTY,
  });

  const toastServiceStub = MockService(MepToastService, {
    error(msg: string, id: string = 'toastError', duration: number = 2000, msgArray: string[] = null) {},
  });

  const assembliesFacadeStub = {
    addSearchItem() {},
    addSearchedAssemblyItems() {},
  };

  const applicationSettingsApi = MockService(ApplicationSettingsApi, {
    region: signal('US' as Region),
  });

  beforeEach(async () => {
    const translocoServiceStub: TranslocoService = <any>{
      selectTranslate(key) {
        return of(key);
      },
      translate(key) {
        return key;
      },
      config: {
        availableLangs: ['en-en'],
        defaultLang: 'en-en',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    authenticateApi = MockService(AuthenticateApi, {
      get userId() {
        return signal('test-user-id');
      },
    });

    await TestBed.configureTestingModule({
      imports: [AssemblyContentSearchComponent, AngularSvgIconModule.forRoot(), HttpClientTestingModule],
      providers: [
        {
          provide: MepToastService,
          useFactory: () => toastServiceStub,
        },
        {
          provide: AssembliesSearchConfigFactoryService,
          useFactory: () => assembliesSearchConfigFactoryService,
        },
        { provide: AssembliesFacade, useValue: assembliesFacadeStub },
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
        { provide: TranslocoService, useFactory: () => MockService(TranslocoService, translocoServiceStub) },
        {
          provide: ItemLibrarySearchConfigFactory,
          useValue: {
            getSearchConfig() {
              return EMPTY;
            },
          },
        },
        {
          provide: AssembliesContentSearchConfigFactoryService,
          useFactory: () => assembliesContentSearchConfigFactoryService,
        },
        { provide: AuthenticateApi, useValue: authenticateApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    TestBed.overrideComponent(AssemblyContentSearchComponent, {
      set: {
        imports: [TranslocoTestingModule],
        providers: [
          {
            provide: MepToastService,
            useFactory: () => toastServiceStub,
          },
        ],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  it('should create', () => {
    fixture = TestBed.createComponent(AssemblyContentSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should provide the contentSearchType as a variable so can be used by the html file', () => {
    fixture = TestBed.createComponent(AssemblyContentSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.contentSearchType).toEqual(ContentSearchType);
  });

  it('should add the content search configuration for each configuration', () => {
    const assembliesSearchConfigFactoryService: AssembliesSearchConfigFactoryService = TestBed.inject(
      AssembliesSearchConfigFactoryService
    );
    const assemblyItems = [
      {
        id: '1',
        quantity: 2,
        source: ItemSourceType.Topaz,
        sourceId: '23',
        labor: 1,
        price: 3,
        size: '1/2',
        itemDescription: 'description',
        calculationBase: CalculationBaseType.Count,
      } as AssemblyItemUi,
    ];

    const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.assemblyItems$ = of(assemblyItems);
    assembliesSearchConfigFactoryService.contentSearchProvidersConfig$ = of(<ContentSearchProviderConfig[]>[
      { providerName: 'first' } as ContentSearchProviderConfig,
      { providerName: 'TrimbleLibrary' } as ContentSearchProviderConfig,
    ]);
    const itemLibrarySearchConfigFactory = TestBed.inject(ItemLibrarySearchConfigFactory);
    jest.spyOn(itemLibrarySearchConfigFactory, 'getSearchConfig').mockReturnValue(
      of({
        providerName: 'ItemLibrary',
      } as ContentSearchProviderConfig)
    );

    const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.libraryContentSearchOptions.providers).toEqual([
      { providerName: 'first' },
      { providerName: 'TrimbleLibrary' },
      { providerName: 'ItemLibrary' },
    ]);
    expect(fixture.componentInstance.libraryContentSearchOptions.search.rememberLastUsedProvider).toBeTruthy();
    expect(fixture.componentInstance.libraryContentSearchOptions.search.lastUsedProviderLocalStorageKey).toEqual(
      'last-used-provider-assembly-library-test-user-id'
    );
  });

  it('should add the designations assemblies content search configuration for each configuration when assembly category is designations', () => {
    const assembliesContentSearchConfigFactoryService = TestBed.inject(AssembliesContentSearchConfigFactoryService);
    const assemblyItems = [
      {
        id: '1',
        quantity: 2,
        source: ItemSourceType.Topaz,
        sourceId: '23',
        labor: 1,
        price: 3,
        size: '1/2',
        itemDescription: 'description',
        calculationBase: CalculationBaseType.Count,
      } as AssemblyItemUi,
    ];

    const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.assemblyItems$ = of(assemblyItems);
    assembliesContentSearchConfigFactoryService.designationsSearchProviderConfigs$ = of(<ContentSearchProviderConfig[]>[
      { providerName: 'firstDes' } as ContentSearchProviderConfig,
      { providerName: 'DesignationAssemblies' } as ContentSearchProviderConfig,
    ]);

    assembliesContentSearchConfigFactoryService.assemblyLibrarySearchProviderConfigs$ = of(<
      ContentSearchProviderConfig[]
    >[
      { providerName: 'first' } as ContentSearchProviderConfig,
      { providerName: 'TrimbleAssemblies' } as ContentSearchProviderConfig,
    ]);
    const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
    fixture.componentInstance.assemblyCategory = AssemblyCategory.Designation;
    fixture.detectChanges();

    fixture.componentInstance.assembliesContentSearchOptions.providers = [];
    fixture.componentInstance.ngOnInit();

    expect(fixture.componentInstance.assembliesContentSearchOptions.providers).toEqual([
      { providerName: 'firstDes' } as ContentSearchProviderConfig,
      { providerName: 'DesignationAssemblies' } as ContentSearchProviderConfig,
    ]);
    expect(fixture.componentInstance.assembliesContentSearchOptions.search.rememberLastUsedProvider).toBeTruthy();
    expect(fixture.componentInstance.assembliesContentSearchOptions.search.lastUsedProviderLocalStorageKey).toEqual(
      'last-used-provider-assembly-assemblies-test-user-id'
    );
    expect(fixture.componentInstance.assembliesContentSearchOptions.searchResults.pageSize).toEqual(50);
  });

  it('should add the assembly library assemblies content search configuration for each configuration when assembly category is not designations', () => {
    const assembliesContentSearchConfigFactoryService = TestBed.inject(AssembliesContentSearchConfigFactoryService);
    const assemblyItems = [
      {
        id: '1',
        quantity: 2,
        source: ItemSourceType.Topaz,
        sourceId: '23',
        labor: 1,
        price: 3,
        size: '1/2',
        itemDescription: 'description',
        calculationBase: CalculationBaseType.Count,
      } as AssemblyItemUi,
    ];

    const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
    assembliesFacade.assemblyItems$ = of(assemblyItems);
    assembliesContentSearchConfigFactoryService.designationsSearchProviderConfigs$ = of(<ContentSearchProviderConfig[]>[
      { providerName: 'firstDes' } as ContentSearchProviderConfig,
      { providerName: 'DesignationAssemblies' } as ContentSearchProviderConfig,
    ]);

    assembliesContentSearchConfigFactoryService.assemblyLibrarySearchProviderConfigs$ = of(<
      ContentSearchProviderConfig[]
    >[
      { providerName: 'first' } as ContentSearchProviderConfig,
      { providerName: 'TrimbleAssemblies' } as ContentSearchProviderConfig,
    ]);
    const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
    fixture.componentInstance.assemblyCategory = '';
    fixture.detectChanges();

    fixture.componentInstance.assembliesContentSearchOptions.providers = [];
    fixture.componentInstance.ngOnInit();

    expect(fixture.componentInstance.assembliesContentSearchOptions.providers).toEqual([
      { providerName: 'first' },
      { providerName: 'TrimbleAssemblies' },
    ]);
    expect(fixture.componentInstance.assembliesContentSearchOptions.search.rememberLastUsedProvider).toBeTruthy();
    expect(fixture.componentInstance.assembliesContentSearchOptions.search.lastUsedProviderLocalStorageKey).toEqual(
      'last-used-provider-assembly-assemblies-test-user-id'
    );
  });

  it('onLibraryContentSearchReady- toast error', () => {
    const assemblyItem = {
      id: '1',
      quantity: 2,
      source: ItemSourceType.Topaz,
      sourceId: '23',
      labor: 1,
      price: 3,
      size: '1/2',
      itemDescription: 'description',
      calculationBase: CalculationBaseType.Count,
    } as AssemblyItemUi;
    const item = {
      id: 'component ID',
      itemDescription: 'description',
      size: '1/2',
      unitPrice: 2,
      laborHours: 3,
      priceQuantity: 7,
      laborQuantity: 0,
      measureType: MeasureType.Count,
      modelSources: ['buildingData'],
    };

    const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
    const assemblyItems = new Array(100).fill({}).map(() => ({ ...assemblyItem }));
    assembliesFacade.assemblyItems$ = of(assemblyItems);

    const addItemSubject = new Subject<any>();
    const toastService = TestBed.inject(MepToastService);
    jest.spyOn(toastService, 'error').mockImplementation();
    const spyAddItem = jest.spyOn(assembliesFacade, 'addSearchItem');
    const searchOptions = <any>{
      api: {
        events: {
          searchItemsAdded$: addItemSubject.asObservable(),
        },
      },
    };
    fixture.componentInstance.onLibraryContentSearchReady(searchOptions);

    addItemSubject.next({ data: [item], providerKey: Catalog.ItemLibrary });

    expect(spyAddItem).toHaveBeenCalledTimes(0);
    expect(toastService.error).toHaveBeenCalledTimes(1);
  });

  describe('onAssembliesContentSearchReady', () => {
    it('toast error items equal to or above 100', () => {
      const assemblyItem = {
        id: '1',
        quantity: 2,
        source: ItemSourceType.Topaz,
        sourceId: '23',
        labor: 1,
        price: 3,
        size: '1/2',
        itemDescription: 'description',
        calculationBase: CalculationBaseType.Count,
      } as AssemblyItemUi;
      const item = {
        id: 'component ID',
        itemDescription: 'description',
        size: '1/2',
        unitPrice: 2,
        laborHours: 3,
        priceQuantity: 7,
        laborQuantity: 0,
        measureType: MeasureType.Count,
        modelSources: ['buildingData'],
      };

      const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
      const assemblyItems = new Array(100).fill({}).map(() => ({ ...assemblyItem }));
      assembliesFacade.assemblyItems$ = of(assemblyItems);

      const addItemSubject = new Subject<any>();
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error').mockImplementation();
      const spyAddItem = jest.spyOn(assembliesFacade, 'addSearchItem');
      const searchOptions = <any>{
        api: {
          events: {
            searchItemsAdded$: addItemSubject.asObservable(),
          },
        },
      };
      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      fixture.detectChanges();

      fixture.componentInstance.onAssembliesContentSearchReady(searchOptions);

      addItemSubject.next({ data: [item], providerKey: Catalog.ItemLibrary });

      expect(spyAddItem).toHaveBeenCalledTimes(0);
      expect(toastService.error).toHaveBeenCalledWith('assemblies.assembliesContentSearch.addItemFailMessage');
    });

    it('should call addSearchedAssemblyItems when a assembly has been selected', () => {
      const item = {
        id: 'component ID',
        itemDescription: 'description',
      };

      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      fixture.detectChanges();
      const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);

      assembliesFacade.assemblyItems$ = of([]);

      jest.spyOn(assembliesFacade, 'addSearchedAssemblyItems');
      const addItemSubject = new Subject<any>();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemsAdded$: addItemSubject.asObservable(),
          },
        },
      };

      fixture.componentInstance.onAssembliesContentSearchReady(searchOptions);
      addItemSubject.next(item);

      expect(assembliesFacade.addSearchedAssemblyItems).toHaveBeenCalledWith(item);
    });
  });

  describe('onToolbarItemClick', () => {
    it('should set the active search bar tab', () => {
      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.activeSearchTab = ContentSearchType.Library;

      component.onToolbarItemClick(ContentSearchType.Assemblies);

      expect(component.activeSearchTab).toBe(ContentSearchType.Assemblies);
    });
  });

  describe('onLibraryContentSearchReady', () => {
    it('should call add search item when an item has been selected', () => {
      const item = {
        id: 'component ID',
        itemDescription: 'description',
      };

      const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
      fixture.componentInstance.assemblyCategory = AssemblyCategory.Assembly;
      fixture.detectChanges();
      const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);

      assembliesFacade.assemblyItems$ = of([]);

      const addAssemblyItemSpy = jest.spyOn(assembliesFacade, 'addSearchItem');
      const addItemSubject = new Subject<any>();
      const searchOptions = <any>{
        api: {
          events: {
            searchItemsAdded$: addItemSubject.asObservable(),
          },
        },
      };

      fixture.componentInstance.onLibraryContentSearchReady(searchOptions);
      addItemSubject.next(item);

      expect(addAssemblyItemSpy).toHaveBeenCalledWith(item, AssemblyCategory.Assembly);
    });
  });
});
