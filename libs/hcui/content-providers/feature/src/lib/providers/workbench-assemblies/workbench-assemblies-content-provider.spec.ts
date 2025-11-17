import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';

import {
  AssemblyCategory,
  AssemblyType,
  CalculationBaseType,
  ContentItem,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { AssemblyLibrarySearchService } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import {
  AssemblyDetail,
  AssemblyItemSourceType,
  LaborValues,
  LengthCountAssemblyDetail,
} from '@hcworkspace/shared/content/provider/model';
import { LaborHelperService } from '@hcworkspace/shared/estimating/content-provider/item-library/util';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { WorkbenchAssembliesContentProvider } from './workbench-assemblies-content-provider';
import { discoveryItemMapper } from '@hcworkspace/shared/estimating/content/topaz/util';

describe('WorkbenchAssembliesContentProvider', () => {
  let featureAssemblyItemsEnhancemfent$: BehaviorSubject<boolean>;
  let estimatesApi: EstimatesApi;
  let laborHelperService: LaborHelperService;

  beforeEach(() => {
    estimatesApi = MockService(EstimatesApi, {
      laborUnits$: of(LaborUnits.TrimbleLabor),
    });
    laborHelperService = MockService(LaborHelperService);
    estimatesApi.selectedEstimate$ = of({
      id: '1111',
      laborUnits: LaborUnits.TrimbleLabor,
    } as Estimate);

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
      getAssemblySeededDetails(assemblyId) {
        return of({
          assemblyId: '12345',
          name: '100A 240V SERVICE',
          components: [],
          assemblyType: AssemblyType.Length,
        });
      },
    });
    featureAssemblyItemsEnhancemfent$ = new BehaviorSubject(false);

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
        WorkbenchAssembliesContentProvider,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: AssemblyLibrarySearchService, useFactory: () => assemblyLibrarySearchService },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: LaborHelperService, useValue: laborHelperService },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(WorkbenchAssembliesContentProvider);

    expect(subject).toBeDefined();
  });

  it('should declare the provider key', () => {
    const subject = TestBed.inject(WorkbenchAssembliesContentProvider);

    expect(subject.providerKey).toEqual(WORKBENCH_ASSEMBLIES_PROVIDER_KEY);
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
      const subject = TestBed.inject(WorkbenchAssembliesContentProvider);

      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchService.getAssemblyDetails).toHaveBeenCalled();
    });

    [
      { assemblyCategory: AssemblyCategory.Assembly, expectedAssemblyCategory: AssemblyCategory.Assembly },
      { assemblyCategory: AssemblyCategory.Designation, expectedAssemblyCategory: AssemblyCategory.Designation },
      { assemblyCategory: null, expectedAssemblyCategory: AssemblyCategory.Assembly },
    ].forEach((testCase) => {
      it(`should have content item assembly category ${testCase.expectedAssemblyCategory}`, () => {
        const searchService = TestBed.inject(AssemblyLibrarySearchService);
        const assemblyDetails = {
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          assemblyCategory: testCase.assemblyCategory,
          components: [
            {
              itemDescription: 'Test1',
              itemId: '99',
            } as any,
          ],
          assemblyType: AssemblyType.Count,
        } as LengthCountAssemblyDetail;
        searchService.getAssemblyDetails = jasmine.createSpy('getAssemblyDetails').and.returnValue(of(assemblyDetails));
        const subject = TestBed.inject(WorkbenchAssembliesContentProvider);

        const emits = [];
        subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

        expect(emits[0].assemblyCategory).toEqual(testCase.expectedAssemblyCategory);
      });
    });

    it('should call getAssemblyDetails using new workbench endpoint when featureDevTrimbleCreatorReplacement is true', () => {
      const searchServiceNew = TestBed.inject(AssemblyLibrarySearchService);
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
      searchServiceNew.getAssemblyDetails = jasmine
        .createSpy('getAssemblyDetails')
        .and.returnValue(of(assemblyDetails));
      const subject = TestBed.inject(WorkbenchAssembliesContentProvider);

      const emits = [];
      subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

      expect(searchServiceNew.getAssemblyDetails).toHaveBeenCalled();
    });

    [
      {
        entries: [{ calculationType: 'Count', measureType: 'count' }],
        expectedAssemblyType: AssemblyType.Count,
        expectedMeasureType: ItemMeasureType.Count,
        testNumber: 1,
      },
      {
        entries: [{ calculationType: 'Length', measureType: 'length' }],
        expectedAssemblyType: AssemblyType.Length,
        expectedMeasureType: ItemMeasureType.Length,
        testNumber: 2,
      },
      {
        entries: [{ calculationType: 'Absolute', measureType: 'count' }],
        expectedAssemblyType: AssemblyType.Length,
        expectedMeasureType: ItemMeasureType.Length,
        testNumber: 3,
      },
      {
        entries: [
          { calculationType: 'Count', measureType: 'count' },
          { calculationType: 'Count', measureType: 'count' },
        ],
        expectedAssemblyType: AssemblyType.Count,
        expectedMeasureType: ItemMeasureType.Count,
        testNumber: 4,
      },
      {
        entries: [
          { calculationType: 'Count', measureType: 'count' },
          { calculationType: 'Length', measureType: 'length' },
        ],
        expectedAssemblyType: AssemblyType.LengthAndCount,
        expectedMeasureType: ItemMeasureType.Length,
        testNumber: 5,
      },
      {
        entries: [
          { calculationType: 'Count', measureType: 'count' },
          { calculationType: 'Absolute', measureType: 'count' },
        ],
        expectedAssemblyType: AssemblyType.Count,
        expectedMeasureType: ItemMeasureType.Count,
        testNumber: 6,
      },
      {
        entries: [
          { calculationType: 'Length', measureType: 'count' },
          { calculationType: 'Absolute', measureType: 'count' },
        ],
        expectedAssemblyType: AssemblyType.Length,
        expectedMeasureType: ItemMeasureType.Length,
        testNumber: 7,
      },
      {
        entries: [
          { calculationType: 'Length', measureType: 'length' },
          { calculationType: 'Count', measureType: 'count' },
          { calculationType: 'Absolute', measureType: 'length' },
        ],
        expectedAssemblyType: AssemblyType.LengthAndCount,
        expectedMeasureType: ItemMeasureType.Length,
        testNumber: 8,
      },
      {
        entries: [
          { calculationType: 'Length', measureType: 'count' },
          { calculationType: 'Count', measureType: 'count' },
          { calculationType: 'Absolute', measureType: 'count' },
          { calculationType: 'Length', measureType: 'count' },
        ],
        expectedAssemblyType: AssemblyType.LengthAndCount,
        expectedMeasureType: ItemMeasureType.Length,
        testNumber: 9,
      },
    ].forEach((testCase) => {
      it(`should determine assemblyType based on items children. Test case number: ${testCase.testNumber}`, (done) => {
        const searchServiceNew = TestBed.inject(AssemblyLibrarySearchService);

        const assemblyItems = testCase.entries.map((entry, index) => {
          return {
            itemDescription: `Test${index}`,
            itemId: `${index}`,
            calculationType: entry.calculationType,
            measureType: entry.measureType,
          };
        });

        let assemblyDetails = {
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          items: assemblyItems,
        };
        searchServiceNew.getAssemblyDetails = jasmine
          .createSpy('getAssemblyDetails')
          .and.returnValue(of(assemblyDetails));
        const subject = TestBed.inject(WorkbenchAssembliesContentProvider);

        subject.getContentDetails('42336').subscribe((assemblyDetail) => {
          expect(assemblyDetail.assemblyType).toEqual(testCase.expectedAssemblyType);
          expect(assemblyDetail.measureType).toEqual(testCase.expectedMeasureType);
          done();
        });

        expect(searchServiceNew.getAssemblyDetails).toHaveBeenCalled();
      });
    });

    [
      { assemblyType: AssemblyType.Count, measureType: ItemMeasureType.Count },
      { assemblyType: AssemblyType.Length, measureType: ItemMeasureType.Length },
      { assemblyType: AssemblyType.LengthAndCount, measureType: ItemMeasureType.Length },
    ].forEach((testCase) => {
      it('should determine measureType based on assembly detail assemblyType not based on items', () => {
        const searchServiceNew = TestBed.inject(AssemblyLibrarySearchService);
        const assemblyDetails: LengthCountAssemblyDetail = {
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          components: [],
          assemblyType: testCase.assemblyType,
        };
        searchServiceNew.getAssemblyDetails = jasmine
          .createSpy('getAssemblyDetails')
          .and.returnValue(of(assemblyDetails));
        const subject = TestBed.inject(WorkbenchAssembliesContentProvider);

        const emits = [];
        subject.getContentDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

        expect(emits[0].measureType).toEqual(testCase.measureType);
      });
    });

    it('should lookup the details of the selected assembly from the assembly service when no cached result exists', (done) => {
      const searchService = TestBed.inject(AssemblyLibrarySearchService);
      const assemblyDetails: AssemblyDetail = {
        assemblyId: '42336',
        name: '100A 480V SERVICE',
        components: [
          <any>{
            itemDescription: 'Test1',
            itemId: '99',
            calculationType: CalculationBaseType.Count,
          },
        ],
      };
      searchService.getAssemblyDetails = jasmine.createSpy('getAssemblyDetails').and.returnValue(of(assemblyDetails));
      const subject = TestBed.inject(WorkbenchAssembliesContentProvider);

      subject.getContentDetails('42336').subscribe((assemblyDetail) => {
        expect(assemblyDetail).toEqual(
          jasmine.objectContaining({
            itemId: assemblyDetails.assemblyId,
            catalog: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
            itemDescription: assemblyDetails.name,
            measureType: ItemMeasureType.Count,
          })
        );
        done();
      });

      expect(searchService.getAssemblyDetails).toHaveBeenCalledWith('42336');
    });

    it('should map the details of the selected assembly', (done) => {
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
      const subject = TestBed.inject(WorkbenchAssembliesContentProvider);
      subject.getContentDetails('42336').subscribe((assemblyDetail) => {
        expect(assemblyDetail).toEqual(
          jasmine.objectContaining({
            itemId: '42336',
            catalog: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
            itemDescription: '100A 480V SERVICE',
            measureType: ItemMeasureType.Length,
            assemblyType: AssemblyType.Length,
          })
        );
        done();
      });
    });

    ['ItemLibrary', 'TopazComponent', 'DummyCatalog'].forEach((catalog) =>
      it('should map the details of the selected length and count assembly components', (done) => {
        const subject = TestBed.inject(WorkbenchAssembliesContentProvider);
        const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
        featureAssemblyItemsEnhancemfent$.next(true);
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
              calculationType: 'Count',
              manufacturerName: 'component-manufacturer',
              installationType: 'component-installationType',
              material: 'component-material',
              color: 'component-color',
              finish: 'component-finish',
              componentName: 'component-size',
              catalogNumber: 'component-catalog-number',
              catalog: catalog,
              quantity: 12,
              measureType: 'count',
              traser: {
                column3Price: 10,
              },
              accubid: {
                labor: 20,
              },
              pricing: undefined,
              labor: undefined,
              unitPrice: 0,
              laborHours: 0,
            },
          ],
        };

        spyOn(assemblyLibrarySearchService, 'getAssemblyDetails')
          .withArgs('42336')
          .and.returnValue(of(assemblyDetails));
        subject.getContentDetails('42336').subscribe((assemblyDetail) => {
          expect(assemblyDetail.children).toEqual(
            jasmine.arrayContaining([
              jasmine.objectContaining({
                catalog: catalog,
                catalogNumber: 'component-catalog-number',
                itemId: 'component-id',
                itemType: 'component-type',
                manufacturerName: 'component-manufacturer',
                installationType: 'component-installationType',
                material: 'component-material',
                color: 'component-color',
                finish: 'component-finish',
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

          done();
        });
      })
    );

    describe('Assembly components size mapping', () => {
      it('should have no size for an assembly component if component name is undefined', (done) => {
        const subject = TestBed.inject(WorkbenchAssembliesContentProvider);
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

      it('should have no size for an assembly component if component name is "NULL"', (done) => {
        const subject = TestBed.inject(WorkbenchAssembliesContentProvider);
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

      it('should have no size for an assembly component if component name is "Not Specified"', (done) => {
        const subject = TestBed.inject(WorkbenchAssembliesContentProvider);
        const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
        const assemblyDetails: any = {
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          components: <any>[
            {
              componentName: 'Not Specified',
            },
          ],
        };

        spyOn(assemblyLibrarySearchService, 'getAssemblyDetails')
          .withArgs('42336')
          .and.returnValue(of(assemblyDetails));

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
          const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
          const assemblyDetail: LengthCountAssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [testCase.component],
            assemblyType: testCase.assemblyType,
          };
          spyOn(assemblyLibrarySearchService, 'getAssemblyDetails').and.returnValue(of(assemblyDetail));

          const subject = TestBed.inject(WorkbenchAssembliesContentProvider);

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
        it(`should map price and labor quantity with unit price and labor hours`, (done) => {
          const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
          const assemblyDetail: LengthCountAssemblyDetail = {
            assemblyId: '42336',
            name: '100A 480V SERVICE',
            components: [<any>{ ...testCase.component }],
            assemblyType: testCase.assemblyType,
          };
          spyOn(assemblyLibrarySearchService, 'getAssemblyDetails').and.returnValue(of(assemblyDetail));

          const subject = TestBed.inject(WorkbenchAssembliesContentProvider);
          subject.getContentDetails('42336').subscribe((assemblyDetail) => {
            expect(assemblyDetail.children).toEqual(
              jasmine.arrayContaining([jasmine.objectContaining(testCase.expected)])
            );
            done();
          });
        });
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
      spyOn(assemblyLibrarySearchService, 'getAssemblyDetails').and.returnValue(throwError(mockError));
      spyOn(toastService, 'error');
      const translateSpy = spyOn(translateService, 'translate');

      const subject = TestBed.inject(WorkbenchAssembliesContentProvider);
      const emits = [];
      subject.getContentDetails(mockAssemblyId).subscribe(
        (_) => {},
        (error) => {
          emits.push(error);
        }
      );
      expect(emits[0]).toEqual(mockError);
      expect(toastService.error).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith('takeoff.assemblyLibraryUnavailable');
    });

    describe('Labor Hours', () => {
      let subject: WorkbenchAssembliesContentProvider;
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
      beforeEach(() => {
        subject = TestBed.inject(WorkbenchAssembliesContentProvider);
      });

      [
        { laborUnits: LaborUnits.TrimbleLabor, expectedLaborHours: 1 },
        { laborUnits: LaborUnits.MCAALabor, expectedLaborHours: 2 },
        { laborUnits: LaborUnits.NECANormal, expectedLaborHours: 3 },
        { laborUnits: LaborUnits.NECADifficult, expectedLaborHours: 4 },
        { laborUnits: LaborUnits.NECAVeryDifficult, expectedLaborHours: 5 },
      ].forEach((testCase) => {
        it('should assign right labor hours for selected labor units ' + testCase.laborUnits, () => {
          const estimatesApi = TestBed.inject(EstimatesApi);
          estimatesApi.laborUnits$ = of(testCase.laborUnits);

          spyOn(discoveryItemMapper, 'laborHoursFromLaborValue')
            .withArgs(jasmine.anything(), jasmine.anything(), subject.laborUnits)
            .and.returnValue(testCase.expectedLaborHours);

          const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
          spyOn(assemblyLibrarySearchService, 'getAssemblyDetails')
            .withArgs('42336')
            .and.returnValue(of(assemblyDetails));

          let item: ContentItem;
          subject.getContentDetails('42336').subscribe((content) => (item = content));

          expect(item.children).toEqual(
            jasmine.arrayContaining([
              jasmine.objectContaining({
                laborHours: testCase.expectedLaborHours,
              }),
            ])
          );
        });
      });

      it('should assign right labor hours for custom item ', (done) => {
        subject = TestBed.inject(WorkbenchAssembliesContentProvider);

        const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);

        const assemblyDetails2 = <any>{
          components: [
            {
              source: AssemblyItemSourceType.ContentListManager,
              labor: {
                laborValues: {
                  [LaborUnits.Labor2]: 1,
                } as LaborValues,
              },
              laborHours: 0,
            },
          ],
        };
        spyOn(laborHelperService, 'getCustomItemLaborValueFromLaborValues').and.returnValue(1);
        spyOn(assemblyLibrarySearchService, 'getAssemblyDetails')
          .withArgs('42336')
          .and.returnValue(of(assemblyDetails2));
        estimatesApi.laborUnits$ = of(LaborUnits.Labor2);

        subject.getContentDetails('42336').subscribe((assemblyDetail) => {
          expect(assemblyDetail.children).toEqual(
            jasmine.arrayContaining([
              jasmine.objectContaining({
                laborHours: 1,
              }),
            ])
          );
          done();
        });
      });
    });
  });

   describe('getAssemblySeededDetails', () => {
    it('should call getAssemblySeededDetails', () => {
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
      searchService.getAssemblySeededDetails = jasmine.createSpy('getAssemblySeededDetails').and.returnValue(of(assemblyDetails));
      const subject = TestBed.inject(WorkbenchAssembliesContentProvider);

      const emits = [];
      subject.getAssemblySeededDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));
      expect(searchService.getAssemblySeededDetails).toHaveBeenCalled();
    });

    [
      { assemblyCategory: AssemblyCategory.Assembly, expectedAssemblyCategory: AssemblyCategory.Assembly },
      { assemblyCategory: AssemblyCategory.Designation, expectedAssemblyCategory: AssemblyCategory.Designation },
      { assemblyCategory: null, expectedAssemblyCategory: AssemblyCategory.Assembly },
    ].forEach((testCase) => {
      it(`should have content item assembly category ${testCase.expectedAssemblyCategory}`, () => {
        const searchService = TestBed.inject(AssemblyLibrarySearchService);
        const assemblyDetails = {
          assemblyId: '42336',
          name: '100A 480V SERVICE',
          assemblyCategory: testCase.assemblyCategory,
          components: [
            {
              itemDescription: 'Test1',
              itemId: '99',
            } as any,
          ],
          assemblyType: AssemblyType.Count,
        } as LengthCountAssemblyDetail;
        searchService.getAssemblySeededDetails = jasmine.createSpy('getAssemblySeededDetails').and.returnValue(of(assemblyDetails));
        const subject = TestBed.inject(WorkbenchAssembliesContentProvider);

        const emits = [];
        subject.getAssemblySeededDetails('42336').subscribe((assemblyDetail) => emits.push(assemblyDetail));

        expect(emits[0].assemblyCategory).toEqual(testCase.expectedAssemblyCategory);
      });
    });
  });
});
