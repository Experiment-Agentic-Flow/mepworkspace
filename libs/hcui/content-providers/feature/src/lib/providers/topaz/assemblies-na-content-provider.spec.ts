import { TestBed } from '@angular/core/testing';
import { AssemblyType, Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { AssembliesNAContentProvider } from './assemblies-na-content-provider';
import {
  AssemblySearchAdapter,
  AssemblySearchAdapterFactory,
  AssemblySearchService,
} from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import { AssemblyDetail, LaborValues, LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { StateService } from '../../application-services/state.service';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

describe('AssembliesNAContentProvider', () => {
  let laborUnits$: BehaviorSubject<LaborUnits>;
  beforeEach(() => {
    const assemblySearchServiceStub = MockService(AssemblySearchService);    
    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: featureScopeName } }),
      translate(item) {
        return item;
      },
    };

    const assemblySearchAdapterFactoryStub = MockService(AssemblySearchAdapterFactory, {
      createAdapter: () => MockService(AssemblySearchAdapter),
    });

    laborUnits$ = new BehaviorSubject(LaborUnits.TrimbleLabor);
    const stateServiceStub = MockService(StateService, {
      laborUnits$: laborUnits$.asObservable(),
      featureAssemblyItemsEnhancements$: of(false)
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
      ],
      providers: [
        AssembliesNAContentProvider,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: AssemblySearchAdapterFactory, useFactory: () => assemblySearchAdapterFactoryStub },
        { provide: AssemblySearchService, useFactory: () => assemblySearchServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssembliesNAContentProvider);

    expect(subject).toBeDefined();
  });

  describe('Content Search Configuration', () => {
    it('should configure the content provider name', () => {
      const subject = TestBed.inject(AssembliesNAContentProvider);

      expect(subject.contentSearchConfig.providerName).toBeDefined();
    });

    it('should configure the provider key to match that of the provider', () => {
      const subject = TestBed.inject(AssembliesNAContentProvider);

      expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
    });

    it('should configure the content search adapter', () => {
      const searchAdapterFactory = TestBed.inject(AssemblySearchAdapterFactory);
      const expectedAdapter = new AssemblySearchAdapter(undefined, undefined, []);
      spyOn(searchAdapterFactory, 'createAdapter')
        .withArgs([
          {
            property: 'Continent',
            values: ['NA'],
          },
          {
            property: 'TradeDiscipline',
            values: ['Electrical'],
          },
        ])
        .and.returnValue(expectedAdapter);
      const subject = TestBed.inject(AssembliesNAContentProvider);

      expect(subject.contentSearchConfig.searchAdapter).toEqual(expectedAdapter);
    });

    describe('Results Component Configuration', () => {
      it('should display the Assembly Description column', () => {
        const subject = TestBed.inject(AssembliesNAContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.gridOptions.columns[0]).toEqual(
          jasmine.objectContaining({
            dataField: 'name',
            caption: 'contentProviders.assemblies.assemblyDescription',
          })
        );
      });
    });
  });

  describe('getContentDetails', () => {
    it('should call getAssemblyDetails', () => {
      const subject = TestBed.inject(AssembliesNAContentProvider);
      const searchAdapter = subject.assemblySearchAdapter;
      const searchService = TestBed.inject(AssemblySearchService);

      searchAdapter.cachedSearchResults = [];
      searchAdapter.cachedLengthCountSearchResults = [];
      const assemblyDetails: LengthCountAssemblyDetail = {
        assemblyId: '42336',
        name: '100A 480V SERVICE',
        components: [
          <any>{
            itemDescription: 'Test1',
            itemId: '99',
          },
        ],
        assemblyType: AssemblyType.Count,
      };
      searchService.getAssemblyDetails = jasmine
        .createSpy('getAssemblyDetails')
        .and.returnValue(of(assemblyDetails));

      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchService.getAssemblyDetails).toHaveBeenCalled();
    });

    it('should lookup the details of the selected assembly from cached search results if available', () => {
      const subject = TestBed.inject(AssembliesNAContentProvider);
      const searchAdapter = subject.assemblySearchAdapter;
      const searchService = TestBed.inject(AssemblySearchService);      
      const assemblyDetails: AssemblyDetail = {
        assemblyId: '42336',
        name: '100A 480V SERVICE',
        components: [
          <any>{
            itemDescription: 'Test1',
            itemId: '99',
          },
        ],
      };

      searchAdapter.cachedSearchResults = [assemblyDetails];
      searchAdapter.cachedLengthCountSearchResults = [];

      searchService.loadAssemblyComponentDetails = jasmine
        .createSpy('loadAssemblyComponentDetails')
        .and.returnValue(of(assemblyDetails));
              
      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(emits[0]).toEqual(
        jasmine.objectContaining({
          itemId: assemblyDetails.assemblyId,
          catalog: Catalog.Assemblies,
          itemDescription: assemblyDetails.name,
          measureType: ItemMeasureType.Count,
        })
      );
    });

    [
      {
        assemblyType: null,
        expectedAssemblyMeasureType: ItemMeasureType.Count,
        calculationType: null,
        expectedChildrenMeasureType: ItemMeasureType.Count,
      },
      {
        assemblyType: undefined,
        expectedAssemblyMeasureType: ItemMeasureType.Count,
        calculationType: undefined,
        expectedChildrenMeasureType: ItemMeasureType.Count,
      },
      {
        assemblyType: AssemblyType.Count,
        expectedAssemblyMeasureType: ItemMeasureType.Count,
        calculationType: 'CounT',
        expectedChildrenMeasureType: ItemMeasureType.Count,
      },
      {
        assemblyType: AssemblyType.Length,
        expectedAssemblyMeasureType: ItemMeasureType.Length,
        calculationType: 'LENGTH',
        expectedChildrenMeasureType: ItemMeasureType.Length,
      },
      {
        assemblyType: AssemblyType.LengthAndCount,
        expectedAssemblyMeasureType: ItemMeasureType.Length,
        calculationType: 'count',
        expectedChildrenMeasureType: ItemMeasureType.Count,
      },
      {
        assemblyType: 'default',
        expectedAssemblyMeasureType: undefined,
        calculationType: 'default',
        expectedChildrenMeasureType: 'default',
      },
    ].forEach((testCase: any) => {
      it(
        'should lookup the details of the selected assembly(' +
          testCase.assemblyType +
          ') from cachedLengthCountSearchResults if available and not available into cachedSearchResults',
        () => {
          const subject = TestBed.inject(AssembliesNAContentProvider);
          const searchAdapter = subject.assemblySearchAdapter;
          const searchService = TestBed.inject(AssemblySearchService);           
          const lenghtCountAssemblyDetails: LengthCountAssemblyDetail = {
            assemblyType: testCase.assemblyType,
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [
              <any>{
                productName: 'Test1',
                componentId: '99',
                calculationType: testCase.calculationType,
                frequency: '1',
              },
            ],
          };

          searchAdapter.cachedSearchResults = [];
          searchAdapter.cachedLengthCountSearchResults = [lenghtCountAssemblyDetails];

          searchService.loadAssemblyComponentDetails = jasmine
          .createSpy('loadAssemblyComponentDetails')
          .and.returnValue(of(lenghtCountAssemblyDetails));

          const emits = [];
          subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

          expect(emits[0]).toEqual(
            jasmine.objectContaining({
              assemblyType: testCase.assemblyType,
              itemId: lenghtCountAssemblyDetails.assemblyId,
              catalog: Catalog.Assemblies,
              itemDescription: lenghtCountAssemblyDetails.name,
              measureType: testCase.expectedAssemblyMeasureType,
              children: [
                jasmine.objectContaining({
                  itemDescription: 'Test1',
                  itemId: '99',
                  measureType: testCase.expectedChildrenMeasureType,
                  assemblyItemFrequency: '1',
                }),
              ],
            })
          );
        }
      );
    });

    it('should NOT modify the cached search result', () => {
      const subject = TestBed.inject(AssembliesNAContentProvider);
      const searchAdapter = subject.assemblySearchAdapter;
      const searchService = TestBed.inject(AssemblySearchService);          
      const assemblyDetails: AssemblyDetail = {
        assemblyId: '42336',
        name: '100A 480V SERVICE',
        components: [
          <any>{
            itemDescription: 'Test1',
            itemId: '99',
            traser: {
              uom: 'E',
              column3Price: 10,
            },
            accubid: {
              uom: 'C', // this variance will cause the traser.column3Price to be updated
            },
          },
        ],
      };

      searchAdapter.cachedSearchResults = [assemblyDetails];
      searchAdapter.cachedLengthCountSearchResults = [];

      searchService.loadAssemblyComponentDetails = jasmine
      .createSpy('loadAssemblyComponentDetails')
      .and.returnValue(of(assemblyDetails));
      
      
      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(assemblyDetails.components[0].traser.column3Price).toEqual(10);
    });

    it('should lookup the details of the selected assembly from the assembly service when no cached result exists', () => {
      const subject = TestBed.inject(AssembliesNAContentProvider);
      const searchAdapter = subject.assemblySearchAdapter;
      const searchService = TestBed.inject(AssemblySearchService);

      searchAdapter.cachedSearchResults = [];
      searchAdapter.cachedLengthCountSearchResults = [];
      const assemblyDetails: AssemblyDetail = {
        assemblyId: '42336',
        name: '100A 480V SERVICE',
        components: [
          <any>{
            itemDescription: 'Test1',
            itemId: '99',
          },
        ],
      };
      searchService.getAssemblyDetails = jasmine
        .createSpy('getAssemblyDetails')
        .and.returnValue(of(assemblyDetails));

      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchService.getAssemblyDetails).toHaveBeenCalled();
      expect(emits[0]).toEqual(
        jasmine.objectContaining({
          itemId: assemblyDetails.assemblyId,
          catalog: Catalog.Assemblies,
          itemDescription: assemblyDetails.name,
          measureType: ItemMeasureType.Count,
        })
      );
    });

    it('should map the details of the selected assembly', () => {
      const subject = TestBed.inject(AssembliesNAContentProvider);
      const searchAdapter = subject.assemblySearchAdapter;
      searchAdapter.cachedSearchResults = [];
      searchAdapter.cachedLengthCountSearchResults = [];

      const searchService = TestBed.inject(AssemblySearchService);
      searchService.getAssemblyDetails = jasmine.createSpy('getAssemblyDetails').and.returnValue(
        of({
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          components: [
            <any>{
              itemDescription: 'Test1',
              itemId: '99',
            },
          ],
        })
      );

      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(emits[0]).toEqual(
        jasmine.objectContaining({
          itemId: '42336',
          catalog: Catalog.Assemblies,
          itemDescription: '100A 480V SERVICE',
          measureType: ItemMeasureType.Count,
        })
      );
    });

    it('should map the details of the selected length and count assembly components', () => {
      const subject = TestBed.inject(AssembliesNAContentProvider);
      const searchAdapter = subject.assemblySearchAdapter;
      searchAdapter.cachedSearchResults = [];
      searchAdapter.cachedLengthCountSearchResults = [];

      const assemblySearchService = TestBed.inject(AssemblySearchService);

      const assemblyDetails = <any>{
        assemblyId: '42336',
        name: '100A 480V SERVICE',
        components: [
          {
            componentId: 'component-id',
            componentGroup: undefined,
            productClass: 'component-type',
            productName: 'component-name',
            productLine: undefined,
            productType: 'undefined',
            manufacturerName: 'component-manufacturer',
            componentName: 'component-size',
            catalogNumber: 'component-catalog-number',
            quantity: 12,
            material: 'component-material',
            measureType: 'count',
            pricing: undefined,
            labor: undefined,
            unitPrice: 0,
            laborHours: 0,
            traser: {
              column3Price: 10,
            },
            accubid: {
              labor: 20,
            },
          },
        ],
      };

      spyOn(assemblySearchService, 'getAssemblyDetails').withArgs('42336', false).and.returnValue(of(assemblyDetails));

      const emits: ContentItem[] = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(emits[0].children).toEqual(
        jasmine.arrayContaining([
          jasmine.objectContaining({
            catalog: Catalog.Assemblies,
            catalogNumber: 'component-catalog-number',
            itemId: 'component-id',
            itemType: 'component-type',
            manufacturerName: 'component-manufacturer',
            size: 'component-size',
            itemDescription: 'component-name',
            measureType: ItemMeasureType.Count,
            materialName: 'component-material',
            quantity: 12,
            unitPrice: 10,
            laborHours: 20,
          }),
        ])
      );
    });

    describe('Assembly components size mapping', () => {
      [undefined, 'NULL'].forEach((componentName) => {
        it('should have no size for an assembly component if component name is ' + componentName, () => {
          const subject = TestBed.inject(AssembliesNAContentProvider);
          const searchAdapter = subject.assemblySearchAdapter;
          searchAdapter.cachedSearchResults = [];
          searchAdapter.cachedLengthCountSearchResults = [];

          const assemblySearchService = TestBed.inject(AssemblySearchService);
          const assemblyDetails: LengthCountAssemblyDetail = <any>{
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: <any>[
              {
                componentName: componentName,
              },
            ],
          };

          spyOn(assemblySearchService, 'getAssemblyDetails')
            .withArgs('42336', false)
            .and.returnValue(new BehaviorSubject(assemblyDetails).asObservable());

          const emits: ContentItem[] = [];
          subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

          expect(emits[0].children).toEqual(
            jasmine.arrayContaining([
              jasmine.objectContaining({
                size: 'No Size',
              }),
            ])
          );
        });
      });
    });

    describe('Assembly components price and labor information mapping', () => {
      [
        {
          component: { pricing: { list: 50, uom: 'C' }, labor: { value: 3.2, uom: 'E' } },
          expected: { laborHours: 3.2 },
          assemblyType: AssemblyType.Count,
        },
        {
          component: { pricing: { list: 5, uom: 'C' }, labor: { value: 14, uom: 'M' } },
          expected: { unitPrice: 5 },
          assemblyType: AssemblyType.Length,
        },
        {
          component: { pricing: { list: 50, uom: 'C' }, labor: { value: 3.2, uom: 'C' } },
          expected: { laborHours: 3.2, unitPrice: 50 },
          assemblyType: AssemblyType.LengthAndCount,
        },
      ].forEach((testCase: any) => {
        it(`should maintain a single value of the selected assembly child component when the price & labor uom values differ`, () => {
          const subject = TestBed.inject(AssembliesNAContentProvider);
          const searchAdapter = subject.assemblySearchAdapter;
          searchAdapter.cachedSearchResults = [];
          searchAdapter.cachedLengthCountSearchResults = [];
          const assemblySearchService = TestBed.inject(AssemblySearchService);
          const assemblyDetail: LengthCountAssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [testCase.component],
            assemblyType: testCase.assemblyType,
          };
          spyOn(assemblySearchService, 'getAssemblyDetails').and.returnValue(of(assemblyDetail));

          const emits: ContentItem[] = [];
          subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

          expect(emits[0].children).toEqual(jasmine.arrayContaining([jasmine.objectContaining(testCase.expected)]));
        });
      });
    });

    describe('Assembly components price and labor information mapping with split price labor unit enabled', () => {
      [
        {
          component: { pricing: { list: 50, uomQuantity: 100 }, labor: { value: 3.2, uomQuantity: 1 } },
          expected: { priceQuantity: 100, laborQuantity: 1, laborHours: 3.2, unitPrice: 50 },
          assemblyType: AssemblyType.Count,
        },
        {
          component: { pricing: { list: 5, uomQuantity: 100 }, labor: { value: 14, uomQuantity: 1000 } },
          expected: { priceQuantity: 100, laborQuantity: 1000, laborHours: 14, unitPrice: 5 },
          assemblyType: AssemblyType.Length,
        },
        {
          component: { pricing: { list: 50, uomQuantity: 100 }, labor: { value: 3.2, uomQuantity: 100 } },
          expected: { priceQuantity: 100, laborQuantity: 100, laborHours: 3.2, unitPrice: 50 },
          assemblyType: AssemblyType.LengthAndCount,
        },
      ].forEach((testCase) => {
        it(`should map price and labor quantity with unit price and labor hours`, () => {
          const subject = TestBed.inject(AssembliesNAContentProvider);
          const searchAdapter = subject.assemblySearchAdapter;
          searchAdapter.cachedSearchResults = [];
          searchAdapter.cachedLengthCountSearchResults = [];
          const assemblySearchService = TestBed.inject(AssemblySearchService);
          const assemblyDetail: LengthCountAssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [<any>{ ...testCase.component }],
            assemblyType: testCase.assemblyType,
          };
          spyOn(assemblySearchService, 'getAssemblyDetails').and.returnValue(of(assemblyDetail));

          const emits: ContentItem[] = [];
          subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

          expect(emits[0].children).toEqual(jasmine.arrayContaining([jasmine.objectContaining(testCase.expected)]));
        });
      });
    });

    [
      { assemblyType: 'Count', expectedAssemblyType: AssemblyType.Count, expectedMeasureType: ItemMeasureType.Count },
      {
        assemblyType: 'Length',
        expectedAssemblyType: AssemblyType.Length,
        expectedMeasureType: ItemMeasureType.Length,
      },
      {
        assemblyType: 'Length & Count',
        expectedAssemblyType: AssemblyType.LengthAndCount,
        expectedMeasureType: ItemMeasureType.Length,
      },
      { assemblyType: 'C', expectedAssemblyType: AssemblyType.Count, expectedMeasureType: ItemMeasureType.Count },
      { assemblyType: 'L', expectedAssemblyType: AssemblyType.Length, expectedMeasureType: ItemMeasureType.Length },
      {
        assemblyType: 'LnC',
        expectedAssemblyType: AssemblyType.LengthAndCount,
        expectedMeasureType: ItemMeasureType.Length,
      },
      {
        assemblyType: AssemblyType.Count,
        expectedAssemblyType: AssemblyType.Count,
        expectedMeasureType: ItemMeasureType.Count,
      },
      {
        assemblyType: AssemblyType.Length,
        expectedAssemblyType: AssemblyType.Length,
        expectedMeasureType: ItemMeasureType.Length,
      },
      {
        assemblyType: AssemblyType.LengthAndCount,
        expectedAssemblyType: AssemblyType.LengthAndCount,
        expectedMeasureType: ItemMeasureType.Length,
      },
    ].forEach((testCase) => {
      it('should set the right value for assemblyType and measureType on assembly parent', () => {
        const subject = TestBed.inject(AssembliesNAContentProvider);
        const searchAdapter = subject.assemblySearchAdapter;
        const assemblySearchService = TestBed.inject(AssemblySearchService);
        const lenghtCountAssemblyDetails: LengthCountAssemblyDetail = {
          assemblyType: testCase.assemblyType,
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          components: [
            <any>{
              productName: 'Test1',
              componentId: '99',
              calculationType: testCase.expectedMeasureType,
              frequency: '1',
            },
          ],
        };

        searchAdapter.cachedSearchResults = [];
        searchAdapter.cachedLengthCountSearchResults = [lenghtCountAssemblyDetails];
        spyOn(assemblySearchService, 'loadAssemblyComponentDetails').and.returnValue(of(lenghtCountAssemblyDetails));        

        const emits = [];
        subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

        expect(emits[0]).toEqual(
          jasmine.objectContaining({
            assemblyType: testCase.expectedAssemblyType,
            measureType: testCase.expectedMeasureType,
          })
        );
      });
    });
  });

  describe('Labor Hours', () => {
    let subject: AssembliesNAContentProvider;
    beforeEach(() => {
      subject = TestBed.inject(AssembliesNAContentProvider);
      subject.assemblySearchAdapter.cachedLengthCountSearchResults = [];
      subject.assemblySearchAdapter.cachedSearchResults = [];
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      const assemblyDetails = <any>{
        components: [
          {
            labor: {
              laborValues: {
                [LaborUnits.TrimbleLabor]: 1,
                [LaborUnits.MCAALabor]: 2,
                [LaborUnits.NECANormal]: 3,
                [LaborUnits.NECADifficult]: 4,
                [LaborUnits.NECAVeryDifficult]: 5,
              } as LaborValues,
            },
            laborHours: 0,
          },
        ],
      };
      spyOn(assemblySearchService, 'getAssemblyDetails').withArgs('42336', false).and.returnValue(of(assemblyDetails));
    });

    [
      { laborUnits: LaborUnits.TrimbleLabor, expectedLaborHours: 1 },
      { laborUnits: LaborUnits.MCAALabor, expectedLaborHours: 2 },
      { laborUnits: LaborUnits.NECANormal, expectedLaborHours: 3 },
      { laborUnits: LaborUnits.NECADifficult, expectedLaborHours: 4 },
      { laborUnits: LaborUnits.NECAVeryDifficult, expectedLaborHours: 5 },
    ].forEach((testCase) => {
      it('should assign right labor hours for selected labor units', () => {
        laborUnits$.next(testCase.laborUnits);

        const emits: ContentItem[] = [];
        subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

        expect(emits[0].children).toEqual(
          jasmine.arrayContaining([
            jasmine.objectContaining({
              laborHours: testCase.expectedLaborHours,
            }),
          ])
        );
      });
    });
  });
});
