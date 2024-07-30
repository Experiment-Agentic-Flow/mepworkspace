import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TrimbleContentExplorerGridColumnDefinition } from './trimble-content-explorer-grid-column-definition';

describe('TrimbleContentExplorerGridColumnDefinition', () => {
  let subject: TrimbleContentExplorerGridColumnDefinition;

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
      providers: [TrimbleContentExplorerGridColumnDefinition],
    });

    subject = TestBed.inject(TrimbleContentExplorerGridColumnDefinition);
  });

  const getColumnForTest = (dataField: string) => {
    return subject.getColumns().find((col) => col.dataField === dataField);
  };

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should provide columns with correct data fields', () => {
    const columns = subject.getColumns();
    const expectedDataFields = ['discountMultiplier', 'netPrice', 'customLabor', 'laborUnit'];
    const actualDataFields = columns.map((c) => c.dataField);

    expect(actualDataFields).toEqual(expect.arrayContaining(expectedDataFields));
  });

  describe('DiscountMultiplier', () => {
    const descriptionField = 'discountMultiplier';

    it('should have a translated caption', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.trimbleContentExplorer.gridColumns.discountMultiplier',
        })
      );
    });

    it('should be editable', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.allowEditing).toBeTruthy();
    });

    it('should be default 1 if no discount multiplier in row data', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { laborHours: 10 };
      expect(column.calculateCellValue(rowData)).toBe(1);
    });

    it('should return discount multiplier in row data', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { discountMultiplier: 10 };
      expect(column.calculateCellValue(rowData)).toBe(10);
    });

    it('should return discount multiplier when it is 0', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { discountMultiplier: 0 };
      expect(column.calculateCellValue(rowData)).toBe(0);
    });

    it('should return 1 when discount multiplier is null', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { discountMultiplier: null };
      expect(column.calculateCellValue(rowData)).toBe(1);
    });

    it('should return 1 when discount multiplier is undefined', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { discountMultiplier: undefined };
      expect(column.calculateCellValue(rowData)).toBe(1);
    });
  });

  describe('NetPrice', () => {
    const descriptionField = 'netPrice';

    it('should have a translated caption', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.trimbleContentExplorer.gridColumns.netPrice',
        })
      );
    });

    it('should be editable', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.allowEditing).toBeTruthy();
    });

    it('should return netPrice data if it is present in row data', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { netPrice: 15, unitPrice: 25 };
      expect(column.calculateCellValue(rowData)).toBe(15);
    });

    it('should return netPrice when it is 0', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { netPrice: 0, unitPrice: 200 };
      expect(column.calculateCellValue(rowData)).toBe(0);
    });

    it('should return unitPrice when netPrice is null', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { netPrice: null, unitPrice: 200 };
      expect(column.calculateCellValue(rowData)).toBe(200);
    });

    it('should return unitPrice when netPrice is undefined', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { netPrice: undefined, unitPrice: 200 };
      expect(column.calculateCellValue(rowData)).toBe(200);
    });

    it('should return unitPrice data if netPrice is not present in row data', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { unitPrice: 25 };
      expect(column.calculateCellValue(rowData)).toBe(25);
    });

    it('should have set headerCellTemplate to currencyHeaderCell', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.headerCellTemplate).toEqual('currencyHeaderCell');
    });
  });

  describe('CustomLabor', () => {
    const descriptionField = 'customLabor';

    it('should have a translated caption', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.trimbleContentExplorer.gridColumns.customLabor',
        })
      );
    });

    it('should be editable', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.allowEditing).toBeTruthy();
    });

    it('should be the same value as the data in the Labor column if customLabour does not exist', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { laborHours: 3 };
      expect(column.calculateCellValue(rowData)).toBe(3);
    });

    it('should return customLabour if it exists in the row data', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { customLabor: 30, laborHours: 3 };
      expect(column.calculateCellValue(rowData)).toBe(30);
    });

    it('should show values with 3 decimals', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.cellTemplate).toEqual('precisionThreeCell');
    });

    it('should be number', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.dataType).toEqual('number');
    });

    it('should return customLabour when it is 0', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { customLabor: 0, laborHours: 200 };
      expect(column.calculateCellValue(rowData)).toBe(0);
    });

    it('should return laborHours when customLabour is null', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { customLabor: null, laborHours: 200 };
      expect(column.calculateCellValue(rowData)).toBe(200);
    });

    it('should return laborHours when customLabour is undefined', () => {
      const column = getColumnForTest(descriptionField);
      const rowData = { customLabor: undefined, laborHours: 200 };
      expect(column.calculateCellValue(rowData)).toBe(200);
    });
  });

  describe('LaborUnit', () => {
    const descriptionField = 'laborUnit';

    it('should have a translated caption', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.trimbleContentExplorer.gridColumns.laborUnit',
        })
      );
    });

    it('should not be editable', () => {
      const column = getColumnForTest(descriptionField);
      expect(column.allowEditing).toBeFalsy();
    });
  });
});
