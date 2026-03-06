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
      const column = service.createQuantityColumn(
        'count',
        { templateName: 'countCell', component: {} as any },
        { templateName: 'countEditCell', component: {} as any }
      );

      expect(column.dataField).toBe('count');
      expect(column.dataType).toBe('number');
      expect(column.name).toBe('count');
      expect(column.customCellTemplate).toBeDefined();
      expect(column.customEditCellTemplate).toBeDefined();
      expect(column.allowEditing).toBe(true);
      expect(column.validationRules.length).toBe(2);
      expect(column.allowFiltering).toBe(true);
      expect(column.calculateFilterExpression).toBeDefined();
      expect(column.calculateDisplayValue).toBeDefined();
    });

    it('should create a length column', () => {
      const column = service.createQuantityColumn(
        'length',
        { templateName: 'countCell', component: {} as any },
        { templateName: 'countEditCell', component: {} as any }
      );

      expect(column.dataField).toBe('length');
      expect(column.dataType).toBe('number');
      expect(column.name).toBe('length');
      expect(column.customCellTemplate).toBeDefined();
      expect(column.customEditCellTemplate).toBeDefined();
      expect(column.allowEditing).toBe(true);
      expect(column.validationRules.length).toBe(2);
      expect(column.allowFiltering).toBe(true);
      expect(column.calculateFilterExpression).toBeDefined();
      expect(column.calculateDisplayValue).toBeDefined();
    });

    it('should create a column with custom allowFiltering option', () => {
      const column = service.createQuantityColumn(
        'count',
        { templateName: 'countCell', component: {} as any },
        { templateName: 'countEditCell', component: {} as any },
        false
      );

      expect(column.allowFiltering).toBe(false);
      expect(column.calculateFilterExpression).toBeDefined();
      expect(column.calculateDisplayValue).toBeDefined();
    });

    it('should create a column with custom allowEditing option false, if there is no cellEdit template provided', () => {
      const column = service.createQuantityColumn('length', { templateName: 'countCell', component: {} as any });

      expect(column.dataField).toBe('length');
      expect(column.name).toBe('length');
      expect(column.customCellTemplate).toBeDefined();
      expect(column.customEditCellTemplate).toBeUndefined();
      expect(column.allowEditing).toBe(false);
      expect(column.validationRules.length).toBe(2);
      expect(column.allowFiltering).toBe(true);
      expect(column.calculateFilterExpression).toBeDefined();
      expect(column.calculateDisplayValue).toBeDefined();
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
        quantity: 5,
      };

      expect(service.countCalculateDisplayValue(lineItem)).toBe(10);
    });

    it('should return assemblyCount for AssemblyType.LengthAndCount', () => {
      const lineItem = {
        assemblyType: AssemblyType.LengthAndCount,
        assemblyCount: 15,
        quantity: 5,
      };

      expect(service.countCalculateDisplayValue(lineItem)).toBe(15);
    });

    it('should return quantity for measure type count', () => {
      const lineItem = {
        assemblyType: 0,
        measureType: ItemMeasureType.Count,
        quantity: 20,
      };

      expect(service.countCalculateDisplayValue(lineItem)).toBe(20);
    });

    it('should return null for other cases', () => {
      const lineItem = {
        assemblyType: AssemblyType.Length,
        measureType: ItemMeasureType.Length,
        quantity: 25,
      };

      expect(service.countCalculateDisplayValue(lineItem)).toBeNull();
    });
  });

  describe('lengthCalculateDisplayValue', () => {
    it('should return assemblyLength for AssemblyType.Length', () => {
      const lineItem = {
        assemblyType: AssemblyType.Length,
        assemblyLength: 10,
        quantity: 5,
      };

      expect(service.lengthCalculateDisplayValue(lineItem)).toBe(10);
    });

    it('should return assemblyLength for AssemblyType.LengthAndCount', () => {
      const lineItem = {
        assemblyType: AssemblyType.LengthAndCount,
        assemblyLength: 15,
        quantity: 5,
      };

      expect(service.lengthCalculateDisplayValue(lineItem)).toBe(15);
    });

    it('should return quantity for measure type length', () => {
      const lineItem = {
        assemblyType: 0,
        measureType: ItemMeasureType.Length,
        quantity: 20,
      };

      expect(service.lengthCalculateDisplayValue(lineItem)).toBe(20);
    });

    it('should return null for other cases', () => {
      const lineItem = {
        assemblyType: AssemblyType.Count,
        measureType: ItemMeasureType.Count,
        quantity: 25,
      };

      expect(service.lengthCalculateDisplayValue(lineItem)).toBeNull();
    });
  });

  describe('countFilterExpression', () => {
    [
      {
        filterValue: '10',
        selectedFilterOperation: null,
        expectedQuery: [
          [
            ['quantity', '=', '10'],
            'and',
            ['measureType', '=', 'count'],
            'and',
            ['assemblyType', '<>', 'C'],
            'and',
            ['assemblyType', '<>', 'L'],
            'and',
            ['assemblyType', '<>', 'LnC'],
          ],
          'or',
          [['assemblyCount', '=', '10'], 'and', [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']]],
        ],
      },
      {
        filterValue: '10',
        selectedFilterOperation: undefined,
        expectedQuery: [
          [
            ['quantity', '=', '10'],
            'and',
            ['measureType', '=', 'count'],
            'and',
            ['assemblyType', '<>', 'C'],
            'and',
            ['assemblyType', '<>', 'L'],
            'and',
            ['assemblyType', '<>', 'LnC'],
          ],
          'or',
          [['assemblyCount', '=', '10'], 'and', [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']]],
        ],
      },
      {
        filterValue: ['10', '20'],
        selectedFilterOperation: 'between',
        expectedQuery: [
          [
            ['quantity', '>=', '10'],
            'and',
            ['quantity', '<=', '20'],
            'and',
            ['measureType', '=', 'count'],
            'and',
            ['assemblyType', '<>', 'C'],
            'and',
            ['assemblyType', '<>', 'L'],
            'and',
            ['assemblyType', '<>', 'LnC'],
          ],
          'or',
          [
            ['assemblyCount', '>=', '10'],
            'and',
            ['assemblyCount', '<=', '20'],
            'and',
            [['assemblyType', '=', 'C'], 'or', ['assemblyType', '=', 'LnC']],
          ],
        ],
      },
    ].forEach((testCase) => {
      it('should return the correct query', () => {
        const result = service.countFilterExpression(testCase.filterValue, testCase.selectedFilterOperation);
        expect(result).toEqual(testCase.expectedQuery);
      });
    });
  });

  describe('lengthFilterExpression', () => {
    [
      {
        filterValue: '10',
        selectedFilterOperation: null,
        expectedQuery: [
          [
            ['quantity', '=', '10'],
            'and',
            ['measureType', '=', 'length'],
            'and',
            ['assemblyType', '<>', 'C'],
            'and',
            ['assemblyType', '<>', 'L'],
            'and',
            ['assemblyType', '<>', 'LnC'],
          ],
          'or',
          [['assemblyLength', '=', '10'], 'and', [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']]],
        ],
      },
      {
        filterValue: '10',
        selectedFilterOperation: undefined,
        expectedQuery: [
          [
            ['quantity', '=', '10'],
            'and',
            ['measureType', '=', 'length'],
            'and',
            ['assemblyType', '<>', 'C'],
            'and',
            ['assemblyType', '<>', 'L'],
            'and',
            ['assemblyType', '<>', 'LnC'],
          ],
          'or',
          [['assemblyLength', '=', '10'], 'and', [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']]],
        ],
      },
      {
        filterValue: ['10', '20'],
        selectedFilterOperation: 'between',
        expectedQuery: [
          [
            ['quantity', '>=', '10'],
            'and',
            ['quantity', '<=', '20'],
            'and',
            ['measureType', '=', 'length'],
            'and',
            ['assemblyType', '<>', 'C'],
            'and',
            ['assemblyType', '<>', 'L'],
            'and',
            ['assemblyType', '<>', 'LnC'],
          ],
          'or',
          [
            ['assemblyLength', '>=', '10'],
            'and',
            ['assemblyLength', '<=', '20'],
            'and',
            [['assemblyType', '=', 'L'], 'or', ['assemblyType', '=', 'LnC']],
          ],
        ],
      },
    ].forEach((testCase) => {
      it('should return the correct query', () => {
        const result = service.lengthFilterExpression(testCase.filterValue, testCase.selectedFilterOperation);
        expect(result).toEqual(testCase.expectedQuery);
      });
    });
  });
});
