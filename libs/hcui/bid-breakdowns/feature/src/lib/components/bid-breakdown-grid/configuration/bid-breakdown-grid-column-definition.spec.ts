import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { BidBreakdownGridColumnDefinition } from './bid-breakdown-grid-column-definition';

describe('BidBreakdownGridColumnDefinition', () => {
  let service: BidBreakdownGridColumnDefinition;
  let mockTranslocoService: TranslocoService;

  beforeEach(() => {
    mockTranslocoService = MockService(TranslocoService);
    spyOnAllFunctions(mockTranslocoService);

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
      providers: [BidBreakdownGridColumnDefinition, { provide: TranslocoService, useValue: mockTranslocoService }],
    });

    service = TestBed.inject(BidBreakdownGridColumnDefinition);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getColumns', () => {
    it('should return all 30 columns', () => {
      const columns = service.getColumns();
      expect(columns).toHaveLength(30);
    });

    it('should have correct translation keys for all columns', () => {
      service.getColumns();

      const expectedKeys = [
        'bidBreakdownFeature.bidBreakdownGrid.columns.description',
        'bidBreakdownFeature.bidBreakdownGrid.columns.total',
        'bidBreakdownFeature.bidBreakdownGrid.columns.totalQty',
        'bidBreakdownFeature.bidBreakdownGrid.columns.quantity',
        'bidBreakdownFeature.bidBreakdownGrid.columns.material',
        'bidBreakdownFeature.bidBreakdownGrid.columns.totalLaborHrs',
        'bidBreakdownFeature.bidBreakdownGrid.columns.totalLabor',
        'bidBreakdownFeature.bidBreakdownGrid.columns.labor',
        'bidBreakdownFeature.bidBreakdownGrid.columns.laborHrs',
        'bidBreakdownFeature.bidBreakdownGrid.columns.laborFact',
        'bidBreakdownFeature.bidBreakdownGrid.columns.laborFactHrs',
        'bidBreakdownFeature.bidBreakdownGrid.columns.indLabor',
        'bidBreakdownFeature.bidBreakdownGrid.columns.indLaborHrs',
        'bidBreakdownFeature.bidBreakdownGrid.columns.equipment',
        'bidBreakdownFeature.bidBreakdownGrid.columns.genExp',
        'bidBreakdownFeature.bidBreakdownGrid.columns.subContractors',
        'bidBreakdownFeature.bidBreakdownGrid.columns.quotes',
        'bidBreakdownFeature.bidBreakdownGrid.columns.adjustments',
        'bidBreakdownFeature.bidBreakdownGrid.columns.overhead',
        'bidBreakdownFeature.bidBreakdownGrid.columns.markup',
        'bidBreakdownFeature.bidBreakdownGrid.columns.materialQty',
        'bidBreakdownFeature.bidBreakdownGrid.columns.totalLaborQty',
        'bidBreakdownFeature.bidBreakdownGrid.columns.equipmentQty',
        'bidBreakdownFeature.bidBreakdownGrid.columns.genExpQty',
        'bidBreakdownFeature.bidBreakdownGrid.columns.subContractorsQty',
        'bidBreakdownFeature.bidBreakdownGrid.columns.quotesQty',
        'bidBreakdownFeature.bidBreakdownGrid.columns.overheadQty',
        'bidBreakdownFeature.bidBreakdownGrid.columns.markupQty',
        'bidBreakdownFeature.bidBreakdownGrid.columns.adjustmentsQty',
        'bidBreakdownFeature.bidBreakdownGrid.columns.laborFactPerQty',
      ];

      expectedKeys.forEach((key) => {
        expect(mockTranslocoService.translate).toHaveBeenCalledWith(key);
      });
    });
  });

  describe('description column', () => {
    it('should have correct properties', () => {
      const columns = service.getColumns();
      const descriptionColumn = columns.find((col) => col.dataField === 'description');

      expect(descriptionColumn).toBeDefined();
      expect(descriptionColumn?.dataType).toBe('string');
      expect(descriptionColumn?.allowSorting).toBe(true);
      expect(descriptionColumn?.alignment).toBe('left');
      expect(descriptionColumn?.cellTemplate).toBe('defaultCell');
      expect(descriptionColumn?.headerCellTemplate).toBe('defaultHeaderCell');
      expect(descriptionColumn?.sortingMethod).toBeDefined();
      expect(descriptionColumn?.allowReordering).toBe(false);
      expect(descriptionColumn?.allowHiding).toBe(false);
    });

    it('should sort null/empty values before non-empty values', () => {
      const columns = service.getColumns();
      const descriptionColumn = columns.find((col) => col.dataField === 'description');
      const sorter = descriptionColumn?.sortingMethod as (a: unknown, b: unknown) => number;

      expect(sorter(null, 'A100')).toBe(-1);
      expect(sorter('', 'A100')).toBe(-1);
      expect(sorter(null, undefined)).toBe(0);
      expect(sorter('A100', null)).toBe(1);
    });

    it('should sort alphanumeric strings using numeric and case-insensitive compare', () => {
      const columns = service.getColumns();
      const descriptionColumn = columns.find((col) => col.dataField === 'description');

      const sorter = descriptionColumn?.sortingMethod as (a: unknown, b: unknown) => number;

      expect(sorter('item2', 'item10')).toBeLessThan(0);
      expect(sorter('item10', 'item2')).toBeGreaterThan(0);
      expect(sorter('ABC', 'abc')).toBe(0);
    });

    describe('calculateDisplayValue', () => {
      const INDENT_UNIT = '\u00A0\u00A0\u00A0\u00A0';

      it('should not indent the description at the default level', () => {
        const descriptionColumn = service.getColumns().find((col) => col.dataField === 'description');
        const displayValue = descriptionColumn?.calculateDisplayValue as (rowData: unknown) => string;

        expect(displayValue({ description: 'Assembly' })).toBe('Assembly');
      });

      it('should indent the description by one unit per hierarchy level', () => {
        const levelOneColumn = service.getColumns(1).find((col) => col.dataField === 'description');
        const levelThreeColumn = service.getColumns(3).find((col) => col.dataField === 'description');
        const levelOneDisplayValue = levelOneColumn?.calculateDisplayValue as (rowData: unknown) => string;
        const levelThreeDisplayValue = levelThreeColumn?.calculateDisplayValue as (rowData: unknown) => string;

        expect(levelOneDisplayValue({ description: 'Assembly' })).toBe(`${INDENT_UNIT}Assembly`);
        expect(levelThreeDisplayValue({ description: 'Assembly' })).toBe(`${INDENT_UNIT.repeat(3)}Assembly`);
      });

      it('should treat a missing description as an empty string', () => {
        const levelZeroColumn = service.getColumns(0).find((col) => col.dataField === 'description');
        const levelTwoColumn = service.getColumns(2).find((col) => col.dataField === 'description');
        const levelZeroDisplayValue = levelZeroColumn?.calculateDisplayValue as (rowData: unknown) => string;
        const levelTwoDisplayValue = levelTwoColumn?.calculateDisplayValue as (rowData: unknown) => string;

        expect(levelZeroDisplayValue({})).toBe('');
        expect(levelTwoDisplayValue({})).toBe(INDENT_UNIT.repeat(2));
      });
    });
  });

  describe('currency columns', () => {
    const currencyColumns = [
      'totalCost',
      'totalPerQty',
      'materialCost',
      'totalLaborCost',
      'laborCost',
      'laborFactCost',
      'indLaborCost',
      'equipmentCost',
      'generalExpensesCost',
      'subContractorsCost',
      'quotesCost',
      'adjustmentsCost',
      'overheadCost',
      'markupCost',
      'materialPerQty',
      'totalLaborPerQty',
      'laborFactPerQty',
      'equipmentPerQty',
      'generalExpensesPerQty',
      'subContractorsPerQty',
      'quotesPerQty',
      'overheadPerQty',
      'markupPerQty',
      'adjustmentsPerQty',
    ];

    currencyColumns.forEach((columnName) => {
      describe(`${columnName} column`, () => {
        it('should have correct properties', () => {
          const columns = service.getColumns();
          const column = columns.find((col) => col.dataField === columnName);

          expect(column).toBeDefined();
          expect(column?.dataType).toBe('number');
          expect(column?.allowSorting).toBe(true);
          expect(column?.alignment).toBe('right');
          expect(column?.headerCellTemplate).toBe('currencyHeaderCell');
          expect(column?.cellTemplate).toBe('precisionTwoCell');
        });
      });
    });
  });

  describe('hours columns', () => {
    const hoursColumns = ['totalLaborHrs', 'laborHrs', 'laborFactHrs', 'indLaborHrs'];

    hoursColumns.forEach((columnName) => {
      describe(`${columnName} column`, () => {
        it('should have correct properties', () => {
          const columns = service.getColumns();
          const column = columns.find((col) => col.dataField === columnName);

          expect(column).toBeDefined();
          expect(column?.dataType).toBe('number');
          expect(column?.allowSorting).toBe(true);
          expect(column?.alignment).toBe('right');
          expect(column?.headerCellTemplate).toBe('defaultHeaderCell');
          expect(column?.cellTemplate).toBe('precisionThreeCell');
        });
      });
    });
  });

  describe('quantity column', () => {
    it('should have correct properties', () => {
      const columns = service.getColumns();
      const quantityColumn = columns.find((col) => col.dataField === 'quantity');

      expect(quantityColumn).toBeDefined();
      expect(quantityColumn?.dataType).toBe('number');
      expect(quantityColumn?.allowSorting).toBe(true);
      expect(quantityColumn?.alignment).toBe('right');
      expect(quantityColumn?.cellTemplate).toBe('precisionTwoCell');
      expect(quantityColumn?.headerCellTemplate).toBe('defaultHeaderCell');
    });
  });

  describe('column order', () => {
    it('should have columns in correct order', () => {
      const columns = service.getColumns();
      const expectedOrder = [
        'description',
        'totalCost',
        'totalPerQty',
        'quantity',
        'materialCost',
        'totalLaborHrs',
        'totalLaborCost',
        'laborCost',
        'laborHrs',
        'laborFactCost',
        'laborFactHrs',
        'indLaborCost',
        'indLaborHrs',
        'equipmentCost',
        'generalExpensesCost',
        'subContractorsCost',
        'quotesCost',
        'adjustmentsCost',
        'overheadCost',
        'markupCost',
        'materialPerQty',
        'totalLaborPerQty',
        'equipmentPerQty',
        'generalExpensesPerQty',
        'subContractorsPerQty',
        'quotesPerQty',
        'overheadPerQty',
        'markupPerQty',
        'adjustmentsPerQty',
        'laborFactPerQty',
      ];

      columns.forEach((col, index) => {
        expect(col.dataField).toBe(expectedOrder[index]);
      });
    });
  });
});
