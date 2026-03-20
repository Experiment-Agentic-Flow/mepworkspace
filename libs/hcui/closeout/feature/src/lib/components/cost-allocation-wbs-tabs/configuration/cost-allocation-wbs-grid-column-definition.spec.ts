import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { of, Subject } from 'rxjs';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { CostAllocationWbsGridColumnDefinition } from './cost-allocation-wbs-grid-column-definition';
import { MockService } from 'ng-mocks';

describe('CostAllocationWbsGridColumnDefinition', () => {
  let service: CostAllocationWbsGridColumnDefinition;
  let currencySymbol$: Subject<string>;
  let hcuiEstimatesApi: HcuiEstimatesApi;

  beforeEach(() => {
    currencySymbol$ = new Subject<string>();

    hcuiEstimatesApi = MockService(HcuiEstimatesApi, {
      currencySymbol$: currencySymbol$.asObservable(),
    });

    TestBed.configureTestingModule({
      providers: [
        CostAllocationWbsGridColumnDefinition,
        { provide: TranslocoService, useValue: MockService(TranslocoService) },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
      ],
    });

    service = TestBed.inject(CostAllocationWbsGridColumnDefinition);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getColumns', () => {
    it('should return exactly 5 columns', () => {
      const columns = service.getColumns();

      expect(columns).toHaveLength(5);
    });

    describe('selection column', () => {
      it('should have type selection', () => {
        const col = service.getColumns().find((c) => c.type === 'selection');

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
        const col = service.getColumns().find((c) => c.dataField === 'tagName');

        expect(col).toBeDefined();
      });

      it('should have caption Breakdown', () => {
        const col = service.getColumns().find((c) => c.dataField === 'tagName')!;

        expect(col.caption).toBe('Breakdown');
      });

      it('should not allow editing', () => {
        const col = service.getColumns().find((c) => c.dataField === 'tagName')!;

        expect(col.allowEditing).toBe(false);
      });

      it('should not allow filtering', () => {
        const col = service.getColumns().find((c) => c.dataField === 'tagName')!;

        expect(col.allowFiltering).toBe(false);
      });

      it('should not allow sorting', () => {
        const col = service.getColumns().find((c) => c.dataField === 'tagName')!;

        expect(col.allowSorting).toBe(false);
      });

      it('should not allow resizing', () => {
        const col = service.getColumns().find((c) => c.dataField === 'tagName')!;

        expect(col.allowResizing).toBe(false);
      });

      it('should not allow reordering', () => {
        const col = service.getColumns().find((c) => c.dataField === 'tagName')!;

        expect(col.allowReordering).toBe(false);
      });

      it('should have minWidth 200', () => {
        const col = service.getColumns().find((c) => c.dataField === 'tagName')!;

        expect(col.minWidth).toBe(200);
      });
    });

    describe('allocatedPercentage column', () => {
      it('should have dataField allocatedPercentage', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage');

        expect(col).toBeDefined();
      });

      it('should have caption %', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.caption).toBe('%');
      });

      it('should have dataType number', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.dataType).toBe('number');
      });

      it('should use fixedPoint format with precision 3', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.format).toEqual({ type: 'fixedPoint', precision: 3 });
      });

      it('should be right-aligned', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.alignment).toBe('right');
      });

      it('should allow editing', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.allowEditing).toBe(true);
      });

      it('should not allow filtering', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.allowFiltering).toBe(false);
      });

      it('should not allow sorting', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.allowSorting).toBe(false);
      });

      it('should not allow resizing', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.allowResizing).toBe(false);
      });

      it('should not allow reordering', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.allowReordering).toBe(false);
      });

      it('should have width 140', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.width).toBe(140);
      });

      it('should have editorOptions with format #0.000, step 0, and validationMessageMode auto', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

        expect(col.editorOptions).toEqual({ format: '#0.000', step: 0, validationMessageMode: 'auto' });
      });

      describe('validationRules', () => {
        it('should have a range validation rule with min 0', () => {
          const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;
          const rule = col.validationRules![0] as any;

          expect(rule.min).toBe(0);
        });

        it('should have a range validation rule with max 100', () => {
          const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;
          const rule = col.validationRules![0] as any;

          expect(rule.max).toBe(100);
        });

        it('should have a range validation rule of type range', () => {
          const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;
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
            const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

            const result = col.customizeText!({ value, valueText: '' });

            expect(result).toBe('Multiple Values');
          });
        });

        it('should return valueText when value is a number', () => {
          const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

          const result = col.customizeText!({ value: 50, valueText: '50.000' });

          expect(result).toBe('50.000');
        });

        it('should return valueText when value is 0', () => {
          const col = service.getColumns().find((c) => c.dataField === 'allocatedPercentage')!;

          const result = col.customizeText!({ value: 0, valueText: '0.000' });

          expect(result).toBe('0.000');
        });
      });
    });

    describe('allocatedCost column', () => {
      it('should have dataField allocatedCost', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedCost');

        expect(col).toBeDefined();
      });

      it('should default caption to $ when no currency symbol has been emitted', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.caption).toBe('$');
      });

      it('should update caption to the emitted currency symbol', () => {
        currencySymbol$.next('€');

        const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.caption).toBe('€');
      });

      it('should fall back to $ when an empty string is emitted', () => {
        currencySymbol$.next('');

        const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.caption).toBe('$');
      });

      it('should have dataType number', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.dataType).toBe('number');
      });

      it('should use fixedPoint format with precision 2', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.format).toEqual({ type: 'fixedPoint', precision: 2 });
      });

      it('should be right-aligned', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.alignment).toBe('right');
      });

      it('should allow editing', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.allowEditing).toBe(true);
      });

      it('should be visible', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.visible).toBe(true);
      });

      it('should have width 140', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.width).toBe(140);
      });

      it('should not allow filtering', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.allowFiltering).toBe(false);
      });

      it('should not allow sorting', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.allowSorting).toBe(false);
      });

      it('should have editorOptions with format #0.00, step 0, and validationMessageMode auto', () => {
        const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;

        expect(col.editorOptions).toEqual({ format: '#0.00', step: 0, validationMessageMode: 'auto' });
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
          const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;

          expect(rule.type).toBe('custom');
        });

        it('should return true when value is null', () => {
          const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: null, rule: { message: '' } };

          expect(rule.validationCallback(options)).toBe(true);
        });

        it('should return true when value is undefined', () => {
          const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: undefined, rule: { message: '' } };

          expect(rule.validationCallback(options)).toBe(true);
        });

        it('should return true when value is 0 and costAmount is 0', () => {
          service.setCostAmount(0);
          const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: 0, rule: { message: '' } };

          expect(rule.validationCallback(options)).toBe(true);
        });

        it('should return true when value equals costAmount', () => {
          service.setCostAmount(500);
          const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: 500, rule: { message: '' } };

          expect(rule.validationCallback(options)).toBe(true);
        });

        it('should return true when value is less than costAmount', () => {
          service.setCostAmount(1000);
          const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: 250, rule: { message: '' } };

          expect(rule.validationCallback(options)).toBe(true);
        });

        it('should return false when value exceeds costAmount', () => {
          service.setCostAmount(1000);
          const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: 1500, rule: { message: '' } };

          expect(rule.validationCallback(options)).toBe(false);
        });

        it('should return false when value is negative', () => {
          service.setCostAmount(1000);
          const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: -1, rule: { message: '' } };

          expect(rule.validationCallback(options)).toBe(false);
        });

        it('should set rule.message dynamically with formatted max', () => {
          service.setCostAmount(1234.56);
          const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;
          const rule = col.validationRules![0] as any;
          const options = { value: 5000, rule: { message: '' } };

          rule.validationCallback(options);

          expect(translocoService.translate).toHaveBeenCalledWith(
            expect.stringContaining('validationCostAmount'),
            { max: '1234.56' }
          );
        });
      });
    });

    describe('containsTakeoffs column', () => {
      it('should have dataField containsTakeoffs', () => {
        const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs');

        expect(col).toBeDefined();
      });

      it('should have caption Contains Takeoffs', () => {
        const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.caption).toBe('Contains Takeoffs');
      });

      it('should have dataType string', () => {
        const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.dataType).toBe('string');
      });

      it('should not allow editing', () => {
        const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.allowEditing).toBe(false);
      });

      it('should be center-aligned', () => {
        const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.alignment).toBe('center');
      });

      it('should not allow filtering', () => {
        const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.allowFiltering).toBe(false);
      });

      it('should not allow sorting', () => {
        const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.allowSorting).toBe(false);
      });

      it('should not allow resizing', () => {
        const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.allowResizing).toBe(false);
      });

      it('should not allow reordering', () => {
        const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.allowReordering).toBe(false);
      });

      it('should have width 140', () => {
        const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.width).toBe(140);
      });

      it('should have cssClass contains-takeoffs-column', () => {
        const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

        expect(col.cssClass).toBe('contains-takeoffs-column');
      });

      describe('calculateCellValue', () => {
        it('should return checkmark when containsTakeoffs is true', () => {
          const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

          expect(col.calculateCellValue!({ containsTakeoffs: true })).toBe('✓');
        });

        it('should return empty string when containsTakeoffs is false', () => {
          const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

          expect(col.calculateCellValue!({ containsTakeoffs: false })).toBe('');
        });

        it('should return empty string when containsTakeoffs is undefined', () => {
          const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

          expect(col.calculateCellValue!({ containsTakeoffs: undefined })).toBe('');
        });

        it('should return empty string when containsTakeoffs is a truthy non-boolean value', () => {
          const col = service.getColumns().find((c) => c.dataField === 'containsTakeoffs')!;

          expect(col.calculateCellValue!({ containsTakeoffs: 1 })).toBe('');
        });
      });
    });

    describe('column order', () => {
      it('should return columns in order: selection, tagName, allocatedPercentage, allocatedCost, containsTakeoffs', () => {
        const columns = service.getColumns();
        const dataFields = columns.map((c) => c.dataField ?? c.type);

        expect(dataFields).toEqual(['selection', 'tagName', 'allocatedPercentage', 'allocatedCost', 'containsTakeoffs']);
      });
    });
  });

  describe('currencySymbol$ subscription', () => {
    it('should subscribe to currencySymbol$ on construction', () => {
      currencySymbol$.next('£');

      const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;

      expect(col.caption).toBe('£');
    });

    it('should reflect the latest emitted currency symbol', () => {
      currencySymbol$.next('$');
      currencySymbol$.next('¥');

      const col = service.getColumns().find((c) => c.dataField === 'allocatedCost')!;

      expect(col.caption).toBe('¥');
    });
  });

  describe('setCostAmount', () => {
    it('should default costAmount to 0', () => {
      expect(service.costAmount).toBe(0);
    });

    it('should update costAmount when setCostAmount is called', () => {
      service.setCostAmount(750);

      expect(service.costAmount).toBe(750);
    });

    it('should allow setting costAmount to 0', () => {
      service.setCostAmount(1000);
      service.setCostAmount(0);

      expect(service.costAmount).toBe(0);
    });
  });
});
