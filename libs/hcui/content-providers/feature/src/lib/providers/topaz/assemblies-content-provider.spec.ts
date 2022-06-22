import { TestBed } from '@angular/core/testing';
import { AssemblyType, Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { scopeName } from '../../transloco.scope';
import { AssembliesContentProvider } from './assemblies-content-provider';
import {
  AssemblySearchAdapter,
  AssemblySearchService,
} from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import {
  AssemblyDetail,
  LengthCountAssemblyDetail,
} from '@hcworkspace/shared/content/provider/model';
import { StateService } from '../../application-services/state.service';

describe('AssembliesContentProvider', () => {
  beforeEach(() => {
    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeName } }),
      translate(item) {
        return item;
      },
    };

    const stateServiceStub = MockService(StateService, {
      isSplitPriceLaborEnabled$: of(false),
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AssembliesContentProvider,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: AssemblySearchAdapter, useFactory: () => MockService(AssemblySearchAdapter) },
        { provide: AssemblySearchService, useFactory: () => MockService(AssemblySearchService) },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssembliesContentProvider);

    expect(subject).toBeDefined();
  });

  describe('Content Search Configuration', () => {
    it('should configure the content provider name', () => {
      const subject = TestBed.inject(AssembliesContentProvider);

      expect(subject.contentSearchConfig.providerName).toBeDefined();
    });

    it('should configure the provider key to match that of the provider', () => {
      const subject = TestBed.inject(AssembliesContentProvider);

      expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
    });

    it('should configure the content search adapter', () => {
      const mockAdapter = TestBed.inject(AssemblySearchAdapter);
      const subject = TestBed.inject(AssembliesContentProvider);

      expect(subject.contentSearchConfig.searchAdapter).toBe(mockAdapter);
    });

    describe('Results Component Configuration', () => {
      it('should display the Assembly Description column', () => {
        const subject = TestBed.inject(AssembliesContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.columnDefinitions).toEqual(
          jasmine.arrayContaining([
            {
              dataField: 'name',
              caption: 'contentProviders.assemblies.assemblyDescription',
            },
          ])
        );
      });
    });
  });

  describe('getContentDetails', () => {
    it('should call searchAssembly when LengthCountAssembliesEnabled is false', () => {
      const searchAdapter = TestBed.inject(AssemblySearchAdapter);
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
      searchService.searchAssembly = jasmine.createSpy('searchAssembly').and.returnValue(of(assemblyDetails));
      const subject = TestBed.inject(AssembliesContentProvider);

      const emits = [];
      subject.getContentDetails('42336', false).subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchService.searchAssembly).toHaveBeenCalled();
    });

    it('should call searchLengthCountAssembly when LengthCountAssembliesEnabled is true', () => {
      const searchAdapter = TestBed.inject(AssemblySearchAdapter);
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
      searchService.searchLengthCountAssembly = jasmine
        .createSpy('searchLengthCountAssembly')
        .and.returnValue(of(assemblyDetails));
      const subject = TestBed.inject(AssembliesContentProvider);

      const emits = [];
      subject.getContentDetails('42336', true).subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchService.searchLengthCountAssembly).toHaveBeenCalled();
    });

    it('should lookup the details of the selected assembly from cached search results if available', () => {
      const searchAdapter = TestBed.inject(AssemblySearchAdapter);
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
      const subject = TestBed.inject(AssembliesContentProvider);

      const emits = [];
      subject.getContentDetails('42336', false).subscribe((assemblyDetail) => emits.push(assemblyDetail));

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
          const searchAdapter = TestBed.inject(AssemblySearchAdapter);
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
          const subject = TestBed.inject(AssembliesContentProvider);

          const emits = [];
          subject.getContentDetails('42336', false).subscribe((assemblyDetail) => emits.push(assemblyDetail));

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
      const searchAdapter = TestBed.inject(AssemblySearchAdapter);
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
      const subject = TestBed.inject(AssembliesContentProvider);

      const emits = [];
      subject.getContentDetails('42336', false).subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(assemblyDetails.components[0].traser.column3Price).toEqual(10);
    });

    it('should lookup the details of the selected assembly from the assembly service when no cached result exists', () => {
      const searchAdapter = TestBed.inject(AssemblySearchAdapter);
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
      searchService.searchAssembly = jasmine.createSpy('searchAssembly').and.returnValue(of(assemblyDetails));
      const subject = TestBed.inject(AssembliesContentProvider);

      const emits = [];
      subject.getContentDetails('42336', false).subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchService.searchAssembly).toHaveBeenCalled();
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
      const searchAdapter = TestBed.inject(AssemblySearchAdapter);
      searchAdapter.cachedSearchResults = [];
      searchAdapter.cachedLengthCountSearchResults = [];

      const searchService = TestBed.inject(AssemblySearchService);
      searchService.searchAssembly = jasmine.createSpy('searchAssembly').and.returnValue(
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
      const subject = TestBed.inject(AssembliesContentProvider);

      const emits = [];
      subject.getContentDetails('42336', false).subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(emits[0]).toEqual(
        jasmine.objectContaining({
          itemId: '42336',
          catalog: Catalog.Assemblies,
          itemDescription: '100A 480V SERVICE',
          measureType: ItemMeasureType.Count,
        })
      );
    });

    it('should map the details of the selected assembly components', () => {
      const searchAdapter = TestBed.inject(AssemblySearchAdapter);
      searchAdapter.cachedSearchResults = [];
      searchAdapter.cachedLengthCountSearchResults = [];

      const subject = TestBed.inject(AssembliesContentProvider);
      const assemblySearchService = TestBed.inject(AssemblySearchService);

      const assemblyDetails: AssemblyDetail = {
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

      spyOn(assemblySearchService, 'searchAssembly').withArgs('42336').and.returnValue(of(assemblyDetails));

      const emits: ContentItem[] = [];
      subject.getContentDetails('42336', false).subscribe((assemblyDetail) => emits.push(assemblyDetail));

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
            priceLaborUnitMeasure: '',
            quantity: 12,
          }),
        ])
      );
    });

    it('should map the details of the selected length and count assembly components', () => {
      const searchAdapter = TestBed.inject(AssemblySearchAdapter);
      searchAdapter.cachedSearchResults = [];
      searchAdapter.cachedLengthCountSearchResults = [];

      const subject = TestBed.inject(AssembliesContentProvider);
      const assemblySearchService = TestBed.inject(AssemblySearchService);

      const assemblyDetails = {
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

      spyOn(assemblySearchService, 'searchAssembly').withArgs('42336').and.returnValue(of(assemblyDetails));

      const emits: ContentItem[] = [];
      subject.getContentDetails('42336', false).subscribe((assemblyDetail) => emits.push(assemblyDetail));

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
            priceLaborUnitMeasure: '',
            quantity: 12,
            unitPrice: 0,
            laborHours: 0,
          }),
        ])
      );
    });

    describe('Assembly components size mapping', () => {
      it('should have no size for an assembly component if component name is undefined', () => {
        const searchAdapter = TestBed.inject(AssemblySearchAdapter);
        searchAdapter.cachedSearchResults = [];
        searchAdapter.cachedLengthCountSearchResults = [];

        const subject = TestBed.inject(AssembliesContentProvider);
        const assemblySearchService = TestBed.inject(AssemblySearchService);
        const assemblyDetails: AssemblyDetail = {
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          components: <any>[
            {
              componentName: undefined,
            },
          ],
        };

        spyOn(assemblySearchService, 'searchAssembly').withArgs('42336').and.returnValue(of(assemblyDetails));

        const emits: ContentItem[] = [];
        subject.getContentDetails('42336', false).subscribe((assemblyDetail) => emits.push(assemblyDetail));

        expect(emits[0].children).toEqual(
          jasmine.arrayContaining([
            jasmine.objectContaining({
              size: 'No Size',
            }),
          ])
        );
      });

      it('should have no size for an assembly component if component name is "NULL"', () => {
        const searchAdapter = TestBed.inject(AssemblySearchAdapter);
        searchAdapter.cachedSearchResults = [];
        searchAdapter.cachedLengthCountSearchResults = [];

        const subject = TestBed.inject(AssembliesContentProvider);
        const assemblySearchService = TestBed.inject(AssemblySearchService);
        const assemblyDetails: AssemblyDetail = {
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          components: <any>[
            {
              componentName: 'NULL',
            },
          ],
        };

        spyOn(assemblySearchService, 'searchAssembly').withArgs('42336').and.returnValue(of(assemblyDetails));

        const emits: ContentItem[] = [];
        subject.getContentDetails('42336', false).subscribe((assemblyDetail) => emits.push(assemblyDetail));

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
        { component: { traser: { uom: 'E' } }, expected: { priceLaborUnit: 1 } },
        { component: { traser: { uom: 'C' } }, expected: { priceLaborUnit: 100 } },
        { component: { traser: { uom: 'M' } }, expected: { priceLaborUnit: 1000 } },
      ].forEach((testCase: any) => {
        it(`should map the price uom symbol ${testCase.component.traser.uom} to priceLaborUnit ${testCase.expected.priceLaborUnit} for the selected assembly child component`, () => {
          const searchAdapter = TestBed.inject(AssemblySearchAdapter);
          searchAdapter.cachedSearchResults = [];
          searchAdapter.cachedLengthCountSearchResults = [];

          const assemblySearchService = TestBed.inject(AssemblySearchService);
          const assemblyDetails: AssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [testCase.component],
          };

          spyOn(assemblySearchService, 'searchAssembly').and.returnValue(of(assemblyDetails));
          const subject = TestBed.inject(AssembliesContentProvider);

          const emits: ContentItem[] = [];
          subject.getContentDetails('42336', false).subscribe((assemblyDetail) => emits.push(assemblyDetail));

          expect(emits[0].children).toEqual(jasmine.arrayContaining([jasmine.objectContaining(testCase.expected)]));
        });
      });

      [
        { component: { traser: undefined, accubid: undefined }, expected: { priceLaborUnit: 1 } },
        { component: { traser: undefined, accubid: { uom: 'C' } }, expected: { priceLaborUnit: 100 } },
        { component: { traser: { uom: 'C' }, accubid: undefined }, expected: { priceLaborUnit: 100 } },
      ].forEach((testCase: any) => {
        it(`should map the priceLaborUnit for the selected assembly child component`, () => {
          const searchAdapter = TestBed.inject(AssemblySearchAdapter);
          searchAdapter.cachedSearchResults = [];
          searchAdapter.cachedLengthCountSearchResults = [];

          const assemblySearchService = TestBed.inject(AssemblySearchService);
          const assemblyDetails: AssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [testCase.component],
          };
          spyOn(assemblySearchService, 'searchAssembly').and.returnValue(of(assemblyDetails));
          const subject = TestBed.inject(AssembliesContentProvider);

          const emits: ContentItem[] = [];
          subject.getContentDetails('42336', false).subscribe((assemblyDetail) => emits.push(assemblyDetail));

          expect(emits[0].children).toEqual(jasmine.arrayContaining([jasmine.objectContaining(testCase.expected)]));
        });
      });

      [
        {
          isLengthCountAssembliesEnabled: false,
          component: { traser: { column3Price: 50, uom: 'C' }, accubid: { labor: 3.2, uom: 'E' } },
          expected: { priceLaborUnit: 100, laborHours: 320 },
        },
        {
          isLengthCountAssembliesEnabled: false,
          component: { traser: { column3Price: 5, uom: 'C' }, accubid: { labor: 14, uom: 'M' } },
          expected: { priceLaborUnit: 1000, unitPrice: 50 },
        },
        {
          isLengthCountAssembliesEnabled: false,
          component: { traser: { column3Price: 50, uom: 'C' }, accubid: { labor: 3.2, uom: 'C' } },
          expected: { priceLaborUnit: 100, laborHours: 3.2, unitPrice: 50 },
        },
      ].forEach((testCase: any) => {
        it(`should maintain a single priceLaborUnit value of the selected assembly child component when the price & labor uom values differ and LengthCountAssembliesEnabled is false`, () => {
          const searchAdapter = TestBed.inject(AssemblySearchAdapter);
          searchAdapter.cachedSearchResults = [];
          searchAdapter.cachedLengthCountSearchResults = [];
          const assemblySearchService = TestBed.inject(AssemblySearchService);
          const assemblyDetail: AssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [testCase.component],
          };
          spyOn(assemblySearchService, 'searchAssembly').and.returnValue(of(assemblyDetail));

          const subject = TestBed.inject(AssembliesContentProvider);
          const emits: ContentItem[] = [];
          subject
            .getContentDetails('42336', testCase.isLengthCountAssembliesEnabled)
            .subscribe((assemblyDetail) => emits.push(assemblyDetail));

          expect(emits[0].children).toEqual(jasmine.arrayContaining([jasmine.objectContaining(testCase.expected)]));
        });
      });

      [
        {
          isLengthCountAssembliesEnabled: true,
          component: { pricing: { list: 50, uom: 'C' }, labor: { value: 3.2, uom: 'E' } },
          expected: { priceLaborUnit: 100, laborHours: 320 },
          assemblyType: AssemblyType.Count,
        },
        {
          isLengthCountAssembliesEnabled: true,
          component: { pricing: { list: 5, uom: 'C' }, labor: { value: 14, uom: 'M' } },
          expected: { priceLaborUnit: 1000, unitPrice: 50 },
          assemblyType: AssemblyType.Length,
        },
        {
          isLengthCountAssembliesEnabled: true,
          component: { pricing: { list: 50, uom: 'C' }, labor: { value: 3.2, uom: 'C' } },
          expected: { priceLaborUnit: 100, laborHours: 3.2, unitPrice: 50 },
          assemblyType: AssemblyType.LengthAndCount,
        },
      ].forEach((testCase: any) => {
        it(`should maintain a single priceLaborUnit value of the selected assembly child component when the price & labor uom values differ and LengthCountAssembliesEnabled is true`, () => {
          const searchAdapter = TestBed.inject(AssemblySearchAdapter);
          searchAdapter.cachedSearchResults = [];
          searchAdapter.cachedLengthCountSearchResults = [];
          const assemblySearchService = TestBed.inject(AssemblySearchService);
          const assemblyDetail: LengthCountAssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [testCase.component],
            assemblyType: testCase.assemblyType,
          };
          spyOn(assemblySearchService, 'searchLengthCountAssembly').and.returnValue(of(assemblyDetail));

          const subject = TestBed.inject(AssembliesContentProvider);
          const emits: ContentItem[] = [];
          subject
            .getContentDetails('42336', testCase.isLengthCountAssembliesEnabled)
            .subscribe((assemblyDetail) => emits.push(assemblyDetail));

          expect(emits[0].children).toEqual(jasmine.arrayContaining([jasmine.objectContaining(testCase.expected)]));
        });
      });
    });

    describe('Assembly components price and labor information mapping with split price labor unit enabled', () => {
      describe('Length and count assembly feature flag is not enabled', () => {
        [
          {
            component: { traser: { column3Price: 50, uom: 'C' }, accubid: { labor: 3.2, uomQuantity: 1 } },
            expected: { priceQuantity: 100, laborQuantity: 1, laborHours: 3.2, unitPrice: 50 },
          },
          {
            component: { traser: { column3Price: 5, uom: 'C' }, accubid: { labor: 14, uomQuantity: 1000 } },
            expected: { priceQuantity: 100, laborQuantity: 1000, unitPrice: 5, laborHours: 14 },
          },
          {
            component: { traser: { column3Price: 50, uom: 'C' }, accubid: { labor: 3.2, uomQuantity: 100 } },
            expected: { priceQuantity: 100, laborQuantity: 100, unitPrice: 50, laborHours: 3.2 },
          },
        ].forEach((testCase) => {
          it(`should map price and labor quantity with unit price and labor hours`, () => {
            const stateService = TestBed.inject(StateService);
            stateService.isSplitPriceLaborEnabled$ = of(true);
            const searchAdapter = TestBed.inject(AssemblySearchAdapter);
            searchAdapter.cachedSearchResults = [];
            searchAdapter.cachedLengthCountSearchResults = [];
            const assemblySearchService = TestBed.inject(AssemblySearchService);
            const assemblyDetail: AssemblyDetail = {
              assemblyId: '42336',
              name: '100A 480V SERVICE',
              components: [<any>{...testCase.component}],
            };
            spyOn(assemblySearchService, 'searchAssembly').and.returnValue(of(assemblyDetail));

            const subject = TestBed.inject(AssembliesContentProvider);
            const emits: ContentItem[] = [];
            subject
              .getContentDetails('42336', false)
              .subscribe((assemblyDetail) => emits.push(assemblyDetail));

            expect(emits[0].children).toEqual(jasmine.arrayContaining([jasmine.objectContaining(testCase.expected)]));
          });
        });
      });

      describe('Length and count assembly feature flag is enabled', () => {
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
            const stateService = TestBed.inject(StateService);
            stateService.isSplitPriceLaborEnabled$ = of(true);
            const searchAdapter = TestBed.inject(AssemblySearchAdapter);
            searchAdapter.cachedSearchResults = [];
            searchAdapter.cachedLengthCountSearchResults = [];
            const assemblySearchService = TestBed.inject(AssemblySearchService);
            const assemblyDetail: LengthCountAssemblyDetail = {
              assemblyId: '42336',
              name: '100A 480V SERVICE',
              components: [<any>{...testCase.component}],
              assemblyType: testCase.assemblyType,
            };
            spyOn(assemblySearchService, 'searchLengthCountAssembly').and.returnValue(of(assemblyDetail));

            const subject = TestBed.inject(AssembliesContentProvider);
            const emits: ContentItem[] = [];
            subject
              .getContentDetails('42336', true)
              .subscribe((assemblyDetail) => emits.push(assemblyDetail));

            expect(emits[0].children).toEqual(jasmine.arrayContaining([jasmine.objectContaining(testCase.expected)]));
          });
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
      it('should set the right value for assemblyType and measureType on assembly parent when isLengthCountAssembliesEnabled is enabled', () => {
        const searchAdapter = TestBed.inject(AssemblySearchAdapter);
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
        const subject = TestBed.inject(AssembliesContentProvider);

        const emits = [];
        subject.getContentDetails('42336', true).subscribe((assemblyDetail) => emits.push(assemblyDetail));

        expect(emits[0]).toEqual(
          jasmine.objectContaining({
            assemblyType: testCase.expectedAssemblyType,
            measureType: testCase.expectedMeasureType,
          })
        );
      });
    });
  });
});
