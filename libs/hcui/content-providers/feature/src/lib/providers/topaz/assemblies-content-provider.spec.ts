import { TestBed } from '@angular/core/testing';
import { AssemblyCategory, AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyDetail, LaborValues, LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { AssemblySearchService } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { AssembliesContentProvider } from './assemblies-content-provider';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AssemblyLibrarySearchService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';

describe('AssembliesContentProvider', () => {
  let laborUnits$: BehaviorSubject<LaborUnits>;

  beforeEach(() => {
    const assemblySearchServiceStub = MockService(AssemblySearchService);

    laborUnits$ = new BehaviorSubject(LaborUnits.TrimbleLabor);
    const estimatesApiStub = MockService(EstimatesApi, {
      laborUnits$: laborUnits$,
    });

    const assemblyLibrarySearchService = MockService(AssemblyLibrarySearchService);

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
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
        { provide: AssemblyLibrarySearchService, useFactory: () => assemblyLibrarySearchService },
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

        searchService.getAssemblyDetails = jest.fn(() => of(lenghtCountAssemblyDetails));

        subject.getContentDetails('42336').subscribe((assemblyDetail) => {
          expect(assemblyDetail).toEqual(
            expect.objectContaining({
              assemblyType: testCase.assemblyType,
              assemblyCategory: AssemblyCategory.Assembly,
              itemId: lenghtCountAssemblyDetails.assemblyId,
              catalog: Catalog.Assemblies,
              itemDescription: lenghtCountAssemblyDetails.name,
              measureType: testCase.expectedAssemblyMeasureType,
              children: [
                expect.objectContaining({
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
      searchService.getAssemblyDetails = jest.fn(() => of(assemblyDetails));

      subject.getContentDetails('42336').subscribe((assemblyDetail) => {
        expect(assemblyDetail).toEqual(
          expect.objectContaining({
            itemId: assemblyDetails.assemblyId,
            catalog: Catalog.Assemblies,
            itemDescription: assemblyDetails.name,
            measureType: ItemMeasureType.Count,
            assemblyCategory: AssemblyCategory.Assembly,
          })
        );
        done();
      });
    });

    it('should map the details of the selected assembly', (done) => {
      const subject = TestBed.inject(AssembliesContentProvider);
      const searchService = TestBed.inject(AssemblySearchService);
      searchService.getAssemblyDetails = jest.fn(() =>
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
          expect.objectContaining({
            itemId: '42336',
            catalog: Catalog.Assemblies,
            itemDescription: '100A 480V SERVICE',
            measureType: ItemMeasureType.Count,
            assemblyCategory: AssemblyCategory.Assembly,
          })
        );
        done();
      });
    });

    describe('Assembly components size mapping', () => {
      [undefined, 'NULL', 'Not Specified'].forEach((componentName) => {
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

          jest
            .spyOn(assemblySearchService, 'getAssemblyDetails')
            .mockReturnValue(new BehaviorSubject(assemblyDetails).asObservable());

          subject.getContentDetails('42336').subscribe((assemblyDetail) => {
            expect(assemblyDetail.children).toEqual(
              expect.arrayContaining([
                expect.objectContaining({
                  size: 'No Size',
                }),
              ])
            );
            expect(assemblySearchService.getAssemblyDetails).toHaveBeenCalledWith('42336');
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

          jest
            .spyOn(assemblySearchService, 'getAssemblyDetails')
            .mockReturnValue(new BehaviorSubject(assemblyDetails).asObservable());

          subject.getContentDetails('42336').subscribe((assemblyDetail) => {
            expect(assemblyDetail.children).toEqual(
              expect.arrayContaining([
                expect.objectContaining({
                  size: '16mm',
                }),
              ])
            );
            expect(assemblySearchService.getAssemblyDetails).toHaveBeenCalledWith('42336');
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
          jest.spyOn(assemblySearchService, 'getAssemblyDetails').mockReturnValue(of(assemblyDetail));

          subject.getContentDetails('42336').subscribe((assemblyDetail) => {
            expect(assemblyDetail.children).toEqual(
              expect.arrayContaining([expect.objectContaining(testCase.expected)])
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
          jest.spyOn(assemblySearchService, 'getAssemblyDetails').mockReturnValue(of(assemblyDetail));

          subject.getContentDetails('42336').subscribe((assemblyDetail) => {
            expect(assemblyDetail.children).toEqual(
              expect.arrayContaining([expect.objectContaining(testCase.expected)])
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
        jest.spyOn(assemblySearchService, 'getAssemblyDetails').mockReturnValue(of(lenghtCountAssemblyDetails));

        subject.getContentDetails('42336').subscribe((assemblyDetail) => {
          expect(assemblyDetail).toEqual(
            expect.objectContaining({
              assemblyType: testCase.expectedAssemblyType,
              measureType: testCase.expectedMeasureType,
              assemblyCategory: AssemblyCategory.Assembly,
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
        jest.spyOn(assemblySearchService, 'getAssemblyDetails').mockReturnValue(of(assemblyDetails));
        laborUnits$.next(testCase.laborUnits);

        subject.getContentDetails('42336').subscribe((assemblyDetail) => {
          expect(assemblyDetail.children).toEqual(
            expect.arrayContaining([
              expect.objectContaining({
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
      jest.spyOn(assemblySearchService, 'getAssemblyDetails').mockReturnValue(of(assemblyDetails));
      laborUnits$.next(LaborUnits.TrimbleLabor);

      subject.getContentDetails('42336').subscribe((assemblyDetail) => {
        expect(assemblyDetail.children).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              laborHours: 4,
            }),
          ])
        );
        done();
      });
    });
  });

  describe('Assembly component catalog mapping', () => {
    it('should set catalog to TopazComponent on each child component', (done) => {
      const subject = TestBed.inject(AssembliesContentProvider);
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      const assemblyDetails: LengthCountAssemblyDetail = {
        assemblyType: AssemblyType.Count,
        assemblyId: '42336',
        name: 'Test Assembly',
        components: [
          <any>{
            productName: 'Component A',
            componentId: '101',
            calculationType: 'count',
            frequency: '1',
          },
          <any>{
            productName: 'Component B',
            componentId: '102',
            calculationType: 'count',
            frequency: '2',
          },
        ],
      };
      jest.spyOn(assemblySearchService, 'getAssemblyDetails').mockReturnValue(of(assemblyDetails));

      subject.getContentDetails('42336').subscribe((assemblyDetail) => {
        assemblyDetail.children.forEach((child) => {
          expect(child.catalog).toBe(Catalog.TopazComponent);
        });
        expect(assemblySearchService.getAssemblyDetails).toHaveBeenCalledWith('42336');
        done();
      });
    });
  });

  describe('UPC and TSI mapping', () => {
    it('should map upc and tsi from components to itemProps when present', (done) => {
      const subject = TestBed.inject(AssembliesContentProvider);
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      const assemblyDetails: LengthCountAssemblyDetail = {
        assemblyType: AssemblyType.Count,
        assemblyId: '12345',
        name: 'Test Assembly',
        components: [
          <any>{
            productName: 'Component with UPC and TSI',
            componentId: '100',
            calculationType: 'count',
            frequency: 1,
            upc: '123456789012',
            tsi: 'TSI-12345',
          },
        ],
      };
      jest.spyOn(assemblySearchService, 'getAssemblyDetails').mockReturnValue(of(assemblyDetails));

      subject.getContentDetails('12345').subscribe((assemblyDetail) => {
        expect(assemblyDetail.children).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              itemId: '100',
              itemDescription: 'Component with UPC and TSI',
              itemProps: expect.objectContaining({
                upc: '123456789012',
                tsi: 'TSI-12345',
              }),
            }),
          ])
        );
        done();
      });
    });
  });

  describe('getAssemblySeededDetails', () => {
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

        jest.spyOn(searchService, 'getAssemblySeededDetails').mockReturnValue(of(lenghtCountAssemblyDetails));

        subject.getAssemblySeededDetails('42336').subscribe((assemblyDetail) => {
          expect(assemblyDetail).toEqual(
            expect.objectContaining({
              assemblyType: testCase.assemblyType,
              assemblyCategory: AssemblyCategory.Assembly,
              itemId: lenghtCountAssemblyDetails.assemblyId,
              catalog: Catalog.Assemblies,
              itemDescription: lenghtCountAssemblyDetails.name,
              measureType: testCase.expectedAssemblyMeasureType,
              children: [
                expect.objectContaining({
                  itemDescription: 'Test1',
                  itemId: '99',
                  measureType: testCase.expectedChildrenMeasureType,
                  assemblyItemFrequency: '1',
                }),
              ],
            })
          );
          expect(searchService.getAssemblySeededDetails).toHaveBeenCalledWith('42336');
          done();
        });
      });
    });
  });
});
