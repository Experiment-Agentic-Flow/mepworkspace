import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { WorkbenchAssembliesElectricalContentProvider } from './workbench-assemblies-electrical-content-provider';

import {
  AssemblyType,
  ContentItem,
  DiscriminatorIndustry,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { AssemblyDetail, LaborValues, LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import {
  AssemblyLibrarySearchAdapter,
  AssemblyLibrarySearchService,
  AssemblyLibrarySearchServiceNew,
} from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { WorkbenchAssembliesSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { StateService } from '../../application-services/state.service';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

describe('WorkbenchAssembliesElectricalContentProvider', () => {
  let laborUnits$: BehaviorSubject<LaborUnits>;
  beforeEach(() => {
    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: featureScopeName } }),
      translate(item) {
        return item;
      },
    };

    const assemblyLibrarySearchService = MockService(AssemblyLibrarySearchService, {
      getAssemblyDetails(assemblyId) {
        return of({
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          components: [],
          assemblyType: AssemblyType.Count,
        });
      },
    });

    const assemblyLibrarySearchServiceNew = MockService(AssemblyLibrarySearchServiceNew, {
      getAssemblyDetails(assemblyId) {
        return of({
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          components: [],
          assemblyType: AssemblyType.Count,
        });
      },
    });

    laborUnits$ = new BehaviorSubject(LaborUnits.TrimbleLabor);
    const stateServiceStub = MockService(StateService, {
      laborUnits$: laborUnits$.asObservable(),
    });

    const licenseStub = MockService(LicenseFacade, {
      featureDevTrimbleCreatorReplacement$: of(false),
    });

    const workbenchAssembliesSearchConfigFactory = MockService(WorkbenchAssembliesSearchConfigFactory, {
      getSearchConfig: () =>
        of({
          providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
          providerName: 'Assembly Library',
          searchAdapter: {
            cachedLengthCountSearchResults: [],
          },
        } as any),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        WorkbenchAssembliesElectricalContentProvider,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: AssemblyLibrarySearchService, useFactory: () => assemblyLibrarySearchService },
        { provide: AssemblyLibrarySearchServiceNew, useFactory: () => assemblyLibrarySearchServiceNew },
        { provide: WorkbenchAssembliesSearchConfigFactory, useFactory: () => workbenchAssembliesSearchConfigFactory },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);

    expect(subject).toBeDefined();
  });

  it('should declare the provider key', () => {
    const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);

    expect(subject.providerKey).toEqual(WORKBENCH_ASSEMBLIES_PROVIDER_KEY);
  });

  it('should provide workbench assemblies Electrical with category search enabled search configuration', () => {
    const expectedConfig = { provider: 'na-elec' } as any;
    const configFactory = TestBed.inject(WorkbenchAssembliesSearchConfigFactory);
    spyOn(configFactory, 'getSearchConfig')
      .withArgs(DiscriminatorIndustry.Electrical)
      .and.returnValue(of(expectedConfig));

    const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);

    expect(subject.contentSearchConfig).toEqual(expectedConfig);
  });

  describe('getContentDetails', () => {
    it('should call getAssemblyDetails', () => {
      const searchService = TestBed.inject(AssemblyLibrarySearchService);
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
      searchService.getAssemblyDetails = jasmine.createSpy('getAssemblyDetails').and.returnValue(of(assemblyDetails));
      const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);

      const emits = [];
      subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchService.getAssemblyDetails).toHaveBeenCalled();
    });

    it('should call getAssemblyDetails using new workbench endpoint when featureDevTrimbleCreatorReplacement is true', () => {
      const searchServiceNew = TestBed.inject(AssemblyLibrarySearchServiceNew);
      const assemblyDetails: LengthCountAssemblyDetail = {
        assemblyId: '42336',
        name: '100A 480V SERVICE',
        items: [
          <any>{
            itemDescription: 'Test1',
            itemId: '99',
            calculationType: 'count',
          },
        ],
      };
      searchServiceNew.getAssemblyDetails = jasmine.createSpy('getAssemblyDetails').and.returnValue(of(assemblyDetails));
      const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      subject.featureDevTrimbleCreatorReplacement = true;

      const emits = [];
      subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchServiceNew.getAssemblyDetails).toHaveBeenCalled();
    });

    it('should call loadAssemblyComponentDetails using new workbench endpoint when featureDevTrimbleCreatorReplacement is true', () => {
        const searchServiceNew = TestBed.inject(AssemblyLibrarySearchServiceNew);
        const lenghtCountAssemblyDetails: LengthCountAssemblyDetail = {
          assemblyType: 'default',
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          components: [
            <any>{
              productName: 'Test1',
              componentId: '99',
              calculationType: 'default',
              frequency: '1',
            },
          ],
        };

        spyOn(searchServiceNew, 'getAssemblyDetails');
        spyOn(searchServiceNew, 'loadAssemblyComponentDetails');
        const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
        subject.featureDevTrimbleCreatorReplacement = true;
        searchServiceNew.loadAssemblyComponentDetails = jasmine
          .createSpy('loadAssemblyComponentDetails')
          .and.returnValue(of(lenghtCountAssemblyDetails));
        (subject.contentSearchConfig.searchAdapter as AssemblyLibrarySearchAdapter).cachedLengthCountSearchResults = [
          lenghtCountAssemblyDetails,
        ];

        const emits = [];
        subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

        expect(searchServiceNew.loadAssemblyComponentDetails).toHaveBeenCalled();
        expect(searchServiceNew.getAssemblyDetails).not.toHaveBeenCalled();
      }
    );

    it('should determine assemblyType based on items children when featureDevTrimbleCreatorReplacement is true', () => {
      const searchServiceNew = TestBed.inject(AssemblyLibrarySearchServiceNew);
      [
        {
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          items: [
            <any>{
              itemDescription: 'Test1',
              itemId: '99',
              calculationType: 'count',
            },
          ],
        },
        {
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          items: [
            <any>{
              itemDescription: 'Test1',
              itemId: '99',
              calculationType: 'length',
            },
          ],
        },
        {
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          items: [
            <any>{
              itemDescription: 'Test1',
              itemId: '99',
              calculationType: 'count',
            },
            <any>{
              itemDescription: 'Test2',
              itemId: '99',
              calculationType: 'length',
            },
          ],
        }
      ].forEach((testCase: any) => {

        let assemblyDetails = testCase;
        searchServiceNew.getAssemblyDetails = jasmine.createSpy('getAssemblyDetails').and.returnValue(of(assemblyDetails));
        const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
        subject.featureDevTrimbleCreatorReplacement = true;

        const emits = [];
        subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

        expect(searchServiceNew.getAssemblyDetails).toHaveBeenCalled();
      });
    });

    it('should call getAssemblyDetails if cached assembly has no components', () => {
      const searchService = TestBed.inject(AssemblyLibrarySearchService);
      const lenghtCountAssemblyDetails: LengthCountAssemblyDetail = {
        assemblyType: 'count',
        assemblyId: '42336',
        name: '100A 480V SERVICE',
        components: [],
      };

      const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      (subject.contentSearchConfig.searchAdapter as AssemblyLibrarySearchAdapter).cachedLengthCountSearchResults = [
        lenghtCountAssemblyDetails,
      ];
      const assemblyDetails: LengthCountAssemblyDetail = {
        assemblyId: '42336',
        name: '100A 480V SERVICE',
        components: [
          <any>{
            productName: 'Test1',
            componentId: '99',
            calculationType: 'count',
            frequency: '1',
          },
        ],
        assemblyType: AssemblyType.Count,
      };
      searchService.getAssemblyDetails = jasmine.createSpy('getAssemblyDetails').and.returnValue(of(assemblyDetails));

      const emits = [];
      subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchService.getAssemblyDetails).toHaveBeenCalled();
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
          ') from cachedLengthCountSearchResults if available',
        () => {
          const searchService = TestBed.inject(AssemblyLibrarySearchService);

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

          searchService.loadAssemblyComponentDetails = jasmine
            .createSpy('loadAssemblyComponentDetails')
            .and.returnValue(of(lenghtCountAssemblyDetails));
          spyOn(searchService, 'getAssemblyDetails');
          const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
          (subject.contentSearchConfig.searchAdapter as AssemblyLibrarySearchAdapter).cachedLengthCountSearchResults = [
            lenghtCountAssemblyDetails,
          ];

          const emits = [];
          subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

          expect(searchService.getAssemblyDetails).not.toHaveBeenCalled();
          expect(emits[0]).toEqual(
            jasmine.objectContaining({
              assemblyType: testCase.assemblyType,
              itemId: lenghtCountAssemblyDetails.assemblyId,
              catalog: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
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

      const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);

      const emits = [];
      subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(assemblyDetails.components[0].traser.column3Price).toEqual(10);
    });

    it('should lookup the details of the selected assembly from the assembly service when no cached result exists', () => {
      const searchService = TestBed.inject(AssemblyLibrarySearchService);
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
      searchService.getAssemblyDetails = jasmine.createSpy('getAssemblyDetails').and.returnValue(of(assemblyDetails));
      const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);

      const emits = [];
      subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchService.getAssemblyDetails).toHaveBeenCalledWith('42336');
      expect(emits[0]).toEqual(
        jasmine.objectContaining({
          itemId: assemblyDetails.assemblyId,
          catalog: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
          itemDescription: assemblyDetails.name,
          measureType: ItemMeasureType.Count,
        })
      );
    });

    it('should map the details of the selected assembly', () => {
      const searchService = TestBed.inject(AssemblyLibrarySearchService);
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
      const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);

      const emits = [];
      subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(emits[0]).toEqual(
        jasmine.objectContaining({
          itemId: '42336',
          catalog: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
          itemDescription: '100A 480V SERVICE',
          measureType: ItemMeasureType.Count,
        })
      );
    });

    it('should map the details of the selected assembly components', () => {
      const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);

      const assemblyDetails: any = {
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
            traser: undefined,
            accubid: undefined,
          },
        ],
      };

      spyOn(assemblyLibrarySearchService, 'getAssemblyDetails').withArgs('42336').and.returnValue(of(assemblyDetails));

      const emits: ContentItem[] = [];
      subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(emits[0].children).toEqual(
        jasmine.arrayContaining([
          jasmine.objectContaining({
            catalog: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
            catalogNumber: 'component-catalog-number',
            itemId: 'component-id',
            itemType: 'component-type',
            manufacturerName: 'component-manufacturer',
            size: 'component-size',
            itemDescription: 'component-name',
            measureType: ItemMeasureType.Count,
            materialName: 'component-material',
            quantity: 12,
          }),
        ])
      );
    });

    it('should map the details of the selected length and count assembly components', () => {
      const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);

      const assemblyDetails: any = {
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
          },
        ],
      };

      spyOn(assemblyLibrarySearchService, 'getAssemblyDetails').withArgs('42336').and.returnValue(of(assemblyDetails));

      const emits: ContentItem[] = [];
      subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(emits[0].children).toEqual(
        jasmine.arrayContaining([
          jasmine.objectContaining({
            catalog: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
            catalogNumber: 'component-catalog-number',
            itemId: 'component-id',
            itemType: 'component-type',
            manufacturerName: 'component-manufacturer',
            size: 'component-size',
            itemDescription: 'component-name',
            measureType: ItemMeasureType.Count,
            materialName: 'component-material',
            quantity: 12,
            unitPrice: 0,
            laborHours: 0,
          }),
        ])
      );
    });

    describe('Assembly components size mapping', () => {
      it('should have no size for an assembly component if component name is undefined', () => {
        const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
        const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
        const assemblyDetails: any = {
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          components: <any>[
            {
              componentName: undefined,
            },
          ],
        };

        spyOn(assemblyLibrarySearchService, 'getAssemblyDetails')
          .withArgs('42336')
          .and.returnValue(of(assemblyDetails));

        const emits: ContentItem[] = [];
        subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

        expect(emits[0].children).toEqual(
          jasmine.arrayContaining([
            jasmine.objectContaining({
              size: 'No Size',
            }),
          ])
        );
      });

      it('should have no size for an assembly component if component name is "NULL"', () => {
        const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
        const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
        const assemblyDetails: any = {
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          components: <any>[
            {
              componentName: 'NULL',
            },
          ],
        };

        spyOn(assemblyLibrarySearchService, 'getAssemblyDetails')
          .withArgs('42336')
          .and.returnValue(of(assemblyDetails));

        const emits: ContentItem[] = [];
        subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

        expect(emits[0].children).toEqual(
          jasmine.arrayContaining([
            jasmine.objectContaining({
              size: 'No Size',
            }),
          ])
        );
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
          const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
          const assemblyDetail: LengthCountAssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [testCase.component],
            assemblyType: testCase.assemblyType,
          };
          spyOn(assemblyLibrarySearchService, 'getAssemblyDetails').and.returnValue(of(assemblyDetail));

          const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
          const emits: ContentItem[] = [];
          subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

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
        {
          component: { pricing: { list: 50, uomQuantity: 100 }, labor: { value: 3.2, uomQuantity: 1 } },
          expected: { priceQuantity: 100, laborQuantity: 1, laborHours: 3.2, unitPrice: 50 },
          assemblyType: 'Count',
        },
        {
          component: { pricing: { list: 5, uomQuantity: 100 }, labor: { value: 14, uomQuantity: 1000 } },
          expected: { priceQuantity: 100, laborQuantity: 1000, laborHours: 14, unitPrice: 5 },
          assemblyType: 'Length',
        },
        {
          component: { pricing: { list: 50, uomQuantity: 100 }, labor: { value: 3.2, uomQuantity: 100 } },
          expected: { priceQuantity: 100, laborQuantity: 100, laborHours: 3.2, unitPrice: 50 },
          assemblyType: 'Length & Count',
        },
      ].forEach((testCase) => {
        it(`should map price and labor quantity with unit price and labor hours`, () => {
          const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
          const assemblyDetail: LengthCountAssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [<any>{ ...testCase.component }],
            assemblyType: testCase.assemblyType,
          };
          spyOn(assemblyLibrarySearchService, 'getAssemblyDetails').and.returnValue(of(assemblyDetail));

          const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
          const emits: ContentItem[] = [];
          subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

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
        const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
        const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
        (subject.contentSearchConfig.searchAdapter as AssemblyLibrarySearchAdapter).cachedLengthCountSearchResults = [
          lenghtCountAssemblyDetails,
        ];
        assemblyLibrarySearchService.loadAssemblyComponentDetails = jasmine
          .createSpy('loadAssemblyComponentDetails')
          .and.returnValue(of(lenghtCountAssemblyDetails));

        const emits = [];
        subject.getContentDetails('42336', '100A 480V SERVICE').subscribe((assemblyDetail) => emits.push(assemblyDetail));

        expect(emits[0]).toEqual(
          jasmine.objectContaining({
            assemblyType: testCase.expectedAssemblyType,
            measureType: testCase.expectedMeasureType,
          })
        );
      });
    });

    it('should throw error and show the red toaster error message when an error ocurs', () => {
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const toastService = TestBed.inject(MepToastService);
      const translateService = TestBed.inject(TranslocoService);
      const mockError = {
        status: 0,
        message: 'A error happened',
      };
      const mockAssemblyId = 'Error Id';
      const mockAssemblyName = 'Error Name';
      spyOn(assemblyLibrarySearchService, 'getAssemblyDetails').and.returnValue(throwError(mockError));
      spyOn(toastService, 'error');
      const translateSpy = spyOn(translateService, 'translate');

      const subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      const emits = [];
      subject.getContentDetails(mockAssemblyId, mockAssemblyName).subscribe(
        (_) => {},
        (error) => {
          emits.push(error);
        }
      );
      expect(emits[0]).toEqual(mockError);
      expect(toastService.error).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith('takeoff.assemblyLibraryUnavailable');
    });
  });

  describe('Labor Hours', () => {
    let subject: WorkbenchAssembliesElectricalContentProvider;
    beforeEach(() => {
      subject = TestBed.inject(WorkbenchAssembliesElectricalContentProvider);
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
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
      spyOn(assemblyLibrarySearchService, 'getAssemblyDetails').withArgs('42336').and.returnValue(of(assemblyDetails));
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
        subject.getContentDetails('42336', 'name').subscribe((assemblyDetail) => emits.push(assemblyDetail));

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
