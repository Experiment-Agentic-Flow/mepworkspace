import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { QuantityColumnFactory } from './quantity-column.factory';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('QuantityColumnFactory', () => {
  let service: QuantityColumnFactory;

  beforeEach(() => {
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
      providers: [QuantityColumnFactory],
    });
    service = TestBed.inject(QuantityColumnFactory);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('createQuantityColumn', () => {
    it('should create a count column', () => {
      const validateFn = jest.fn();
      const column = service.createQuantityColumn('count', validateFn);

      expect(column.dataField).toBe('count');
      expect(column.name).toBe('count');
      expect(column.customCellTemplate).toBeDefined();
      expect(column.customEditCellTemplate).toBeDefined();
      expect(column.allowEditing).toBe(true);
      expect(column.validationRules.length).toBe(2);
      expect(column.allowFiltering).toBe(true);
    });

    it('should create a length column', () => {
      const validateFn = jest.fn();
      const column = service.createQuantityColumn('length', validateFn);

      expect(column.dataField).toBe('length');
      expect(column.name).toBe('length');
      expect(column.customCellTemplate).toBeDefined();
      expect(column.customEditCellTemplate).toBeDefined();
      expect(column.allowEditing).toBe(true);
      expect(column.validationRules.length).toBe(2);
      expect(column.allowFiltering).toBe(true);
    });

    it('should create a column with custom options', () => {
      const validateFn = jest.fn();
      const filterExpressionFn = jest.fn();
      const calculateDisplayValueFn = jest.fn();
      const column = service.createQuantityColumn('count', validateFn, {
        filterExpressionFn,
        allowFiltering: false,
        calculateDisplayValueFn
      });

      expect(column.calculateFilterExpression).toBe(filterExpressionFn);
      expect(column.allowFiltering).toBe(false);
      expect(column.calculateDisplayValue).toBe(calculateDisplayValueFn);
    });
  });

  describe('createQuantityColumnGroup', () => {
    it('should create a column group with count and length columns', () => {
      const lengthColumn = { name: 'length' } as any;
      const countColumn = { name: 'count' } as any;

      const columnGroup = service.createQuantityColumnGroup(lengthColumn, countColumn);

      expect(columnGroup.name).toBe('countlength');
      expect(columnGroup.isBand).toBe(true);
      expect(columnGroup.columns).toEqual([lengthColumn, countColumn]);
    });
  });

  describe('validateQuantity', () => {
    it('should return false if value is 0', () => {
      expect(service.validateQuantity({ value: 0 })).toBe(false);
    });

    it('should return true if value is not 0', () => {
      expect(service.validateQuantity({ value: 10 })).toBe(true);
    });
  });

  describe('countCalculateDisplayValue', () => {
    it('should return assemblyCount for AssemblyType.Count', () => {
      const lineItem = {
        assemblyType: AssemblyType.Count,
        assemblyCount: 10,
        quantity: 5
      };

      expect(service.countCalculateDisplayValue(lineItem)).toBe(10);
    });

    it('should return assemblyCount for AssemblyType.LengthAndCount', () => {
      const lineItem = {
        assemblyType: AssemblyType.LengthAndCount,
        assemblyCount: 15,
        quantity: 5
      };

      expect(service.countCalculateDisplayValue(lineItem)).toBe(15);
    });

    it('should return quantity for measure type count', () => {
      const lineItem = {
        assemblyType: 0,
        measureType: ItemMeasureType.Count,
        quantity: 20
      };

      expect(service.countCalculateDisplayValue(lineItem)).toBe(20);
    });

    it('should return null for other cases', () => {
      const lineItem = {
        assemblyType: AssemblyType.Length,
        measureType: ItemMeasureType.Length,
        quantity: 25
      };

      expect(service.countCalculateDisplayValue(lineItem)).toBeNull();
    });
  });

  describe('lengthCalculateDisplayValue', () => {
    it('should return assemblyLength for AssemblyType.Length', () => {
      const lineItem = {
        assemblyType: AssemblyType.Length,
        assemblyLength: 10,
        quantity: 5
      };

      expect(service.lengthCalculateDisplayValue(lineItem)).toBe(10);
    });

    it('should return assemblyLength for AssemblyType.LengthAndCount', () => {
      const lineItem = {
        assemblyType: AssemblyType.LengthAndCount,
        assemblyLength: 15,
        quantity: 5
      };

      expect(service.lengthCalculateDisplayValue(lineItem)).toBe(15);
    });

    it('should return quantity for measure type length', () => {
      const lineItem = {
        assemblyType: 0,
        measureType: ItemMeasureType.Length,
        quantity: 20
      };

      expect(service.lengthCalculateDisplayValue(lineItem)).toBe(20);
    });

    it('should return null for other cases', () => {
      const lineItem = {
        assemblyType: AssemblyType.Count,
        measureType: ItemMeasureType.Count,
        quantity: 25
      };

      expect(service.lengthCalculateDisplayValue(lineItem)).toBeNull();
    });
  });
});
