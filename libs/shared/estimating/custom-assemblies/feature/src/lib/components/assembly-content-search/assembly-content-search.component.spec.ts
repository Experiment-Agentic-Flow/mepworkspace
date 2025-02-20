/* tslint:disable:no-unused-variable */
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  AssemblyItemUi,
  CalculationBaseType,
  ContentSearchType,
  ItemSourceType,
  MeasureType,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';

import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Guid } from 'guid-typescript';
import { AssemblyContentSearchComponent } from './assembly-content-search.component';
import { AssembliesSearchConfigFactoryService } from '../../services/assemblies-search-config-factory.service';
import { AssembliesContentSearchConfigFactoryService } from '../../services/assemblies-content-search-config-factory.service';

describe('AssemblyContentSearchComponent', () => {
  let component: AssemblyContentSearchComponent;
  let fixture: ComponentFixture<AssemblyContentSearchComponent>;

  const fakeGuid = '10000001-1000-0000-0000-000000000000';
  const fakeGuidAsGuid = Guid.parse(fakeGuid);
  jest.spyOn(Guid, 'create').mockReturnValue(fakeGuidAsGuid);

  const assembliesSearchConfigFactoryService = MockService(AssembliesSearchConfigFactoryService, {
    contentSearchProvidersConfig$: EMPTY,
  });

  const assembliesContentSearchConfigFactoryService = MockService(AssembliesContentSearchConfigFactoryService, {
    searchProviderConfigs$: EMPTY,
  });

  const toastServiceStub = MockService(MepToastService, {
    error(msg: string, id: string = 'toastError', duration: number = 2000, msgArray: string[] = null) { },
  });

  const assembliesFacadeStub = {
    addAssemblyItem() { },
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
        { provide: AssembliesContentSearchConfigFactoryService, useFactory: () => assembliesContentSearchConfigFactoryService },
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
    const assembliesSearchConfigFactoryService: AssembliesSearchConfigFactoryService = TestBed.inject(AssembliesSearchConfigFactoryService);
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
  });

  it('should add the assemblies content search configuration for each configuration', () => {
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
    assembliesContentSearchConfigFactoryService.searchProviderConfigs$ = of(<ContentSearchProviderConfig[]>[
      { providerName: 'first' } as ContentSearchProviderConfig,
      { providerName: 'TrimbleAssemblies' } as ContentSearchProviderConfig,
    ]);
    const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.assembliesContentSearchOptions.providers).toEqual([
      { providerName: 'first' },
      { providerName: 'TrimbleAssemblies' },
    ]);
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
    const spyAddItem = jest.spyOn(assembliesFacade, 'addAssemblyItem');
    const searchOptions = <any>{
      api: {
        events: {
          searchItemsAdded$: addItemSubject.asObservable(),
        },
      },
    };
    fixture.componentInstance.onLibraryContentSearchReady(searchOptions);

    addItemSubject.next({ data: [item], providerKey: Catalog.ItemLibrary });

    expect(spyAddItem).toBeCalledTimes(0);
    expect(toastService.error).toBeCalledTimes(1);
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
      const spyAddItem = jest.spyOn(assembliesFacade, 'addAssemblyItem');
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

      expect(spyAddItem).toBeCalledTimes(0);
      expect(toastService.error).toHaveBeenCalledWith('assemblies.assembliesContentSearch.addItemFailMessage');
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


  describe('onLibraryContentSearchReady- Topaz item', () => {
    const expectedAssemblyItemUndefinedValues: AssemblyItemUi = {
      id: fakeGuid,
      source: ItemSourceType.Topaz,
      sourceId: 'component ID',
      quantity: 1,
      frequency: 1,
      calculationBase: CalculationBaseType.Count,
      measureType: MeasureType.Count,
      itemDescription: 'description',
      size: '1/2',
      price: 0,
      labor: 0,
      priceUnit: 1,
      laborUnit: 1,
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: 'installationType',
      color: 'color',
      material: 'material',
      finish: 'finish',
    };

    const itemUndefinedValues = {
      id: 'component ID',
      itemDescription: 'description',
      size: '1/2',
      unitPrice: undefined,
      laborHours: undefined,
      priceUnit: 0,
      laborUnit: 0,
      measureType: MeasureType.Count,
      modelSources: ['buildingData'],
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: 'installationType',
      color: 'color',
      material: 'material',
      finish: 'finish',
    };

    const expectedAssemblyItemProvidedValue: AssemblyItemUi = {
      id: fakeGuid,
      source: ItemSourceType.Topaz,
      sourceId: 'component ID',
      quantity: 1,
      frequency: 1,
      calculationBase: CalculationBaseType.Length,
      measureType: MeasureType.Length,
      itemDescription: 'description',
      size: '1/2',
      price: 2,
      labor: 3,
      priceUnit: 3,
      laborUnit: 5,
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: 'installationType',
      color: 'color',
      material: 'material',
      finish: 'finish',
    };

    const itemProvidedValue = {
      id: 'component ID',
      itemDescription: 'description',
      size: '1/2',
      unitPrice: 2,
      laborHours: 3,
      priceQuantity: 3,
      laborQuantity: 5,
      measureType: MeasureType.Length,
      modelSources: ['buildingData'],
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: 'installationType',
      color: 'color',
      material: 'material',
      finish: 'finish',
    };

    const expectedAssemblyItemNoPriceQty: AssemblyItemUi = {
      id: fakeGuid,
      source: ItemSourceType.Topaz,
      sourceId: 'component ID',
      quantity: 1,
      frequency: 1,
      calculationBase: CalculationBaseType.Count,
      measureType: MeasureType.Count,
      itemDescription: 'description',
      size: '1/2',
      price: 2,
      labor: 3,
      priceUnit: 5,
      laborUnit: 5,
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: 'installationType',
      color: 'color',
      material: 'material',
      finish: 'finish',
    };

    const itemNoPriceQty = {
      id: 'component ID',
      itemDescription: 'description',
      size: '1/2',
      unitPrice: 2,
      laborHours: 3,
      priceQuantity: 0,
      laborQuantity: 5,
      measureType: MeasureType.Count,
      modelSources: ['buildingData'],
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: 'installationType',
      color: 'color',
      material: 'material',
      finish: 'finish',
    };

    const expectedAssemblyItemNoLaborQty: AssemblyItemUi = {
      id: fakeGuid,
      source: ItemSourceType.Topaz,
      sourceId: 'component ID',
      quantity: 1,
      frequency: 1,
      calculationBase: CalculationBaseType.Count,
      measureType: MeasureType.Count,
      itemDescription: 'description',
      size: '1/2',
      price: 2,
      labor: 3,
      priceUnit: 7,
      laborUnit: 7,
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: 'installationType',
      color: 'color',
      material: 'material',
      finish: 'finish',
    };

    const itemNoLaborQty = {
      id: 'component ID',
      itemDescription: 'description',
      size: '1/2',
      unitPrice: 2,
      laborHours: 3,
      priceQuantity: 7,
      laborQuantity: 0,
      measureType: MeasureType.Count,
      modelSources: ['buildingData'],
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: 'installationType',
      color: 'color',
      material: 'material',
      finish: 'finish',
    };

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
    [
      {
        expected: expectedAssemblyItemUndefinedValues,
        item: itemUndefinedValues,
        message: 'should use default values when an assembly search result is added and the values are undefined',
      },
      {
        expected: expectedAssemblyItemProvidedValue,
        item: itemProvidedValue,
        message: 'should use the provided values when an topaz search result with values is added',
      },
      {
        expected: expectedAssemblyItemNoPriceQty,
        item: itemNoPriceQty,
        message: 'should use the laborQuantity value when an topaz search result with no priceQuantity value is added',
      },
      {
        expected: expectedAssemblyItemNoLaborQty,
        item: itemNoLaborQty,
        message: 'should use the priceQuantity value when an topaz search result with no laborQuantity value is added',
      },
    ].forEach((testCase) =>
      it(testCase.message, () => {
        const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
        fixture.detectChanges();
        const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);

        assembliesFacade.assemblyItems$ = of([assemblyItem]);

        const addAssemblyItemSpy = jest.spyOn(assembliesFacade, 'addAssemblyItem');
        const addItemSubject = new Subject<any>();
        const searchOptions = <any>{
          api: {
            events: {
              searchItemsAdded$: addItemSubject.asObservable(),
            },
          },
        };

        fixture.componentInstance.onLibraryContentSearchReady(searchOptions);
        addItemSubject.next({ data: [testCase.item] });

        expect(addAssemblyItemSpy).toHaveBeenCalledWith(testCase.expected);
      })
    );
  });

  describe('onLibraryContentSearchReady- Custom item', () => {
    const expectedAssemblyCustomItemUndefinedValues: AssemblyItemUi = {
      id: fakeGuid,
      source: ItemSourceType.ContentListManager,
      sourceId: 'component ID',
      quantity: 1,
      frequency: 1,
      calculationBase: CalculationBaseType.Count,
      measureType: MeasureType.Count,
      itemDescription: 'description',
      size: '1/2',
      price: 0,
      labor: 0,
      priceUnit: 1,
      laborUnit: 1,
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: null,
      color: null,
      material: 'material',
      finish: null,
    };

    const customItemUndefinedValues = {
      id: 'component ID',
      description: 'description',
      itemProps: {
        size: '1/2',
        unitPrice: undefined,
        laborHours: undefined,
        priceUnit: 0,
        laborUnit: 0,
        measureType: MeasureType.Count,
        modelSources: ['buildingData'],
        catalogNumber: 'catalogNumber',
        manufacturerName: 'manufacturerName',
        material: 'material',
      },
    };

    const expectedAssemblyCustomItemProvidedValue: AssemblyItemUi = {
      id: fakeGuid,
      source: ItemSourceType.ContentListManager,
      sourceId: 'component ID',
      quantity: 1,
      frequency: 1,
      calculationBase: CalculationBaseType.Length,
      measureType: MeasureType.Length,
      itemDescription: 'description',
      size: '1/2',
      price: 2,
      labor: 3,
      priceUnit: 3,
      laborUnit: 5,
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: null,
      color: null,
      material: 'material',
      finish: null,
    };

    const customItemProvidedValue = {
      id: 'component ID',
      description: 'description',
      itemProps: {
        size: '1/2',
        unitPrice: 2,
        laborHours: 3,
        priceQuantity: 3,
        laborQuantity: 5,
        measureType: 'length',
        modelSources: ['buildingData'],
        catalogNumber: 'catalogNumber',
        manufacturerName: 'manufacturerName',
        installationType: 'installationType',
        color: 'color',
        material: 'material',
        finish: 'finish',
      },
    };

    const expectedAssemblyCustomItemNoPriceQty: AssemblyItemUi = {
      id: fakeGuid,
      source: ItemSourceType.ContentListManager,
      sourceId: 'component ID',
      quantity: 1,
      frequency: 1,
      calculationBase: CalculationBaseType.Count,
      measureType: MeasureType.Count,
      itemDescription: 'description',
      size: '1/2',
      price: 2,
      labor: 3,
      priceUnit: 5,
      laborUnit: 5,
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: null,
      color: null,
      material: 'material',
      finish: null,
    };

    const customItemNoPriceQty = {
      id: 'component ID',
      description: 'description',
      itemProps: {
        size: '1/2',
        unitPrice: 2,
        laborHours: 3,
        priceQuantity: 0,
        laborQuantity: 5,
        measureType: 'count',
        modelSources: ['buildingData'],
        catalogNumber: 'catalogNumber',
        manufacturerName: 'manufacturerName',
        installationType: 'installationType',
        color: 'color',
        material: 'material',
        finish: 'finish',
      },
    };

    const expectedAssemblyCustomItemNoLaborQty: AssemblyItemUi = {
      id: fakeGuid,
      source: ItemSourceType.ContentListManager,
      sourceId: 'component ID',
      quantity: 1,
      frequency: 1,
      calculationBase: CalculationBaseType.Count,
      measureType: MeasureType.Count,
      itemDescription: 'description',
      size: '1/2',
      price: 2,
      labor: 3,
      priceUnit: 7,
      laborUnit: 7,
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: null,
      color: null,
      material: 'material',
      finish: null,
    };

    const expectedAssemblyCustomLenghtItemNoLaborQty: AssemblyItemUi = {
      id: fakeGuid,
      source: ItemSourceType.ContentListManager,
      sourceId: 'component ID',
      quantity: 1,
      frequency: 1,
      calculationBase: CalculationBaseType.Length,
      measureType: MeasureType.Length,
      itemDescription: 'description',
      size: '1/2',
      price: 2,
      labor: 3,
      priceUnit: 7,
      laborUnit: 7,
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: null,
      color: null,
      material: 'material',
      finish: null,
    };

    const customItemNoLaborQty = {
      id: 'component ID',
      description: 'description',
      itemProps: {
        size: '1/2',
        unitPrice: 2,
        laborHours: 3,
        priceQuantity: 7,
        laborQuantity: 0,
        measureType: 'count',
        modelSources: ['buildingData'],
        catalogNumber: 'catalogNumber',
        manufacturerName: 'manufacturerName',
        installationType: 'installationType',
        color: 'color',
        material: 'material',
        finish: 'finish',
      },
    };

    const customLenghtItemNoLaborQty = {
      id: 'component ID',
      description: 'description',
      itemProps: {
        size: '1/2',
        unitPrice: 2,
        laborHours: 3,
        priceQuantity: 7,
        laborQuantity: 0,
        measureType: 'length',
        modelSources: ['buildingData'],
        catalogNumber: 'catalogNumber',
        manufacturerName: 'manufacturerName',
        installationType: 'installationType',
        color: 'color',
        material: 'material',
        finish: 'finish',
      },
    };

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
      catalogNumber: 'catalogNumber',
      manufacturerName: 'manufacturerName',
      installationType: 'installationType',
      color: 'color',
      material: 'material',
      finish: 'finish',
    } as AssemblyItemUi;

    [
      {
        expected: expectedAssemblyCustomItemUndefinedValues,
        item: customItemUndefinedValues,
        message: 'should use default values when an assembly search result is added and the values are undefined',
      },
      {
        expected: expectedAssemblyCustomItemProvidedValue,
        item: customItemProvidedValue,
        message: 'should use the provided values when an custom item search result with values is added',
      },
      {
        expected: expectedAssemblyCustomItemNoPriceQty,
        item: customItemNoPriceQty,
        message:
          'should use the laborQuantity value when an custom item search result with no priceQuantity value is added',
      },
      {
        expected: expectedAssemblyCustomItemNoLaborQty,
        item: customItemNoLaborQty,
        message:
          'should use the priceQuantity value when an custom item search result with no laborQuantity value is added',
      },
      {
        expected: expectedAssemblyCustomLenghtItemNoLaborQty,
        item: customLenghtItemNoLaborQty,
        message:
          'should use the priceQuantity value when an custom lenght item search result with no laborQuantity value is added',
      },
    ].forEach((testCase) =>
      it(testCase.message, () => {
        const fixture = TestBed.createComponent(AssemblyContentSearchComponent);
        fixture.detectChanges();

        const assembliesFacade: AssembliesFacade = TestBed.inject(AssembliesFacade);
        assembliesFacade.assemblyItems$ = of([assemblyItem]);
        const addAssemblyItemSpy = jest.spyOn(assembliesFacade, 'addAssemblyItem');
        const addItemSubject = new Subject<any>();
        const searchOptions = <any>{
          api: {
            events: {
              searchItemsAdded$: addItemSubject.asObservable(),
            },
          },
        };
        fixture.componentInstance.onLibraryContentSearchReady(searchOptions);

        addItemSubject.next({ data: [testCase.item], providerKey: Catalog.ItemLibrary });

        expect(addAssemblyItemSpy).toHaveBeenCalledWith(testCase.expected);
      })
    );
  });
});
