import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { AssembliesTakeoffApiService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateLineItem, LaborOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockModule } from 'ng-mocks';
import { of } from 'rxjs';
import { TakeoffSelectedReplacementAssemblyGridComponent } from './takeoff-selected-replacement-assembly-grid.component';

describe('TakeoffSelectedReplacementAssemblyGridComponent', () => {
  let component: TakeoffSelectedReplacementAssemblyGridComponent;
  let fixture: ComponentFixture<TakeoffSelectedReplacementAssemblyGridComponent>;
  let assembliesTakeoffApiService: AssembliesTakeoffApiService;
  let assemblyMapperService: AssemblyMapperService;

  function createMockAssemblyItem(overrides?: Partial<AssemblyItem>): AssemblyItem {
    return {
      estimateLineItemId: 'lineitem-1',
      assemblyItemId: 'assemblyitem-1',
      catalog: 'test-catalog',
      catalogNumber: 'CAT-001',
      calculationBase: CalculationBaseType.Count,
      frequency: 1,
      frequencyManuallyChanged: false,
      itemDescription: 'Test Assembly Item',
      itemId: 'item-1',
      itemType: 'component',
      laborHours: 5.0,
      laborQuantity: 3,
      laborValues: {
        [LaborUnits.NECANormal]: 5.0,
        [LaborUnits.NECADifficult]: 6.0,
      },
      manufacturer: 'Test Manufacturer',
      material: 'Test Material',
      measureType: ItemMeasureType.Count,
      priceQuantity: 2,
      quantity: 5,
      quantityManuallyChanged: false,
      size: '1"',
      totalQuantity: 0,
      unitPrice: 10.0,
      discountMultiplier: 1.0,
      netPrice: 10.0,
      priceOrigin: PriceOrigin.CompanyDiscounted,
      laborOrigin: LaborOrigin.CompanyDefined,
      laborType: LaborUnits.TrimbleLabor,
      ...overrides,
    };
  }

  const mockHcuiEstimatesApi = {
    currencySymbol$: of('$'),
  };

  const mockAssembliesTakeoffApi = {
    calculateLengthCountAssemblyPriceLabor: jest.fn().mockReturnValue(
      of({
        totalPrice: 200,
        totalLabor: 100,
        unitPrice: 10,
        unitLabor: 5,
      })
    ),
  };

  const mockAssemblyMapperService = {
    mapEstimateLineItemToAssemblyItem: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TakeoffSelectedReplacementAssemblyGridComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(SharedUserInterfaceMepGridModule),
      ],
      providers: [
        { provide: HcuiEstimatesApi, useValue: mockHcuiEstimatesApi },
        { provide: AssembliesTakeoffApiService, useValue: mockAssembliesTakeoffApi },
        { provide: AssemblyMapperService, useValue: mockAssemblyMapperService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffSelectedReplacementAssemblyGridComponent);
    component = fixture.componentInstance;
    assembliesTakeoffApiService = TestBed.inject(AssembliesTakeoffApiService);
    assemblyMapperService = TestBed.inject(AssemblyMapperService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize with empty data source', () => {
      component.ngOnInit();
      expect(component.dataSource).toBeDefined();
      expect(component.gridOptions.dataSource).toBe(component.dataSource);
    });
  });

  describe('showMepBusy input setter', () => {
    it('should call applyLoadingState with true when showMepBusy is set to true', () => {
      const applyLoadingStateSpy = jest.spyOn(component as any, 'applyLoadingState');
      component.showMepBusy = true;
      expect(applyLoadingStateSpy).toHaveBeenCalledWith(true);
    });

    it('should call applyLoadingState with false when showMepBusy is set to false', () => {
      const applyLoadingStateSpy = jest.spyOn(component as any, 'applyLoadingState');
      component.showMepBusy = false;
      expect(applyLoadingStateSpy).toHaveBeenCalledWith(false);
    });
  });

  describe('ngOnChanges', () => {
    it('should call updateDataSource', () => {
      jest.spyOn(component, 'updateDataSource');
      component.ngOnChanges();
      expect(component.updateDataSource).toHaveBeenCalled();
    });
  });

  describe('updateDataSource', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should reset to empty state when selectedReplacementAssembly has no children', () => {
      component.selectedReplacementAssembly = { id: '1', children: [] } as EstimateLineItem;
      component.originalAssemblyLengthAndCount = { length: 10, count: 5 };

      const createDataSourceSpy = jest.spyOn(component as any, 'createDataSource');
      const emitSpy = jest.spyOn(component.showMepBusyChange, 'emit');

      component.updateDataSource();

      expect(assembliesTakeoffApiService.calculateLengthCountAssemblyPriceLabor).not.toHaveBeenCalled();
      expect(createDataSourceSpy).toHaveBeenCalledWith([{ id: null }]);
      expect(emitSpy).toHaveBeenCalledWith(false);
    });

    it('should reset to empty state when originalAssemblyLengthAndCount is not provided', () => {
      component.selectedReplacementAssembly = {
        id: '1',
        children: [{ id: 'child1' } as EstimateLineItem],
      } as EstimateLineItem;
      component.originalAssemblyLengthAndCount = null as any;

      const createDataSourceSpy = jest.spyOn(component as any, 'createDataSource');
      const emitSpy = jest.spyOn(component.showMepBusyChange, 'emit');

      component.updateDataSource();

      expect(assembliesTakeoffApiService.calculateLengthCountAssemblyPriceLabor).not.toHaveBeenCalled();
      expect(createDataSourceSpy).toHaveBeenCalledWith([{ id: null }]);
      expect(emitSpy).toHaveBeenCalledWith(false);
    });

    it('should reset to empty state when selectedReplacementAssembly is null', () => {
      component.selectedReplacementAssembly = null as any;
      component.originalAssemblyLengthAndCount = { length: 10, count: 5 };

      const createDataSourceSpy = jest.spyOn(component as any, 'createDataSource');
      const emitSpy = jest.spyOn(component.showMepBusyChange, 'emit');

      component.updateDataSource();

      expect(assembliesTakeoffApiService.calculateLengthCountAssemblyPriceLabor).not.toHaveBeenCalled();
      expect(createDataSourceSpy).toHaveBeenCalledWith([{ id: null }]);
      expect(emitSpy).toHaveBeenCalledWith(false);
    });

    it('should refresh grid when resetting to empty state', () => {
      component.selectedReplacementAssembly = null as any;
      component.originalAssemblyLengthAndCount = { length: 10, count: 5 };

      const mockGridInstance = { refresh: jest.fn() };
      component.mepGrid = {
        dxGrid: {
          instance: mockGridInstance,
        },
      } as any;

      const emitSpy = jest.spyOn(component.showMepBusyChange, 'emit');

      component.updateDataSource();

      expect(mockGridInstance.refresh).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalledWith(false);
    });

    it('should reset to empty state when selectedReplacementAssembly has undefined children', () => {
      component.selectedReplacementAssembly = { id: '1' } as EstimateLineItem;
      component.originalAssemblyLengthAndCount = { length: 10, count: 5 };

      const createDataSourceSpy = jest.spyOn(component as any, 'createDataSource');
      const emitSpy = jest.spyOn(component.showMepBusyChange, 'emit');

      component.updateDataSource();

      expect(assembliesTakeoffApiService.calculateLengthCountAssemblyPriceLabor).not.toHaveBeenCalled();
      expect(createDataSourceSpy).toHaveBeenCalledWith([{ id: null }]);
      expect(emitSpy).toHaveBeenCalledWith(false);
    });

    it('should map children and call API with correct parameters', () => {
      const mockChild: EstimateLineItem = { id: 'child1' } as EstimateLineItem;
      const mockMappedItem = createMockAssemblyItem();

      component.selectedReplacementAssembly = {
        id: 'assembly1',
        children: [mockChild],
      } as EstimateLineItem;
      component.originalAssemblyLengthAndCount = { length: 10, count: 5 };

      mockAssemblyMapperService.mapEstimateLineItemToAssemblyItem.mockReturnValue(mockMappedItem);

      component.updateDataSource();

      expect(assemblyMapperService.mapEstimateLineItemToAssemblyItem).toHaveBeenCalledWith(mockChild, 5, 10);
      expect(assembliesTakeoffApiService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(
        10,
        5,
        expect.arrayContaining([
          expect.objectContaining({
            estimateLineItemId: 'lineitem-1',
            totalQuantity: 25,
            priceQuantity: 2,
            laborQuantity: 3,
          }),
        ])
      );
    });

    it('should update data source with calculated price and labor', (done) => {
      const mockChild: EstimateLineItem = { id: 'child1' } as EstimateLineItem;
      const mockMappedItem = createMockAssemblyItem();

      component.selectedReplacementAssembly = {
        id: 'assembly1',
        itemDescription: 'Test Assembly',
        children: [mockChild],
      } as EstimateLineItem;
      component.originalAssemblyLengthAndCount = { length: 10, count: 5 };

      mockAssemblyMapperService.mapEstimateLineItemToAssemblyItem.mockReturnValue(mockMappedItem);

      component.updateDataSource();

      setTimeout(() => {
        expect(component.dataSource).toBeDefined();
        done();
      }, 100);
    });

    it('should emit showMepBusyChange with false after API call completes', (done) => {
      const mockChild: EstimateLineItem = { id: 'child1' } as EstimateLineItem;
      const mockMappedItem = createMockAssemblyItem();

      component.selectedReplacementAssembly = {
        id: 'assembly1',
        children: [mockChild],
      } as EstimateLineItem;
      component.originalAssemblyLengthAndCount = { length: 10, count: 5 };

      mockAssemblyMapperService.mapEstimateLineItemToAssemblyItem.mockReturnValue(mockMappedItem);

      const emitSpy = jest.spyOn(component.showMepBusyChange, 'emit');

      component.updateDataSource();

      setTimeout(() => {
        expect(emitSpy).toHaveBeenCalledWith(false);
        done();
      }, 100);
    });

    it('should normalize priceQuantity and laborQuantity', () => {
      const mockChild: EstimateLineItem = { id: 'child1' } as EstimateLineItem;
      const mockMappedItem = createMockAssemblyItem({
        priceQuantity: 0,
        laborQuantity: undefined,
      });

      component.selectedReplacementAssembly = {
        id: 'assembly1',
        children: [mockChild],
      } as EstimateLineItem;
      component.originalAssemblyLengthAndCount = { length: 10, count: 5 };

      mockAssemblyMapperService.mapEstimateLineItemToAssemblyItem.mockReturnValue(mockMappedItem);

      component.updateDataSource();

      expect(assembliesTakeoffApiService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(
        10,
        5,
        expect.arrayContaining([
          expect.objectContaining({
            priceQuantity: 1,
            laborQuantity: 1,
          }),
        ])
      );
    });

    it('should handle multiple children correctly', () => {
      const mockChild1: EstimateLineItem = { id: 'child1' } as EstimateLineItem;
      const mockChild2: EstimateLineItem = { id: 'child2' } as EstimateLineItem;
      const mockMappedItem1 = createMockAssemblyItem();
      const mockMappedItem2 = createMockAssemblyItem({ estimateLineItemId: 'lineitem-2' });

      component.selectedReplacementAssembly = {
        id: 'assembly1',
        children: [mockChild1, mockChild2],
      } as EstimateLineItem;
      component.originalAssemblyLengthAndCount = { length: 10, count: 5 };

      mockAssemblyMapperService.mapEstimateLineItemToAssemblyItem
        .mockReturnValueOnce(mockMappedItem1)
        .mockReturnValueOnce(mockMappedItem2);

      component.updateDataSource();

      expect(assemblyMapperService.mapEstimateLineItemToAssemblyItem).toHaveBeenCalledWith(mockChild1, 5, 10);
      expect(assemblyMapperService.mapEstimateLineItemToAssemblyItem).toHaveBeenCalledWith(mockChild2, 5, 10);
      expect(assembliesTakeoffApiService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(
        10,
        5,
        expect.arrayContaining([
          expect.objectContaining({ estimateLineItemId: 'lineitem-1' }),
          expect.objectContaining({ estimateLineItemId: 'lineitem-2' }),
        ])
      );
    });

    it('should update gridOptions.dataSource when creating data source', (done) => {
      const mockChild: EstimateLineItem = { id: 'child1' } as EstimateLineItem;
      const mockMappedItem = createMockAssemblyItem();

      component.selectedReplacementAssembly = {
        id: 'assembly1',
        children: [mockChild],
      } as EstimateLineItem;
      component.originalAssemblyLengthAndCount = { length: 10, count: 5 };

      mockAssemblyMapperService.mapEstimateLineItemToAssemblyItem.mockReturnValue(mockMappedItem);

      component.updateDataSource();

      setTimeout(() => {
        expect(component.gridOptions.dataSource).toBe(component.dataSource);
        done();
      }, 100);
    });
  });

  describe('calculateTotalQuantity', () => {
    it('should calculate total quantity based on Count calculation base', () => {
      const item: AssemblyItem = {
        quantity: 10,
        frequency: 2,
        calculationBase: CalculationBaseType.Count,
      } as AssemblyItem;

      const result = component['calculateTotalQuantity'](item, 100, 5);

      expect(result).toBe((10 * 5) / 2); // (quantity * count) / frequency = 25
    });

    it('should calculate total quantity based on Length calculation base', () => {
      const item: AssemblyItem = {
        quantity: 10,
        frequency: 5,
        calculationBase: CalculationBaseType.Length,
      } as AssemblyItem;

      const result = component['calculateTotalQuantity'](item, 100, 5);

      expect(result).toBe((10 * 100) / 5); // (quantity * length) / frequency = 200
    });

    it('should return quantity for Absolute calculation base', () => {
      const item: AssemblyItem = {
        quantity: 15,
        frequency: 1,
        calculationBase: CalculationBaseType.Absolute,
      } as AssemblyItem;

      const result = component['calculateTotalQuantity'](item, 100, 5);

      expect(result).toBe(15);
    });

    it('should return totalQuantity for unknown calculation base', () => {
      const item: AssemblyItem = {
        quantity: 10,
        frequency: 1,
        calculationBase: 'Unknown' as CalculationBaseType,
        totalQuantity: 42,
      } as AssemblyItem;

      const result = component['calculateTotalQuantity'](item, 100, 5);

      expect(result).toBe(42);
    });

    it('should return 0 when totalQuantity is undefined for unknown calculation base', () => {
      const item: AssemblyItem = {
        quantity: 10,
        frequency: 1,
        calculationBase: 'Unknown' as CalculationBaseType,
        totalQuantity: undefined,
      } as AssemblyItem;

      const result = component['calculateTotalQuantity'](item, 100, 5);

      expect(result).toBe(0);
    });
  });

  describe('normalizeQuantity', () => {
    it('should return 1 for undefined value', () => {
      const result = component['normalizeQuantity'](undefined);
      expect(result).toBe(1);
    });

    it('should return 1 for zero value', () => {
      const result = component['normalizeQuantity'](0);
      expect(result).toBe(1);
    });

    it('should return the value for valid finite number', () => {
      const result = component['normalizeQuantity'](5);
      expect(result).toBe(5);
    });

    it('should return 1 for NaN', () => {
      const result = component['normalizeQuantity'](NaN);
      expect(result).toBe(1);
    });

    it('should return 1 for Infinity', () => {
      const result = component['normalizeQuantity'](Infinity);
      expect(result).toBe(1);
    });

    it('should return 1 for negative Infinity', () => {
      const result = component['normalizeQuantity'](-Infinity);
      expect(result).toBe(1);
    });

    it('should return the value for negative finite number', () => {
      const result = component['normalizeQuantity'](-5);
      expect(result).toBe(-5);
    });
  });

  describe('applyLoadingState', () => {
    it('should call beginCustomLoading when show is true and grid instance exists', () => {
      const mockGridInstance = { 
        beginCustomLoading: jest.fn(),
        endCustomLoading: jest.fn()
      };
      component.mepGrid = {
        dxGrid: {
          instance: mockGridInstance,
        },
      } as any;

      component['applyLoadingState'](true);

      expect(mockGridInstance.beginCustomLoading).toHaveBeenCalledWith('');
      expect(mockGridInstance.endCustomLoading).not.toHaveBeenCalled();
    });

    it('should call endCustomLoading when show is false and grid instance exists', () => {
      const mockGridInstance = { 
        beginCustomLoading: jest.fn(),
        endCustomLoading: jest.fn()
      };
      component.mepGrid = {
        dxGrid: {
          instance: mockGridInstance,
        },
      } as any;

      component['applyLoadingState'](false);

      expect(mockGridInstance.endCustomLoading).toHaveBeenCalled();
      expect(mockGridInstance.beginCustomLoading).not.toHaveBeenCalled();
    });

    it('should return early when mepGrid is undefined', () => {
      component.mepGrid = undefined as any;

      expect(() => component['applyLoadingState'](true)).not.toThrow();
    });

    it('should return early when dxGrid is undefined', () => {
      component.mepGrid = { dxGrid: undefined } as any;

      expect(() => component['applyLoadingState'](true)).not.toThrow();
    });

    it('should return early when grid instance is undefined', () => {
      component.mepGrid = { dxGrid: { instance: undefined } } as any;

      expect(() => component['applyLoadingState'](true)).not.toThrow();
    });
  });
});
