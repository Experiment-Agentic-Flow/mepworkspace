import { TestBed } from '@angular/core/testing';
import { signal, WritableSignal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { CostAllocationWbsGridColumnDefinition } from './cost-allocation-wbs-grid-column-definition';
import { MockService } from 'ng-mocks';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { CostAllocation } from '@hcworkspace/hcui/closeout/model';

describe('CostAllocationWbsGridColumnDefinition', () => {
  let service: CostAllocationWbsGridColumnDefinition;
  let currencySymbol$: Subject<string>;
  let hcuiEstimatesApi: HcuiEstimatesApi;
  let mockCloseoutFacade: { costAllocations: jest.Mock };
  let mockCostAllocations: WritableSignal<CostAllocation[]>;

  const translations: Record<string, string> = {
    'closeoutFeature.wbsCostAllocation.columns.breakdown': 'Breakdown',
    'closeoutFeature.wbsCostAllocation.columns.containsTakeoffs': 'Contains Takeoffs',
  };

  const getColumns = () => service.getColumns(mockCostAllocations);

  beforeEach(() => {
    currencySymbol$ = new Subject<string>();
    mockCostAllocations = signal<CostAllocation[]>([]);

    hcuiEstimatesApi = MockService(HcuiEstimatesApi, {
      currencySymbol$: currencySymbol$.asObservable(),
    });

    mockCloseoutFacade = {
      costAllocations: jest.fn().mockReturnValue([]),
    };

    TestBed.configureTestingModule({
      providers: [
        CostAllocationWbsGridColumnDefinition,
        {
          provide: TranslocoService,
          useValue: {
            translate: jest.fn((key: string) => translations[key] ?? key),
          },
        },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
        { provide: CloseoutFacade, useValue: mockCloseoutFacade },
      ],
    });

    service = TestBed.inject(CostAllocationWbsGridColumnDefinition);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getColumns', () => {
    it('should return exactly 5 columns', () => {
      const columns = service.getColumns(mockCostAllocations);

      expect(columns).toHaveLength(5);
    });

    describe('selection column', () => {
      it('should have type selection', () => {
        const col = service.getColumns(mockCostAllocations).find((c) => c.type === 'selection');

        expect(col).toBeDefined();
        expect(col!.type).toBe('selection');
        expect(col!.width).toBe(40);
        expect(col!.allowFiltering).toBe(false);
        expect(col!.allowSorting).toBe(false);
        expect(col!.allowResizing).toBe(false);
        expect(col!.allowReordering).toBe(false);
      });
    });

    describe('tagName column', () => {
      it('should have dataField tagName', () => {
        const col = getColumns().find((c) => c.dataField === 'tagName');

        expect(col).toBeDefined();
      });

      it('should have caption Breakdown', () => {
        const col = getColumns().find((c) => c.dataField === 'tagName')!;

        expect(col.caption).toBe('Breakdown');
      });

      it('should not allow editing', () => {
        const col = getColumns().find((c) => c.dataField === 'tagName')!;

        expect(col.allowEditing).toBe(false);
      });

      it('should not allow filtering', () => {
        const col = getColumns().find((c) => c.dataField === 'tagName')!;

        expect(col.allowFiltering).toBe(false);
      });

      it('should not allow sorting', () => {
        const col = getColumns().find((c) => c.dataField === 'tagName')!;

        expect(col.allowSorting).toBe(false);
      });

      it('should not allow resizing', () => {
        const col = getColumns().find((c) => c.dataField === 'tagName')!;

        expect(col.allowResizing).toBe(false);
      });

      it('should not allow reordering', () => {
        const col = getColumns().find((c) => c.dataField === 'tagName')!;

        expect(col.allowReordering).toBe(false);
      });

      it('should have minWidth 200', () => {
        const col = getColumns().find((c) => c.dataField === 'tagName')!;

        expect(col.minWidth).toBe(200);
      });
    });

    describe('allocatedPercentage column', () => {
      it('should have dataField allocatedPercentage', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedPercentage');

        expect(col).toBeDefined();
      });

      it('should have caption %', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.caption).toBe('%');
      });

      it('should have dataType number', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.dataType).toBe('number');
      });

      it('should use fixedPoint format with precision 3', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.format).toEqual({ type: 'fixedPoint', precision: 3 });
      });

      it('should be right-aligned', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.alignment).toBe('right');
      });

      it('should allow editing', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.allowEditing).toBe(true);
      });

      it('should not allow filtering', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.allowFiltering).toBe(false);
      });

      it('should not allow sorting', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.allowSorting).toBe(false);
      });

      it('should not allow resizing', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.allowResizing).toBe(false);
      });

      it('should not allow reordering', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.allowReordering).toBe(false);
      });

      it('should have width 175', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.width).toBe(175);
      });

      it('should have editorOptions with format #0.000, step 0, and validationMessageMode auto', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.editorOptions).toEqual({ format: '#0.000', step: 0, validationMessageMode: 'auto' });
      });

      describe('validationRules', () => {
        it('should have a range validation rule with min 0', () => {
          const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;
          const rule = col.validationRules![0] as any;

          expect(rule.min).toBe(0);
        });

        it('should have a range validation rule with max 100', () => {
          const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;
          const rule = col.validationRules![0] as any;

          expect(rule.max).toBe(100);
        });

        it('should have a range validation rule of type range', () => {
          const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;
          const rule = col.validationRules![0] as any;

          expect(rule.type).toBe('range');
        });
      });

      describe('customizeText', () => {
        let translocoService: TranslocoService;

        beforeEach(() => {
          translocoService = TestBed.inject(TranslocoService);
          jest.spyOn(translocoService, 'translate').mockReturnValue('Multiple Values');
        });

        [null, undefined].forEach((value) => {
          it(`should return translated multipleValues message when value is ${value}`, () => {
            const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

            const result = col.customizeText!({ value, valueText: '' });

            expect(result).toBe('Multiple Values');
          });
        });

        it('should return valueText when value is a number', () => {
          const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

          const result = col.customizeText!({ value: 50, valueText: '50.000' });

          expect(result).toBe('50.000');
        });

        it('should return empty string when value is 0', () => {
          const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

          const result = col.customizeText!({ value: 0, valueText: '0.000' });

          expect(result).toBe('');
        });

        it('should return empty string when absolute value is below floating-point tolerance', () => {
          const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

          const result = col.customizeText!({ value: 0.004, valueText: '0.004' });

          expect(result).toBe('');
        });

        it('should return valueText when absolute value is above floating-point tolerance', () => {
          const col = getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

          const result = col.customizeText!({ value: 0.006, valueText: '0.006' });

          expect(result).toBe('0.006');
        });
      });
    });

    describe('allocatedCost column', () => {
      it('should have dataField allocatedCost', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedCost');

        expect(col).toBeDefined();
      });

      it('should default caption to $ when no currency symbol has been emitted', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.caption).toBe('$');
      });

      it('should update caption to the emitted currency symbol', () => {
        currencySymbol$.next('€');

        const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.caption).toBe('€');
      });

      it('should fall back to $ when an empty string is emitted', () => {
        currencySymbol$.next('');

        const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.caption).toBe('$');
      });

      it('should have dataType number', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.dataType).toBe('number');
      });

      it('should use fixedPoint format with precision 2', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.format).toEqual({ type: 'fixedPoint', precision: 2 });
      });

      it('should be right-aligned', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.alignment).toBe('right');
      });

      it('should allow editing', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.allowEditing).toBe(true);
      });

      it('should be visible', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.visible).toBe(true);
      });

      it('should have width 150', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.width).toBe(150);
      });

      it('should not allow filtering', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.allowFiltering).toBe(false);
      });

      it('should not allow sorting', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.allowSorting).toBe(false);
      });

      it('should have editorOptions with format #0.00, step 0, and validationMessageMode auto', () => {
        const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.editorOptions).toEqual({ format: '#0.00', step: 0, validationMessageMode: 'auto' });
      });

      describe('customizeText', () => {
        it('should return empty string when value is null', () => {
          const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

          const result = col.customizeText!({ value: null, valueText: '' });

          expect(result).toBe('');
        });

        it('should return empty string when value is 0', () => {
          const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

          const result = col.customizeText!({ value: 0, valueText: '0.00' });

          expect(result).toBe('');
        });

        it('should return valueText when value is above floating-point tolerance', () => {
          const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;

          const result = col.customizeText!({ value: 0.01, valueText: '0.01' });

          expect(result).toBe('0.01');
        });
      });

      describe('validationRules', () => {
        let translocoService: TranslocoService;

        beforeEach(() => {
          translocoService = TestBed.inject(TranslocoService);
          jest.spyOn(translocoService, 'translate').mockImplementation((key: string, params: any) => {
            return `Value must be between 0.00 and ${params?.max ?? ''}`;
          });
        });

        it('should have a custom validation rule', () => {
          const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;

          expect(rule.type).toBe('custom');
        });

        it('should return true when value is null', () => {
          const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: null, rule: { message: '' } };

          expect(rule.validationCallback(options)).toBe(true);
        });

        it('should return true when value is undefined', () => {
          const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: undefined, rule: { message: '' } };

          expect(rule.validationCallback(options)).toBe(true);
        });

        it('should return true when value is 0 and costAmount is 0', () => {
          mockCostAllocations.set([{ cost: 0 } as CostAllocation]);
          const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: 0, rule: { message: '' } };

          expect(rule.validationCallback(options)).toBe(true);
        });

        it('should return true when value equals costAmount', () => {
          mockCostAllocations.set([{ cost: 500 } as CostAllocation]);
          const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: 500, rule: { message: '' } };

          expect(rule.validationCallback(options)).toBe(true);
        });

        it('should return true when value is less than costAmount', () => {
          mockCostAllocations.set([{ cost: 1000 } as CostAllocation]);
          const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: 250, rule: { message: '' } };

          expect(rule.validationCallback(options)).toBe(true);
        });

        it('should return false when value exceeds costAmount', () => {
          mockCostAllocations.set([{ cost: 1000 } as CostAllocation]);
          const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: 1500, rule: { message: '' } };

          expect(rule.validationCallback(options)).toBe(false);
        });

        it('should return false when value is negative', () => {
          mockCostAllocations.set([{ cost: 1000 } as CostAllocation]);
          const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: -1, rule: { message: '' } };

          expect(rule.validationCallback(options)).toBe(false);
        });

        it('should set rule.message dynamically with formatted max', () => {
          mockCostAllocations.set([{ cost: 1234.56 } as CostAllocation]);
          const col = getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: 5000, rule: { message: '' } };

          rule.validationCallback(options);

          expect(translocoService.translate).toHaveBeenCalledWith(expect.stringContaining('validationCostAmount'), {
            max: '1234.56',
          });
        });
      });
    });

    describe('containsTakeoffs column', () => {
      it('should have dataField containsTakeoffs', () => {
        const col = getColumns().find((c) => c.dataField === 'containsTakeoffs');

        expect(col).toBeDefined();
      });

      it('should have caption Contains Takeoffs', () => {
        const col = getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.caption).toBe('Contains Takeoffs');
      });

      it('should have dataType string', () => {
        const col = getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.dataType).toBe('string');
      });

      it('should not allow editing', () => {
        const col = getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.allowEditing).toBe(false);
      });

      it('should be center-aligned', () => {
        const col = getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.alignment).toBe('center');
      });

      it('should not allow filtering', () => {
        const col = getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.allowFiltering).toBe(false);
      });

      it('should not allow sorting', () => {
        const col = getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.allowSorting).toBe(false);
      });

      it('should not allow resizing', () => {
        const col = getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.allowResizing).toBe(false);
      });

      it('should not allow reordering', () => {
        const col = getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.allowReordering).toBe(false);
      });

      it('should have width 150', () => {
        const col = getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.width).toBe(150);
      });

      it('should have cssClass contains-takeoffs-column', () => {
        const col = getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.cssClass).toBe('contains-takeoffs-column');
      });

      describe('calculateCellValue', () => {
        it('should return checkmark when containsTakeoffs is true', () => {
          const col = getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

          expect(col.calculateCellValue!({ containsTakeoffs: true })).toBe('✓');
        });

        it('should return empty string when containsTakeoffs is false', () => {
          const col = getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

          expect(col.calculateCellValue!({ containsTakeoffs: false })).toBe('');
        });

        it('should return empty string when containsTakeoffs is undefined', () => {
          const col = getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

          expect(col.calculateCellValue!({ containsTakeoffs: undefined })).toBe('');
        });

        it('should return empty string when containsTakeoffs is a truthy non-boolean value', () => {
          const col = getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

          expect(col.calculateCellValue!({ containsTakeoffs: 1 })).toBe('');
        });
      });
    });

    describe('column order', () => {
      it('should return columns in order: selection, tagName, allocatedPercentage, allocatedCost, containsTakeoffs', () => {
        const columns = service.getColumns(mockCostAllocations);
        const dataFields = columns.map((c) => c.dataField ?? c.type);

        expect(dataFields).toEqual([
          'selection',
          'tagName',
          'allocatedPercentage',
          'allocatedCost',
          'containsTakeoffs',
        ]);
      });
    });
  });

  describe('currencySymbol$ subscription', () => {
    it('should subscribe to currencySymbol$ on construction', () => {
      currencySymbol$.next('£');

      const col = service.getColumns(mockCostAllocations).find((c) => c.dataField === 'allocatedCost')!;

      expect(col.caption).toBe('£');
    });

    it('should reflect the latest emitted currency symbol', () => {
      currencySymbol$.next('$');
      currencySymbol$.next('¥');

      const col = service.getColumns(mockCostAllocations).find((c) => c.dataField === 'allocatedCost')!;

      expect(col.caption).toBe('¥');
    });
  });

  describe('Total allocation validation', () => {
    const baseWbsAlloc = {
      tagId: 'tag-1',
      tagName: 'Floor 1',
      categoryId: 'cat-1',
      allocatedPercentage: 30,
      allocatedCost: 300,
    };

    describe('allocatedPercentage custom rule', () => {
      it('should reject when single-cost % edit would exceed 100%', () => {
        const allocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            baseWbsAlloc,
            { tagId: 'tag-2', tagName: 'Floor 2', categoryId: 'cat-1', allocatedPercentage: 60, allocatedCost: 600 },
          ],
        } as CostAllocation;
        const selectedSignal = signal([allocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedPercentage')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 50, data: baseWbsAlloc });

        expect(result).toBe(false);
      });

      it('should accept when single-cost % edit keeps total at exactly 100%', () => {
        const allocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            baseWbsAlloc,
            { tagId: 'tag-2', tagName: 'Floor 2', categoryId: 'cat-1', allocatedPercentage: 60, allocatedCost: 600 },
          ],
        } as CostAllocation;
        const selectedSignal = signal([allocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedPercentage')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 40, data: baseWbsAlloc });

        expect(result).toBe(true);
      });

      it('should accept when total % exceeds 100 only within floating-point tolerance', () => {
        const allocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            { tagId: 'tag-1', tagName: 'Floor 1', categoryId: 'cat-1', allocatedPercentage: 0, allocatedCost: 0 },
            {
              tagId: 'tag-2',
              tagName: 'Floor 2',
              categoryId: 'cat-1',
              allocatedPercentage: 99.999,
              allocatedCost: 600,
            },
          ],
        } as CostAllocation;
        const selectedSignal = signal([allocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedPercentage')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 0.004, data: baseWbsAlloc });

        expect(result).toBe(true);
      });

      it('should reject when total % exceeds floating-point tolerance', () => {
        const allocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            { tagId: 'tag-1', tagName: 'Floor 1', categoryId: 'cat-1', allocatedPercentage: 0, allocatedCost: 0 },
            {
              tagId: 'tag-2',
              tagName: 'Floor 2',
              categoryId: 'cat-1',
              allocatedPercentage: 99.999,
              allocatedCost: 600,
            },
          ],
        } as CostAllocation;
        const selectedSignal = signal([allocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedPercentage')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 0.007, data: baseWbsAlloc });

        expect(result).toBe(false);
      });

      it('should reject for multi-cost when ANY cost would exceed 100%', () => {
        const alloc1 = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            baseWbsAlloc,
            { tagId: 'tag-2', tagName: 'Floor 2', categoryId: 'cat-1', allocatedPercentage: 60, allocatedCost: 600 },
          ],
        } as CostAllocation;
        const alloc2 = {
          id: 'ca-2',
          cost: 2000,
          wbsCostAllocations: [
            { tagId: 'tag-1', tagName: 'Floor 1', categoryId: 'cat-1', allocatedPercentage: 10, allocatedCost: 200 },
          ],
        } as CostAllocation;
        const selectedSignal = signal([alloc1, alloc2]);
        mockCloseoutFacade.costAllocations.mockReturnValue([alloc1, alloc2]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedPercentage')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 50, data: baseWbsAlloc });

        expect(result).toBe(false);
      });

      it('should accept for multi-cost when all costs are valid', () => {
        const alloc1 = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            { tagId: 'tag-1', tagName: 'Floor 1', categoryId: 'cat-1', allocatedPercentage: 20, allocatedCost: 200 },
            { tagId: 'tag-2', tagName: 'Floor 2', categoryId: 'cat-1', allocatedPercentage: 30, allocatedCost: 300 },
          ],
        } as CostAllocation;
        const alloc2 = {
          id: 'ca-2',
          cost: 2000,
          wbsCostAllocations: [
            { tagId: 'tag-1', tagName: 'Floor 1', categoryId: 'cat-1', allocatedPercentage: 10, allocatedCost: 200 },
          ],
        } as CostAllocation;
        const selectedSignal = signal([alloc1, alloc2]);
        mockCloseoutFacade.costAllocations.mockReturnValue([alloc1, alloc2]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedPercentage')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({
          value: 40,
          data: { tagId: 'tag-1', categoryId: 'cat-1', allocatedPercentage: 20, allocatedCost: 200 },
        });

        expect(result).toBe(true);
      });

      it('should prefer resolved facade allocations for multi-cost validation', () => {
        const selectedAlloc1 = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [],
        } as CostAllocation;
        const selectedAlloc2 = {
          id: 'ca-2',
          cost: 2000,
          wbsCostAllocations: [],
        } as CostAllocation;
        const resolvedAlloc1 = {
          ...selectedAlloc1,
          wbsCostAllocations: [
            baseWbsAlloc,
            { tagId: 'tag-2', tagName: 'Floor 2', categoryId: 'cat-1', allocatedPercentage: 60, allocatedCost: 600 },
          ],
        } as CostAllocation;
        const resolvedAlloc2 = {
          ...selectedAlloc2,
          wbsCostAllocations: [
            { tagId: 'tag-1', tagName: 'Floor 1', categoryId: 'cat-1', allocatedPercentage: 10, allocatedCost: 200 },
          ],
        } as CostAllocation;
        const selectedSignal = signal([selectedAlloc1, selectedAlloc2]);
        mockCloseoutFacade.costAllocations.mockReturnValue([resolvedAlloc1, resolvedAlloc2]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedPercentage')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 50, data: baseWbsAlloc });

        expect(result).toBe(false);
        expect(mockCloseoutFacade.costAllocations).toHaveBeenCalledTimes(1);
      });

      it('should accept when selectedCostAllocations is empty', () => {
        const col = service.getColumns(mockCostAllocations).find((c) => c.dataField === 'allocatedPercentage')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 200, data: baseWbsAlloc });

        expect(result).toBe(true);
      });

      it('should handle null wbsCostAllocations without error', () => {
        const allocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: null,
        } as any;
        const selectedSignal = signal([allocation] as CostAllocation[]);
        mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedPercentage')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({
          value: 50,
          data: { tagId: 'tag-1', categoryId: 'cat-1' },
        });

        expect(result).toBe(true);
      });

      it('should fall back to the selected allocations when facade data does not contain matching ids', () => {
        const selectedAlloc1 = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            baseWbsAlloc,
            { tagId: 'tag-2', tagName: 'Floor 2', categoryId: 'cat-1', allocatedPercentage: 60, allocatedCost: 600 },
          ],
        } as CostAllocation;
        const selectedAlloc2 = {
          id: 'ca-2',
          cost: 2000,
          wbsCostAllocations: [
            { tagId: 'tag-1', tagName: 'Floor 1', categoryId: 'cat-1', allocatedPercentage: 10, allocatedCost: 200 },
          ],
        } as CostAllocation;
        const selectedSignal = signal([selectedAlloc1, selectedAlloc2]);
        mockCloseoutFacade.costAllocations.mockReturnValue([]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedPercentage')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 50, data: baseWbsAlloc });

        expect(result).toBe(false);
        expect(mockCloseoutFacade.costAllocations).toHaveBeenCalledTimes(1);
      });
    });

    describe('allocatedCost custom rule (total allocation - HON-35658)', () => {
      it('should reject when single-cost $ edit would exceed total cost', () => {
        const allocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            baseWbsAlloc,
            { tagId: 'tag-2', tagName: 'Floor 2', categoryId: 'cat-1', allocatedPercentage: 60, allocatedCost: 600 },
          ],
        } as CostAllocation;
        const selectedSignal = signal([allocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedCost')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 500, data: baseWbsAlloc });

        expect(result).toBe(false);
      });

      it('should accept when single-cost $ edit keeps total at or below cost', () => {
        const allocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            baseWbsAlloc,
            { tagId: 'tag-2', tagName: 'Floor 2', categoryId: 'cat-1', allocatedPercentage: 60, allocatedCost: 600 },
          ],
        } as CostAllocation;
        const selectedSignal = signal([allocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedCost')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 400, data: baseWbsAlloc });

        expect(result).toBe(true);
      });

      it('should accept when total $ exceeds cost only within floating-point tolerance', () => {
        const allocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            { tagId: 'tag-1', tagName: 'Floor 1', categoryId: 'cat-1', allocatedPercentage: 0, allocatedCost: 0 },
            { tagId: 'tag-2', tagName: 'Floor 2', categoryId: 'cat-1', allocatedPercentage: 0, allocatedCost: 999.999 },
          ],
        } as CostAllocation;
        const selectedSignal = signal([allocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedCost')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 0.004, data: baseWbsAlloc });

        expect(result).toBe(true);
      });

      it('should reject when total $ exceeds cost beyond floating-point tolerance', () => {
        const allocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            { tagId: 'tag-1', tagName: 'Floor 1', categoryId: 'cat-1', allocatedPercentage: 0, allocatedCost: 0 },
            { tagId: 'tag-2', tagName: 'Floor 2', categoryId: 'cat-1', allocatedPercentage: 0, allocatedCost: 999.999 },
          ],
        } as CostAllocation;
        const selectedSignal = signal([allocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedCost')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 0.007, data: baseWbsAlloc });

        expect(result).toBe(false);
      });

      it('should prefer the resolved facade allocation for single-cost validation', () => {
        const selectedAllocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [],
        } as CostAllocation;
        const resolvedAllocation = {
          ...selectedAllocation,
          wbsCostAllocations: [
            baseWbsAlloc,
            { tagId: 'tag-2', tagName: 'Floor 2', categoryId: 'cat-1', allocatedPercentage: 60, allocatedCost: 600 },
          ],
        } as CostAllocation;
        const selectedSignal = signal([selectedAllocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([resolvedAllocation]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedCost')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 500, data: baseWbsAlloc });

        expect(result).toBe(false);
        expect(mockCloseoutFacade.costAllocations).toHaveBeenCalledTimes(1);
      });

      it('should reject when ca.cost === 0 and new $ value exceeds available cost', () => {
        const allocation = {
          id: 'ca-1',
          cost: 0,
          wbsCostAllocations: [baseWbsAlloc],
        } as CostAllocation;
        const selectedSignal = signal([allocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([allocation]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedCost')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 500, data: baseWbsAlloc });

        expect(result).toBe(false);
      });

      it('should fall back to the selected allocation when facade data does not contain a matching id', () => {
        const selectedAllocation = {
          id: 'ca-1',
          cost: 1000,
          wbsCostAllocations: [
            baseWbsAlloc,
            { tagId: 'tag-2', tagName: 'Floor 2', categoryId: 'cat-1', allocatedPercentage: 60, allocatedCost: 600 },
          ],
        } as CostAllocation;
        const selectedSignal = signal([selectedAllocation]);
        mockCloseoutFacade.costAllocations.mockReturnValue([]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedCost')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 500, data: baseWbsAlloc });

        expect(result).toBe(false);
        expect(mockCloseoutFacade.costAllocations).toHaveBeenCalledTimes(1);
      });

      it('should skip validation when multiple costs are selected', () => {
        const alloc1 = { id: 'ca-1', cost: 1000, wbsCostAllocations: [baseWbsAlloc] } as CostAllocation;
        const alloc2 = { id: 'ca-2', cost: 2000, wbsCostAllocations: [] } as any;
        const selectedSignal = signal([alloc1, alloc2]);

        const col = service.getColumns(selectedSignal).find((c) => c.dataField === 'allocatedCost')!;
        const customRule = col.validationRules![1] as any;

        const result = customRule.validationCallback({ value: 9999, data: baseWbsAlloc });

        expect(result).toBe(true);
      });
    });
  });
});
