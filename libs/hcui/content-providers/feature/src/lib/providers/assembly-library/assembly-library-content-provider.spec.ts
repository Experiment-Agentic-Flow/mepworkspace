import { TestBed } from '@angular/core/testing';
import { AssemblyType, Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { MockService } from 'ng-mocks';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of, throwError } from 'rxjs';
import { scopeName } from '../../transloco.scope';
import { AssemblyLibraryContentProvider } from './assembly-library-content-provider';

import { AssemblyDetail, LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import {
  AssemblyLibrarySearchAdapter,
  AssemblyLibrarySearchService,
} from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

describe('AssemblyLibraryContentProvider', () => {
  beforeEach(() => {
    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeName } }),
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

    const assemblyLibrarySearchAdapter = MockService(AssemblyLibrarySearchAdapter, {
      cachedLengthCountSearchResults: [],
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AssemblyLibraryContentProvider,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: AssemblyLibrarySearchAdapter, useFactory: () => assemblyLibrarySearchAdapter },
        { provide: AssemblyLibrarySearchService, useFactory: () => assemblyLibrarySearchService },
        { provide: ToastService, useFactory: () => MockService(ToastService) }
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyLibraryContentProvider);

    expect(subject).toBeDefined();
  });

  it('should declare the provider key', () => {
    const subject = TestBed.inject(AssemblyLibraryContentProvider);

    expect(subject.providerKey).toEqual(Catalog.AssemblyLibrary);
  });

  describe('Content Search Configuration', () => {
    it('should configure the content provider name', () => {
      const subject = TestBed.inject(AssemblyLibraryContentProvider);

      expect(subject.contentSearchConfig.providerName).toContain('assemblyLibrary.providerName');
    });

    it('should configure the provider key to match that of the provider', () => {
      const subject = TestBed.inject(AssemblyLibraryContentProvider);

      expect(subject.contentSearchConfig.providerKey).toEqual(subject.providerKey);
    });

    it('should configure the content search adapter', () => {
      const mockAdapter = TestBed.inject(AssemblyLibrarySearchAdapter);
      const subject = TestBed.inject(AssemblyLibraryContentProvider);

      expect(subject.contentSearchConfig.searchAdapter).toBe(mockAdapter);
    });

    describe('Results Component Configuration', () => {
      it('should display the Assembly Description column', () => {
        const subject = TestBed.inject(AssemblyLibraryContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.gridOptions.columns[0]).toEqual(
          jasmine.objectContaining({
            dataField: 'name',
            caption: 'contentProviders.assemblyLibrary.assemblyDescription',
          })
        );
      });

      it('should display the folder path column', () => {
        const subject = TestBed.inject(AssemblyLibraryContentProvider);

        expect(subject.contentSearchConfig.components.resultsComponent.componentConfig.gridOptions.columns[1]).toEqual(
          jasmine.objectContaining({
            dataField: 'path',
            caption: 'contentProviders.assemblyLibrary.folderPath',
          })
        );
      });
    });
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
      const subject = TestBed.inject(AssemblyLibraryContentProvider);

      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchService.getAssemblyDetails).toHaveBeenCalled();
    });

    it('should call getAssemblyDetails if cached assembly has no components', () => {
      const searchService = TestBed.inject(AssemblyLibrarySearchService);
      const searchAdapter = TestBed.inject(AssemblyLibrarySearchAdapter);

      const lenghtCountAssemblyDetails: LengthCountAssemblyDetail = {
        assemblyType: 'count',
        assemblyId: '42336',
        name: '100A 480V SERVICE',
        components: [],
      };

      searchAdapter.cachedLengthCountSearchResults = [lenghtCountAssemblyDetails];

      const subject = TestBed.inject(AssemblyLibraryContentProvider);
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
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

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
          const searchAdapter = TestBed.inject(AssemblyLibrarySearchAdapter);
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

          spyOn(searchService, 'getAssemblyDetails');
          searchAdapter.cachedLengthCountSearchResults = [lenghtCountAssemblyDetails];
          const subject = TestBed.inject(AssemblyLibraryContentProvider);

          const emits = [];
          subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

          expect(searchService.getAssemblyDetails).not.toHaveBeenCalled();
          expect(emits[0]).toEqual(
            jasmine.objectContaining({
              assemblyType: testCase.assemblyType,
              itemId: lenghtCountAssemblyDetails.assemblyId,
              catalog: Catalog.AssemblyLibrary,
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
      const searchAdapter = TestBed.inject(AssemblyLibrarySearchAdapter);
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

      searchAdapter.cachedLengthCountSearchResults = [];
      const subject = TestBed.inject(AssemblyLibraryContentProvider);

      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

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
      const subject = TestBed.inject(AssemblyLibraryContentProvider);

      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchService.getAssemblyDetails).toHaveBeenCalledWith('42336');
      expect(emits[0]).toEqual(
        jasmine.objectContaining({
          itemId: assemblyDetails.assemblyId,
          catalog: Catalog.AssemblyLibrary,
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
      const subject = TestBed.inject(AssemblyLibraryContentProvider);

      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(emits[0]).toEqual(
        jasmine.objectContaining({
          itemId: '42336',
          catalog: Catalog.AssemblyLibrary,
          itemDescription: '100A 480V SERVICE',
          measureType: ItemMeasureType.Count,
        })
      );
    });

    it('should map the details of the selected assembly components', () => {
      const subject = TestBed.inject(AssemblyLibraryContentProvider);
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
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(emits[0].children).toEqual(
        jasmine.arrayContaining([
          jasmine.objectContaining({
            catalog: Catalog.AssemblyLibrary,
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
      const subject = TestBed.inject(AssemblyLibraryContentProvider);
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
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(emits[0].children).toEqual(
        jasmine.arrayContaining([
          jasmine.objectContaining({
            catalog: Catalog.AssemblyLibrary,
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
        const subject = TestBed.inject(AssemblyLibraryContentProvider);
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
        const subject = TestBed.inject(AssemblyLibraryContentProvider);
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

          const subject = TestBed.inject(AssemblyLibraryContentProvider);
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
          const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
          const assemblyDetail: LengthCountAssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [<any>{ ...testCase.component }],
            assemblyType: testCase.assemblyType,
          };
          spyOn(assemblyLibrarySearchService, 'getAssemblyDetails').and.returnValue(of(assemblyDetail));

          const subject = TestBed.inject(AssemblyLibraryContentProvider);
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
        const searchAdapter = TestBed.inject(AssemblyLibrarySearchAdapter);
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

        searchAdapter.cachedLengthCountSearchResults = [lenghtCountAssemblyDetails];
        const subject = TestBed.inject(AssemblyLibraryContentProvider);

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

    it('should throw error and show the red toaster error message when an error ocurs', () => {
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const toastService = TestBed.inject(ToastService);
      const translateService = TestBed.inject(TranslocoService);
      const mockError = {
        status: 0,
        message: 'A error happened',
      };
      const mockAssemblyId = 'Error Id';
      spyOn(assemblyLibrarySearchService, 'getAssemblyDetails').and.returnValue(throwError(mockError));
      spyOn(toastService, 'error');
      const translateSpy = spyOn(translateService, 'translate');

      const subject = TestBed.inject(AssemblyLibraryContentProvider);
      const emits = [];
      subject.getContentDetails(mockAssemblyId).subscribe(
        (_) => { },
        (error) => {
          emits.push(error);
        });
        expect(emits[0]).toEqual(mockError);
        expect(toastService.error).toHaveBeenCalled();
        expect(translateSpy).toHaveBeenCalledWith('takeoff.assemblyLibraryUnavailable');
    })
  });
});
