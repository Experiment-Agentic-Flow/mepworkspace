import { TestBed } from '@angular/core/testing';
import { AssemblyType, Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyDetail, LaborValues, LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { AssemblySearchService } from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import { DiscoveryItem } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { TrimbleContentExplorerHelperService } from '@hcworkspace/shared/estimating/item-library/util';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoTestingModule } from '@ngneat/transloco';
import {
  ExtendedDiscoveryItem,
  TrimbleContentListItem,
} from 'libs/shared/estimating/item-library/data-access/src/lib/models/trimble-content-list-item.model';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AssembliesContentProvider } from './assemblies-content-provider';

describe('AssembliesContentProvider', () => {
  let laborUnits$: BehaviorSubject<LaborUnits>;
  let trimbleContentExplorerApi: TrimbleContentExplorerApi;
  let featureFlagsApi: FeatureFlagsApi;
  let trimbleContentExplorerHelperService: TrimbleContentExplorerHelperService;

  beforeEach(() => {
    const assemblySearchServiceStub = MockService(AssemblySearchService);

    laborUnits$ = new BehaviorSubject(LaborUnits.TrimbleLabor);
    const stateServiceStub = MockService(StateService, {
      laborUnits$: laborUnits$.asObservable(),
    });

    trimbleContentExplorerApi = MockService(TrimbleContentExplorerApi, {
      getExtendedData() {
        return EMPTY;
      },
    });
    trimbleContentExplorerApi.extendedData$ = new BehaviorSubject<TrimbleContentListItem[]>([]);

    featureFlagsApi = MockService(FeatureFlagsApi, {
      featureTopazUserPricing$: of(false),
    });

    trimbleContentExplorerHelperService = MockService(TrimbleContentExplorerHelperService, {
      calculateCustomProperties(topazData, foundExtendedAttributesItem) {
        return { netPrice: 1000, discountMultiplier: 1, isCompanyDefined: false } as ExtendedDiscoveryItem;
      },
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
        AssembliesContentProvider,
        { provide: AssemblySearchService, useFactory: () => assemblySearchServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TrimbleContentExplorerApi, useFactory: () => trimbleContentExplorerApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: TrimbleContentExplorerHelperService, useValue: trimbleContentExplorerHelperService },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssembliesContentProvider);
    expect(subject).toBeDefined();
  });

  describe('getContentDetails', () => {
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
      it('should lookup the details of the selected assembly(' + testCase.assemblyType + ')', (done) => {
        const subject = TestBed.inject(AssembliesContentProvider);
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

        searchService.getAssemblyDetails = jasmine
          .createSpy('getAssemblyDetails')
          .and.returnValue(of(lenghtCountAssemblyDetails));

        subject.getContentDetails('42336').subscribe((assemblyDetail) => {
          expect(assemblyDetail).toEqual(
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
          done();
        });
      });
    });

    it('should lookup the details of the selected assembly from the assembly service', (done) => {
      const subject = TestBed.inject(AssembliesContentProvider);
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
      searchService.getAssemblyDetails = jasmine.createSpy('getAssemblyDetails').and.returnValue(of(assemblyDetails));

      subject.getContentDetails('42336').subscribe((assemblyDetail) => {
        expect(assemblyDetail).toEqual(
          jasmine.objectContaining({
            itemId: assemblyDetails.assemblyId,
            catalog: Catalog.Assemblies,
            itemDescription: assemblyDetails.name,
            measureType: ItemMeasureType.Count,
          })
        );
        done();
      });
    });

    it('should map the details of the selected assembly', (done) => {
      const subject = TestBed.inject(AssembliesContentProvider);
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

      subject.getContentDetails('42336').subscribe((assemblyDetail) => {
        expect(assemblyDetail).toEqual(
          jasmine.objectContaining({
            itemId: '42336',
            catalog: Catalog.Assemblies,
            itemDescription: '100A 480V SERVICE',
            measureType: ItemMeasureType.Count,
          })
        );
        done();
      });
    });

    describe('Assembly components custom proprieties', () => {
      it('should call getExtendedData from trimbleContentExplorerApi if the user has featureTopazUserPricing', (done) => {
        const subject = TestBed.inject(AssembliesContentProvider);
        const searchService = TestBed.inject(AssemblySearchService);
        searchService.getAssemblyDetails = jasmine.createSpy('getAssemblyDetails').and.returnValue(
          of({
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [
              {
                productName: 'Test1',
                componentId: '99',
              },
            ],
          })
        );
        spyOn(trimbleContentExplorerApi, 'getExtendedData');
        featureFlagsApi.featureTopazUserPricing$ = of(true);

        subject.getContentDetails('42336').subscribe((assemblyDetail) => {
          expect(trimbleContentExplorerApi.getExtendedData).toHaveBeenCalledWith(['99']);
          done();
        });
      });

      it('should not call getExtendedData from trimbleContentExplorerApi if the user does not have featureTopazUserPricing', (done) => {
        const subject = TestBed.inject(AssembliesContentProvider);
        const searchService = TestBed.inject(AssemblySearchService);
        searchService.getAssemblyDetails = jasmine.createSpy('getAssemblyDetails').and.returnValue(
          of({
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [
              {
                productName: 'Test1',
                componentId: '99',
              },
            ],
          })
        );
        spyOn(trimbleContentExplorerApi, 'getExtendedData');
        featureFlagsApi.featureTopazUserPricing$ = of(false);

        subject.getContentDetails('42336').subscribe((assemblyDetail) => {
          expect(trimbleContentExplorerApi.getExtendedData).not.toHaveBeenCalled();
          done();
        });
      });

      it('should call calculateCustomProperties with the right values', (done) => {
        const subject = TestBed.inject(AssembliesContentProvider);
        const searchService = TestBed.inject(AssemblySearchService);
        searchService.getAssemblyDetails = jasmine.createSpy('getAssemblyDetails').and.returnValue(
          of({
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [
              {
                productName: 'Test1',
                componentId: '99',
              },
            ],
          })
        );
        const contentItem: ContentItem = {
          itemId: '99',
          itemDescription: 'Test1',
          itemType: undefined,
          manufacturerName: undefined,
          size: 'No Size',
          catalogNumber: undefined,
          quantity: undefined,
          materialName: undefined,
          measureType: ItemMeasureType.Count,
          priceQuantity: undefined,
          laborQuantity: undefined,
          unitPrice: 0,
          laborHours: 0,
          laborValues: undefined,
          catalog: 'Assemblies',
          assemblyItemFrequency: undefined,
          assemblyItemCalculationBase: undefined,
        };
        const trimbleContentListItem: TrimbleContentListItem = {
          id: '99',
          sourceIdentifier: '99',
        } as TrimbleContentListItem;
        (trimbleContentExplorerApi.extendedData$ as Subject<TrimbleContentListItem[]>).next([trimbleContentListItem]);

        spyOn(trimbleContentExplorerHelperService, 'calculateCustomProperties');
        featureFlagsApi.featureTopazUserPricing$ = of(true);

        subject.getContentDetails('42336').subscribe(() => {
          expect(trimbleContentExplorerHelperService.calculateCustomProperties).toHaveBeenCalledWith(
            contentItem as unknown as DiscoveryItem,
            trimbleContentListItem
          );
          done();
        });
      });

      it('should call configureContentItem with the right values', (done) => {
        const subject = TestBed.inject(AssembliesContentProvider);
        const searchService = TestBed.inject(AssemblySearchService);
        searchService.getAssemblyDetails = jasmine.createSpy('getAssemblyDetails').and.returnValue(
          of({
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [
              {
                productName: 'Test1',
                componentId: '99',
              },
            ],
          })
        );
        const contentItem: ContentItem = {
          itemId: '99',
          itemDescription: 'Test1',
          itemType: undefined,
          manufacturerName: undefined,
          size: 'No Size',
          catalogNumber: undefined,
          quantity: undefined,
          materialName: undefined,
          measureType: ItemMeasureType.Count,
          priceQuantity: undefined,
          laborQuantity: undefined,
          unitPrice: 0,
          laborHours: 0,
          laborValues: undefined,
          catalog: 'Assemblies',
          assemblyItemFrequency: undefined,
          assemblyItemCalculationBase: undefined,
        };

        const extendedDiscoveryItem: ExtendedDiscoveryItem = {
          netPrice: 1000,
          discountMultiplier: 1,
          customLabor: 60,
          isCompanyDefined: false,
          customLaborManuallyChanged: true,
        } as ExtendedDiscoveryItem;

        spyOn(trimbleContentExplorerHelperService, 'calculateCustomProperties').and.returnValue(extendedDiscoveryItem);
        spyOn(trimbleContentExplorerHelperService, 'configureContentItem');
        featureFlagsApi.featureTopazUserPricing$ = of(true);

        subject.getContentDetails('42336').subscribe(() => {
          expect(trimbleContentExplorerHelperService.configureContentItem).toHaveBeenCalledWith(
            contentItem,
            extendedDiscoveryItem,
            LaborUnits.TrimbleLabor
          );
          done();
        });
      });
    });

    describe('Assembly components size mapping', () => {
      [undefined, 'NULL'].forEach((componentName) => {
        it('should have no size for an assembly component if component name is ' + componentName, (done) => {
          const subject = TestBed.inject(AssembliesContentProvider);
          const assemblySearchService = TestBed.inject(AssemblySearchService);
          const assemblyDetails: LengthCountAssemblyDetail = <any>{
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [
              {
                componentName: componentName,
              },
            ],
          };

          spyOn(assemblySearchService, 'getAssemblyDetails')
            .withArgs('42336')
            .and.returnValue(new BehaviorSubject(assemblyDetails).asObservable());

          subject.getContentDetails('42336').subscribe((assemblyDetail) => {
            expect(assemblyDetail.children).toEqual(
              jasmine.arrayContaining([
                jasmine.objectContaining({
                  size: 'No Size',
                }),
              ])
            );
            done();
          });
        });

        it('should set the size for an assembly component from component name', (done) => {
          const subject = TestBed.inject(AssembliesContentProvider);
          const assemblySearchService = TestBed.inject(AssemblySearchService);
          const assemblyDetails: LengthCountAssemblyDetail = <any>{
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [
              {
                componentName: '16mm',
              },
            ],
          };

          spyOn(assemblySearchService, 'getAssemblyDetails')
            .withArgs('42336')
            .and.returnValue(new BehaviorSubject(assemblyDetails).asObservable());

          subject.getContentDetails('42336').subscribe((assemblyDetail) => {
            expect(assemblyDetail.children).toEqual(
              jasmine.arrayContaining([
                jasmine.objectContaining({
                  size: '16mm',
                }),
              ])
            );
            done();
          });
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
        it(`should maintain a single value of the selected assembly child component when the price & labor uom values differ`, (done) => {
          const subject = TestBed.inject(AssembliesContentProvider);
          const assemblySearchService = TestBed.inject(AssemblySearchService);
          const assemblyDetail: LengthCountAssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [testCase.component],
            assemblyType: testCase.assemblyType,
          };
          spyOn(assemblySearchService, 'getAssemblyDetails').and.returnValue(of(assemblyDetail));

          subject.getContentDetails('42336').subscribe((assemblyDetail) => {
            expect(assemblyDetail.children).toEqual(
              jasmine.arrayContaining([jasmine.objectContaining(testCase.expected)])
            );
            done();
          });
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
          component: { traser: { column3Price: 50 }, labor: { value: 3.2, uomQuantity: 100 } },
          expected: { laborQuantity: 100, laborHours: 3.2, unitPrice: 50 },
          assemblyType: AssemblyType.LengthAndCount,
        },
      ].forEach((testCase) => {
        it(`should map price and labor quantity with unit price and labor hours`, (done) => {
          const subject = TestBed.inject(AssembliesContentProvider);
          const assemblySearchService = TestBed.inject(AssemblySearchService);
          const assemblyDetail: LengthCountAssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [<any>{ ...testCase.component }],
            assemblyType: testCase.assemblyType,
          };
          spyOn(assemblySearchService, 'getAssemblyDetails').and.returnValue(of(assemblyDetail));

          subject.getContentDetails('42336').subscribe((assemblyDetail) => {
            expect(assemblyDetail.children).toEqual(
              jasmine.arrayContaining([jasmine.objectContaining(testCase.expected)])
            );
            done();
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
      it('should set the right value for assemblyType and measureType on assembly parent', (done) => {
        const subject = TestBed.inject(AssembliesContentProvider);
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
        spyOn(assemblySearchService, 'getAssemblyDetails').and.returnValue(of(lenghtCountAssemblyDetails));

        subject.getContentDetails('42336').subscribe((assemblyDetail) => {
          expect(assemblyDetail).toEqual(
            jasmine.objectContaining({
              assemblyType: testCase.expectedAssemblyType,
              measureType: testCase.expectedMeasureType,
            })
          );
          done();
        });
      });
    });
  });

  describe('Labor Hours', () => {
    [
      { laborUnits: LaborUnits.TrimbleLabor, expectedLaborHours: 1 },
      { laborUnits: LaborUnits.MCAALabor, expectedLaborHours: 2 },
      { laborUnits: LaborUnits.NECANormal, expectedLaborHours: 3 },
      { laborUnits: LaborUnits.NECADifficult, expectedLaborHours: 4 },
      { laborUnits: LaborUnits.NECAVeryDifficult, expectedLaborHours: 5 },
    ].forEach((testCase) => {
      it('should assign right labor hours for selected labor units', (done) => {
        const subject = TestBed.inject(AssembliesContentProvider);
        const assemblySearchService = TestBed.inject(AssemblySearchService);
        const assemblyDetails = {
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
        spyOn(assemblySearchService, 'getAssemblyDetails').withArgs('42336').and.returnValue(of(assemblyDetails));
        laborUnits$.next(testCase.laborUnits);

        subject.getContentDetails('42336').subscribe((assemblyDetail) => {
          expect(assemblyDetail.children).toEqual(
            jasmine.arrayContaining([
              jasmine.objectContaining({
                laborHours: testCase.expectedLaborHours,
              }),
            ])
          );
          done();
        });
      });
    });
    it('should assign right labor hours for accubid labor', (done) => {
      const subject = TestBed.inject(AssembliesContentProvider);
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      const assemblyDetails = {
        components: [
          {
            accubid: {
              labor: 4,
            },
            laborHours: 0,
          },
        ],
      };
      spyOn(assemblySearchService, 'getAssemblyDetails').withArgs('42336').and.returnValue(of(assemblyDetails));
      laborUnits$.next(LaborUnits.TrimbleLabor);

      subject.getContentDetails('42336').subscribe((assemblyDetail) => {
        expect(assemblyDetail.children).toEqual(
          jasmine.arrayContaining([
            jasmine.objectContaining({
              laborHours: 4,
            }),
          ])
        );
        done();
      });
    });
  });
});
