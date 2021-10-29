import { TestBed } from '@angular/core/testing';
import { Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { scopeName } from '../../transloco.scope';
import { DiscoveryAssembliesContentProvider } from './discovery-assemblies-content-provider';
import {
  DiscoveryAssemblyDetail,
  DiscoveryAssemblySearchAdapter,
  DiscoveryAssemblySearchService,
  DiscoverySearchService,
} from '@hcworkspace/shared/content-providers/topaz/discovery/data-access';

describe('DiscoveryAssembliesContentProvider', () => {
  beforeEach(() => {
    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeName } }),
      translate(item) {
        return item;
      },
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        DiscoveryAssembliesContentProvider,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: DiscoveryAssemblySearchAdapter, useFactory: () => MockService(DiscoveryAssemblySearchAdapter) },
        { provide: DiscoveryAssemblySearchService, useFactory: () => MockService(DiscoveryAssemblySearchService) },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DiscoveryAssembliesContentProvider);

    expect(subject).toBeDefined();
  });

  describe('Content Search Configuration', () => {
    it('should configure the content provider name', () => {
      const subject = TestBed.inject(DiscoveryAssembliesContentProvider);

      expect(subject.contentSearchConfig.providerName).toBeDefined();
    });

    it('should configure the provider key to match that of the provider', () => {
      const subject = TestBed.inject(DiscoveryAssembliesContentProvider);

      expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
    });

    it('should configure the content search adapter', () => {
      const mockAdapter = TestBed.inject(DiscoveryAssemblySearchAdapter);
      const subject = TestBed.inject(DiscoveryAssembliesContentProvider);

      expect(subject.contentSearchConfig.searchAdapter).toBe(mockAdapter);
    });

    describe('Results Component Configuration', () => {
      it('should display the Assembly Description column', () => {
        const subject = TestBed.inject(DiscoveryAssembliesContentProvider);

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
    it('should lookup the details of the selected assembly from cached search results if available', () => {
      const searchAdapter = TestBed.inject(DiscoveryAssemblySearchAdapter);
      const assemblyDetails: DiscoveryAssemblyDetail = {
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
      const subject = TestBed.inject(DiscoveryAssembliesContentProvider);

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

    it('should NOT modify the cached search result', () => {
      const searchAdapter = TestBed.inject(DiscoveryAssemblySearchAdapter);
      const assemblyDetails: DiscoveryAssemblyDetail = {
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
      const subject = TestBed.inject(DiscoveryAssembliesContentProvider);

      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(assemblyDetails.components[0].traser.column3Price).toEqual(10);
    });

    it('should lookup the details of the selected assembly from the assembly service when no cached result exists', () => {
      const searchAdapter = TestBed.inject(DiscoveryAssemblySearchAdapter);
      const searchService = TestBed.inject(DiscoveryAssemblySearchService);

      searchAdapter.cachedSearchResults = [];
      const assemblyDetails: DiscoveryAssemblyDetail = {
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
      const subject = TestBed.inject(DiscoveryAssembliesContentProvider);

      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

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
      const searchAdapter = TestBed.inject(DiscoveryAssemblySearchAdapter);
      searchAdapter.cachedSearchResults = [];

      const searchService = TestBed.inject(DiscoveryAssemblySearchService);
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
      const subject = TestBed.inject(DiscoveryAssembliesContentProvider);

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

    it('should map the details of the selected assembly components', () => {
      const searchAdapter = TestBed.inject(DiscoveryAssemblySearchAdapter);
      searchAdapter.cachedSearchResults = [];

      const subject = TestBed.inject(DiscoveryAssembliesContentProvider);
      const assemblySearchService = TestBed.inject(DiscoveryAssemblySearchService);
      const assemblyDetails: DiscoveryAssemblyDetail = {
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
            priceLaborUnitMeasure: '',
            quantity: 12,
          }),
        ])
      );
    });

    describe('Assembly components size mapping', () => {
      it('should have no size for an assembly component if component name is undefined', () => {
        const searchAdapter = TestBed.inject(DiscoveryAssemblySearchAdapter);
        searchAdapter.cachedSearchResults = [];

        const subject = TestBed.inject(DiscoveryAssembliesContentProvider);
        const assemblySearchService = TestBed.inject(DiscoveryAssemblySearchService);
        const assemblyDetails: DiscoveryAssemblyDetail = {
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
        subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

        expect(emits[0].children).toEqual(
          jasmine.arrayContaining([
            jasmine.objectContaining({
              size: 'No Size',
            }),
          ])
        );
      });

      it('should have no size for an assembly component if component name is "NULL"', () => {
        const searchAdapter = TestBed.inject(DiscoveryAssemblySearchAdapter);
        searchAdapter.cachedSearchResults = [];

        const subject = TestBed.inject(DiscoveryAssembliesContentProvider);
        const assemblySearchService = TestBed.inject(DiscoveryAssemblySearchService);
        const assemblyDetails: DiscoveryAssemblyDetail = {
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

    describe('Assembly components price and labor information mapping', () => {
      [
        { component: { traser: { uom: 'E' } }, expected: { priceLaborUnit: 1 } },
        { component: { traser: { uom: 'C' } }, expected: { priceLaborUnit: 100 } },
        { component: { traser: { uom: 'M' } }, expected: { priceLaborUnit: 1000 } },
      ].forEach((testCase: any) => {
        it(`should map the price uom symbol ${testCase.component.traser.uom} to priceLaborUnit ${testCase.expected.priceLaborUnit} for the selected assembly child component`, () => {
          const searchAdapter = TestBed.inject(DiscoveryAssemblySearchAdapter);
          searchAdapter.cachedSearchResults = [];

          const assemblySearchService = TestBed.inject(DiscoveryAssemblySearchService);
          const assemblyDetails: DiscoveryAssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [testCase.component],
          };

          spyOn(assemblySearchService, 'searchAssembly').and.returnValue(of(assemblyDetails));
          const subject = TestBed.inject(DiscoveryAssembliesContentProvider);

          const emits: ContentItem[] = [];
          subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

          expect(emits[0].children).toEqual(jasmine.arrayContaining([jasmine.objectContaining(testCase.expected)]));
        });
      });

      [
        { component: { traser: undefined, accubid: undefined }, expected: { priceLaborUnit: 1 } },
        { component: { traser: undefined, accubid: { uom: 'C' } }, expected: { priceLaborUnit: 100 } },
        { component: { traser: { uom: 'C' }, accubid: undefined }, expected: { priceLaborUnit: 100 } },
      ].forEach((testCase: any) => {
        it(`should map the priceLaborUnit for the selected assembly child component`, () => {
          const searchAdapter = TestBed.inject(DiscoveryAssemblySearchAdapter);
          searchAdapter.cachedSearchResults = [];

          const assemblySearchService = TestBed.inject(DiscoveryAssemblySearchService);
          const assemblyDetails: DiscoveryAssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [testCase.component],
          };
          spyOn(assemblySearchService, 'searchAssembly').and.returnValue(of(assemblyDetails));
          const subject = TestBed.inject(DiscoveryAssembliesContentProvider);

          const emits: ContentItem[] = [];
          subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

          expect(emits[0].children).toEqual(jasmine.arrayContaining([jasmine.objectContaining(testCase.expected)]));
        });
      });

      [
        {
          component: { traser: { column3Price: 50, uom: 'C' }, accubid: { labor: 3.2, uom: 'E' } },
          expected: { priceLaborUnit: 100, laborHours: 320 },
        },
        {
          component: { traser: { column3Price: 5, uom: 'C' }, accubid: { labor: 14, uom: 'M' } },
          expected: { priceLaborUnit: 1000, unitPrice: 50 },
        },
        {
          component: { traser: { column3Price: 50, uom: 'C' }, accubid: { labor: 3.2, uom: 'C' } },
          expected: { priceLaborUnit: 100, laborHours: 3.2, unitPrice: 50 },
        },
      ].forEach((testCase: any) => {
        it(`should maintain a single priceLaborUnit value the selected assembly child component when the price 7 labor uom values differ`, () => {
          const searchAdapter = TestBed.inject(DiscoveryAssemblySearchAdapter);
          searchAdapter.cachedSearchResults = [];
          const assemblySearchService = TestBed.inject(DiscoveryAssemblySearchService);
          const assemblyDetails: DiscoveryAssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [testCase.component],
          };
          spyOn(assemblySearchService, 'searchAssembly').and.returnValue(of(assemblyDetails));

          const subject = TestBed.inject(DiscoveryAssembliesContentProvider);
          const emits: ContentItem[] = [];
          subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

          expect(emits[0].children).toEqual(jasmine.arrayContaining([jasmine.objectContaining(testCase.expected)]));
        });
      });
    });
  });
});
