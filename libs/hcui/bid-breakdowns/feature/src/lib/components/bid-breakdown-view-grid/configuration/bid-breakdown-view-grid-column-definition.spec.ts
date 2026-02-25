import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { BidBreakdownViewGridColumnDefinition } from './bid-breakdown-view-grid-column-definition';

describe('BidBreakdownViewGridColumnDefinition', () => {
  let service: BidBreakdownViewGridColumnDefinition;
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
      providers: [BidBreakdownViewGridColumnDefinition, { provide: TranslocoService, useValue: mockTranslocoService }],
    });

    service = TestBed.inject(BidBreakdownViewGridColumnDefinition);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getColumns', () => {
    it('should return all 31 columns', () => {
      const columns = service.getColumns();
      expect(columns).toHaveLength(31);
    });

    it('should have correct translation keys for all columns', () => {
      service.getColumns();

      const expectedKeys = [
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.description',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.total',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.totalQty',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.quantity',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.totalMaterialLabor',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.material',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.totalLaborHrs',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.totalLabor',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.labor',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.laborHrs',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.laborFact',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.laborFactHrs',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.indLabor',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.indLaborHrs',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.equipment',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.genExp',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.subContractors',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.quotes',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.adjustments',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.overhead',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.markup',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.materialQty',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.totalLaborQty',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.totalMaterialLaborQty',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.equipmentQty',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.genExpQty',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.subContractorsQty',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.quotesQty',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.overheadQty',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.markupQty',
        'bidBreakdownFeature.bidBreakdownViewGrid.columns.adjustmentsQty',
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
    });
  });

  describe('currency columns', () => {
    const currencyColumns = [
      'total',
      'totalPerQty',
      'totalMaterialAndLabor',
      'material',
      'totalLabor',
      'labor',
      'laborFact',
      'indLabor',
      'equipment',
      'genExp',
      'subcontractors',
      'quotes',
      'adjustments',
      'overhead',
      'markup',
      'materialPerQty',
      'totalLaborPerQty',
      'totalMaterialAndLaborPerQty',
      'equipmentPerQty',
      'genExpPerQty',
      'subcontractorsPerQty',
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
        'total',
        'totalPerQty',
        'quantity',
        'totalMaterialAndLabor',
        'material',
        'totalLaborHrs',
        'totalLabor',
        'labor',
        'laborHrs',
        'laborFact',
        'laborFactHrs',
        'indLabor',
        'indLaborHrs',
        'equipment',
        'genExp',
        'subcontractors',
        'quotes',
        'adjustments',
        'overhead',
        'markup',
        'materialPerQty',
        'totalLaborPerQty',
        'totalMaterialAndLaborPerQty',
        'equipmentPerQty',
        'genExpPerQty',
        'subcontractorsPerQty',
        'quotesPerQty',
        'overheadPerQty',
        'markupPerQty',
        'adjustmentsPerQty',
      ];

      columns.forEach((col, index) => {
        expect(col.dataField).toBe(expectedOrder[index]);
      });
    });
  });
});
