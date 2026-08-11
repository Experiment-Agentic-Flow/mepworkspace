import { TestBed } from '@angular/core/testing';
import { TranslocoConfig, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';
import { BidBreakdownExportService } from './bid-breakdown-export.service';
import { Workbook } from 'exceljs';
import { exportDataGrid } from 'devextreme/excel_exporter';
import saveAs from 'file-saver';
import dxDataGrid from 'devextreme/ui/data_grid';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import * as ExcelJS from 'exceljs';
import { BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';

// Mock external dependencies
jest.mock('exceljs', () => ({
  Workbook: jest.fn(),
}));
jest.mock('devextreme/excel_exporter', () => ({
  exportDataGrid: jest.fn(),
}));
jest.mock('file-saver', () => ({
  __esModule: true,
  default: jest.fn(),
}));

describe('BidBreakdownExportService', () => {
  let service: BidBreakdownExportService;
  let mockTranslocoService: TranslocoService;
  let mockToastService: MepToastService;
  let mockWorkbook: jest.Mocked<Workbook>;
  let mockWorksheet: jest.Mocked<ExcelJS.Worksheet>;
  let mockGridInstance: jest.Mocked<dxDataGrid>;

  const mockColumns: MEPColumnOptions[] = [
    { dataField: 'description', dataType: 'string', cellTemplate: 'defaultCell' },
    { dataField: 'total', dataType: 'number', cellTemplate: 'precisionTwoCell' },
    { dataField: 'totalLaborHrs', dataType: 'number', cellTemplate: 'precisionThreeCell' },
    {
      dataField: 'materialCost',
      dataType: 'number',
      cellTemplate: 'precisionTwoCell',
      headerCellTemplate: 'currencyHeaderCell',
    },
  ] as MEPColumnOptions[];

  beforeEach(() => {
    mockWorksheet = {
      name: 'Bid Breakdown Sheet',
      spliceRows: jest.fn(),
    } as jest.Mocked<ExcelJS.Worksheet>;

    mockWorkbook = {
      addWorksheet: jest.fn().mockReturnValue(mockWorksheet),
      xlsx: {
        writeBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(8)),
      },
    } as unknown as jest.Mocked<Workbook>;

    (Workbook as jest.Mock).mockImplementation(() => mockWorkbook);

    mockTranslocoService = MockService(TranslocoService);

    mockToastService = MockService(MepToastService, {
      error: jest.fn(),
    });
    mockGridInstance = {} as jest.Mocked<dxDataGrid>;
    (exportDataGrid as jest.Mock).mockResolvedValue(undefined);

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
        BidBreakdownExportService,
        { provide: TranslocoService, useValue: mockTranslocoService },
        { provide: MepToastService, useValue: mockToastService },
      ],
    });

    service = TestBed.inject(BidBreakdownExportService);

    // Reset mocks before each test
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('exportGrid', () => {
    it('should successfully export grid data to Excel file', async () => {
      const estimateName = 'Test Estimate';
      const bidBreakdownName = 'Test Bid Breakdown';

      await service.exportGrid({
        gridInstance: mockGridInstance,
        estimateName,
        bidBreakdownName,
        columns: mockColumns,
      });

      // Verify workbook and worksheet creation
      expect(Workbook).toHaveBeenCalled();
      expect(mockWorkbook.addWorksheet).toHaveBeenCalled();

      // Verify exportDataGrid was called with correct parameters
      expect(exportDataGrid).toHaveBeenCalledWith(
        expect.objectContaining({
          component: mockGridInstance,
          worksheet: mockWorksheet,
          selectedRowsOnly: false,
        })
      );

      // Verify file was saved
      expect(mockWorkbook.xlsx.writeBuffer).toHaveBeenCalled();
      const blobArg = (saveAs as jest.Mock).mock.calls[0][0];
      const filenameArg = (saveAs as jest.Mock).mock.calls[0][1];

      expect(blobArg).toBeInstanceOf(Blob);
      expect(blobArg.type).toBe('application/octet-stream');
      expect(filenameArg).toContain(`${estimateName} - ${bidBreakdownName}`);

      // Verify no error toast was shown
      expect(mockToastService.error).not.toHaveBeenCalled();
    });

    it('should generate filename with correct format including timestamp', async () => {
      const estimateName = 'My Estimate';
      const bidBreakdownName = 'My Breakdown';
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-03-03T14:30:00'));

      await service.exportGrid({
        gridInstance: mockGridInstance,
        estimateName,
        bidBreakdownName,
        columns: mockColumns,
      });

      const filenameArg = (saveAs as jest.Mock).mock.calls[0][1];
      expect(filenameArg).toBe('My Estimate - My Breakdown 2026-03-03-14-30.xlsx');
    });

    it('should pad single-digit date components with leading zeros', async () => {
      const estimateName = 'Estimate';
      const bidBreakdownName = 'Breakdown';
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2026, 0, 5, 8, 5));

      await service.exportGrid({
        gridInstance: mockGridInstance,
        estimateName,
        bidBreakdownName,
        columns: mockColumns,
      });

      const filenameArg = (saveAs as jest.Mock).mock.calls[0][1];
      expect(filenameArg).toBe('Estimate - Breakdown 2026-01-05-08-05.xlsx');
    });

    it('should handle empty estimate and breakdown names', async () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2026-03-03T14:30:00'));
      await service.exportGrid({
        gridInstance: mockGridInstance,
        estimateName: '',
        bidBreakdownName: '',
        columns: mockColumns,
      });

      const filenameArg = (saveAs as jest.Mock).mock.calls[0][1];
      expect(filenameArg).toBe(' -  2026-03-03-14-30.xlsx');
    });

    it('should show error toast when export fails', async () => {
      jest.spyOn(mockTranslocoService, 'translate').mockReturnValue('Failed to download the bid breakdown');
      const exportError = new Error('Export failed');
      (exportDataGrid as jest.Mock).mockRejectedValue(exportError);

      await service.exportGrid({
        gridInstance: mockGridInstance,
        estimateName: 'Test Estimate',
        bidBreakdownName: 'Test Breakdown',
        columns: mockColumns,
      });

      expect(mockToastService.error).toHaveBeenCalledWith('Failed to download the bid breakdown');
    });

    it('should show error toast when workbook write fails', async () => {
      jest.spyOn(mockTranslocoService, 'translate').mockReturnValue('Failed to download the bid breakdown');
      mockWorkbook.xlsx.writeBuffer = jest.fn().mockRejectedValue(new Error('Write failed'));

      await service.exportGrid({
        gridInstance: mockGridInstance,
        estimateName: 'Test Estimate',
        bidBreakdownName: 'Test Breakdown',
        columns: mockColumns,
      });

      expect(mockToastService.error).toHaveBeenCalledWith('Failed to download the bid breakdown');
    });

    it('should show error toast when saveAs fails', async () => {
      (saveAs as jest.Mock).mockImplementation(() => {
        throw new Error('Save failed');
      });
      jest.spyOn(mockTranslocoService, 'translate').mockReturnValue('Failed to download the bid breakdown');

      await service.exportGrid({
        gridInstance: mockGridInstance,
        estimateName: 'Test Estimate',
        bidBreakdownName: 'Test Breakdown',
        columns: mockColumns,
      });

      expect(mockToastService.error).toHaveBeenCalledWith('Failed to download the bid breakdown');
    });

    it('should not call saveAs if export fails early', async () => {
      (exportDataGrid as jest.Mock).mockRejectedValue(new Error('Export failed'));

      await service.exportGrid({
        gridInstance: mockGridInstance,
        estimateName: 'Test',
        bidBreakdownName: 'Test',
        columns: mockColumns,
      });

      expect(saveAs).not.toHaveBeenCalled();
    });

    it('should translate error message using transloco service', async () => {
      (exportDataGrid as jest.Mock).mockRejectedValue(new Error('Export failed'));
      const translateSpy = jest.spyOn(mockTranslocoService, 'translate');

      await service.exportGrid({
        gridInstance: mockGridInstance,
        estimateName: 'Test',
        bidBreakdownName: 'Test',
        columns: mockColumns,
      });

      expect(translateSpy).toHaveBeenCalledWith(expect.stringContaining('export.failed'));
    });

    it('should handle concurrent export requests', async () => {
      const promise1 = service.exportGrid({
        gridInstance: mockGridInstance,
        estimateName: 'Estimate 1',
        bidBreakdownName: 'Breakdown 1',
        columns: mockColumns,
      });

      const promise2 = service.exportGrid({
        gridInstance: mockGridInstance,
        estimateName: 'Estimate 2',
        bidBreakdownName: 'Breakdown 2',
        columns: mockColumns,
      });

      await Promise.all([promise1, promise2]);

      expect(exportDataGrid).toHaveBeenCalledTimes(2);
      expect(saveAs).toHaveBeenCalledTimes(2);
    });

    describe('customizeCell', () => {
      beforeEach(() => {
        (Workbook as jest.Mock).mockImplementation(() => mockWorkbook);
      });

      it('should export total footer values using valueText', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          columns: mockColumns,
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];
        const excelCell = { value: '' };
        customizeCell({
          gridCell: { rowType: 'totalFooter', valueText: '123.45' },
          excelCell,
        });

        expect(excelCell.value).toBe('123.45');
      });

      it('should format total footer money columns with thousand separator format', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          columns: mockColumns,
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];
        const excelCell = { value: '', numFmt: '' } as { value: string | number; numFmt: string };
        customizeCell({
          gridCell: { rowType: 'totalFooter', value: 1234.56, column: { dataField: 'total' } },
          excelCell,
        });

        expect(excelCell.value).toBe(1234.56);
        expect(excelCell.numFmt).toBe('#,##0.00');
      });

      it('should format total footer columns with currency symbol and thousand separator when currencySymbol is provided', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          currencySymbol: '£',
          columns: mockColumns,
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];
        const excelCell = { value: '', numFmt: '' } as { value: string | number; numFmt: string };
        customizeCell({
          gridCell: { rowType: 'totalFooter', value: 1234.56, column: { dataField: 'materialCost' } },
          excelCell,
        });

        expect(excelCell.value).toBe(1234.56);
        expect(excelCell.numFmt).toBe('"£"#,##0.00');
      });

      it('should format total footer hours columns with thousand separator and three decimals', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          columns: mockColumns,
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];
        const excelCell = { value: '', numFmt: '' } as { value: string | number; numFmt: string };
        customizeCell({
          gridCell: { rowType: 'totalFooter', value: 42.5, column: { dataField: 'totalLaborHrs' } },
          excelCell,
        });

        expect(excelCell.value).toBe(42.5);
        expect(excelCell.numFmt).toBe('#,##0.000');
      });

      it('should call transloco.translate with the correct key for each of the 3 summary label rows', async () => {
        const translateSpy = jest.spyOn(mockTranslocoService, 'translate');

        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          columns: mockColumns,
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];

        customizeCell({
          gridCell: { rowType: 'totalFooter', totalSummaryItemName: 'totalsLabel' },
          excelCell: { value: '' },
        });
        expect(translateSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownGrid.totals.totals');

        customizeCell({
          gridCell: { rowType: 'totalFooter', totalSummaryItemName: 'revisedTotalsLabel' },
          excelCell: { value: '' },
        });
        expect(translateSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownGrid.totals.revisedTotals');

        customizeCell({
          gridCell: { rowType: 'totalFooter', totalSummaryItem: { name: 'remainderLabel' } },
          excelCell: { value: '' },
        });
        expect(translateSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownGrid.totals.remainder');

        customizeCell({
          gridCell: { rowType: 'totalFooter', totalSummaryItemName: 'finalPriceLabel' },
          excelCell: { value: '' },
        });
        expect(translateSpy).toHaveBeenCalledWith('bidBreakdownFeature.bidBreakdownGrid.totals.finalPrice');
      });

      it('should not set numFmt when total footer value is a string', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          columns: mockColumns,
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];
        const excelCell = { value: '' } as { value: string | number; numFmt?: string };
        customizeCell({
          gridCell: { rowType: 'totalFooter', valueText: 'N/A' },
          excelCell,
        });

        expect(excelCell.value).toBe('N/A');
        expect(excelCell.numFmt).toBeUndefined();
      });

      it('should default to empty string when totalFooter has no valueText and no value', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          columns: mockColumns,
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];
        const excelCell = { value: 'original' } as { value: string | number; numFmt?: string };
        customizeCell({
          gridCell: { rowType: 'totalFooter' },
          excelCell,
        });

        expect(excelCell.value).toBe('');
        expect(excelCell.numFmt).toBeUndefined();
      });

      it('should pass customizeCell function to exportDataGrid', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          currencySymbol: '$',
          columns: mockColumns,
        });

        const callArgs = (exportDataGrid as jest.Mock).mock.calls[0][0];
        expect(callArgs.customizeCell).toBeInstanceOf(Function);
      });

      it('should set excelCell.value with currency symbol for currency header cells', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          currencySymbol: '$',
          columns: mockColumns,
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];
        const excelCell = { value: 'Amount' };
        customizeCell({
          gridCell: { rowType: 'header', column: { headerCellTemplate: 'currencyHeaderCell', caption: 'Amount' } },
          excelCell,
        });

        expect(excelCell.value).toBe('Amount ($)');
      });

      it('should not update excelCell.value when currencySymbol is not provided', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          columns: mockColumns,
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];
        const excelCell = { value: 'Amount' };
        customizeCell({
          gridCell: { rowType: 'header', column: { headerCellTemplate: 'currencyHeaderCell', caption: 'Amount' } },
          excelCell,
        });

        expect(excelCell.value).toBe('Amount');
      });

      it('should not update excelCell.value when rowType is not header', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          currencySymbol: '$',
          columns: mockColumns,
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];
        const excelCell = { value: 'original' };
        customizeCell({
          gridCell: { rowType: 'data', column: { headerCellTemplate: 'currencyHeaderCell', caption: 'Amount' } },
          excelCell,
        });

        expect(excelCell.value).toBe('original');
      });

      it('should not update excelCell.value when headerCellTemplate is not currencyHeaderCell', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          currencySymbol: '$',
          columns: mockColumns,
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];
        const excelCell = { value: 'original' };
        customizeCell({
          gridCell: { rowType: 'header', column: { headerCellTemplate: 'otherTemplate', caption: 'Amount' } },
          excelCell,
        });

        expect(excelCell.value).toBe('original');
      });

      it('should not update excelCell.value when column is undefined', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          currencySymbol: '$',
          columns: mockColumns,
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];
        const excelCell = { value: 'original' };
        customizeCell({
          gridCell: { rowType: 'header', column: undefined },
          excelCell,
        });

        expect(excelCell.value).toBe('original');
      });

      it('should skip customization when gridCell is null', async () => {
        (exportDataGrid as jest.Mock).mockImplementation(async ({ customizeCell }) => {
          customizeCell({ gridCell: null, excelCell: { value: 'unchanged' } });
        });

        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          columns: mockColumns,
        });

        expect(mockWorkbook.xlsx.writeBuffer).toHaveBeenCalled();
      });

      it('should skip customization when excelCell is null', async () => {
        (exportDataGrid as jest.Mock).mockImplementation(async ({ customizeCell }) => {
          customizeCell({ gridCell: { rowType: 'data' }, excelCell: null });
        });

        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          columns: mockColumns,
        });

        expect(mockWorkbook.xlsx.writeBuffer).toHaveBeenCalled();
      });

      it('should not apply numFmt for data row when dataField is undefined', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          columns: mockColumns,
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];
        const excelCell = { value: 100 } as { value: number; numFmt?: string };
        customizeCell({
          gridCell: { rowType: 'data', column: { dataField: undefined } },
          excelCell,
        });

        expect(excelCell.numFmt).toBeUndefined();
      });

      it('should skip columns without dataField when building numFmt map', async () => {
        const columnsWithMissing = [
          { dataType: 'number', cellTemplate: 'precisionTwoCell' },
          { dataField: 'total', dataType: 'number' },
          { dataField: 'laborHrs', dataType: 'number', cellTemplate: 'precisionThreeCell' },
        ] as MEPColumnOptions[];

        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          columns: columnsWithMissing,
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];

        const excelCellTotal = { value: 100 } as { value: number; numFmt?: string };
        customizeCell({
          gridCell: { rowType: 'totalFooter', value: 100, column: { dataField: 'total' } },
          excelCell: excelCellTotal,
        });
        expect(excelCellTotal.numFmt).toBeUndefined();

        const excelCellHrs = { value: 42.5 } as { value: number; numFmt?: string };
        customizeCell({
          gridCell: { rowType: 'totalFooter', value: 42.5, column: { dataField: 'laborHrs' } },
          excelCell: excelCellHrs,
        });
        expect(excelCellHrs.numFmt).toBe('#,##0.000');
      });
    });

    describe('summary footer spacing', () => {
      beforeEach(() => {
        (Workbook as jest.Mock).mockImplementation(() => mockWorkbook);
      });

      it('should insert one empty row before the first totalFooter row', async () => {
        (exportDataGrid as jest.Mock).mockImplementation(async ({ customizeCell }) => {
          customizeCell({ gridCell: { rowType: 'data' }, excelCell: { row: 2 } });
          customizeCell({ gridCell: { rowType: 'totalFooter' }, excelCell: { row: 5 } });
          customizeCell({ gridCell: { rowType: 'totalFooter' }, excelCell: { row: 6 } });
        });

        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          columns: mockColumns,
        });

        expect(mockWorksheet.spliceRows).toHaveBeenCalledWith(5, 0, []);
      });

      it('should not insert empty rows when there are no totalFooter rows', async () => {
        (exportDataGrid as jest.Mock).mockImplementation(async ({ customizeCell }) => {
          customizeCell({ gridCell: { rowType: 'data' }, excelCell: { row: 2 } });
        });

        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          columns: mockColumns,
        });

        expect(mockWorksheet.spliceRows).not.toHaveBeenCalled();
      });
    });

    describe('hierarchical export (allHierarchyData)', () => {
      interface CellMock {
        value?: unknown;
        numFmt?: string;
        alignment?: { indent: number; wrapText: boolean };
      }
      interface RowMock {
        values: unknown;
        font?: { bold: boolean };
        outlineLevel?: number;
        getCell: (n: number) => CellMock;
        cells: Map<number, CellMock>;
      }
      type VisibleCol = { dataField?: string; caption?: string; headerCellTemplate?: string; type?: string };

      let createdRows: RowMock[];

      const makeRow = (values: unknown): RowMock => {
        const cells = new Map<number, CellMock>();
        return {
          values,
          getCell(n: number): CellMock {
            let cell = cells.get(n);
            if (!cell) {
              cell = {};
              cells.set(n, cell);
            }
            return cell;
          },
          cells,
        };
      };

      const visibleColumns: VisibleCol[] = [
        { dataField: 'description', caption: 'Description' },
        { dataField: 'materialCost', caption: 'Material', headerCellTemplate: 'currencyHeaderCell' },
        { dataField: 'totalLaborHrs' },
        { dataField: 'quantity', caption: 'Qty' },
        { type: 'selection' },
        { type: 'detailExpand' },
        { caption: 'Ghost' },
      ];

      // Root A (parentId null) has one child; Root B uses parentId undefined to exercise the
      // `parentId ?? null` fallback. Child A1 omits `quantity` to exercise the empty-string default.
      const hierarchyData = [
        { id: '1', parentId: null, description: 'Root A', materialCost: 100, totalLaborHrs: 5, quantity: 2 },
        { id: '2', parentId: '1', description: 'Child A1', materialCost: 50, totalLaborHrs: 2 },
        { id: '3', parentId: undefined, description: 'Root B', materialCost: 0, totalLaborHrs: 0, quantity: 0 },
      ] as unknown as BidBreakdownView[];

      beforeEach(() => {
        createdRows = [];
        mockWorksheet.addRow = jest.fn((values: unknown) => {
          const row = makeRow(values);
          createdRows.push(row);
          return row;
        }) as unknown as ExcelJS.Worksheet['addRow'];
        mockGridInstance.getVisibleColumns = jest
          .fn()
          .mockReturnValue(visibleColumns) as unknown as dxDataGrid['getVisibleColumns'];
        (Workbook as jest.Mock).mockImplementation(() => mockWorkbook);
      });

      it('should export the full hierarchy without calling exportDataGrid', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Estimate',
          bidBreakdownName: 'Breakdown',
          currencySymbol: '$',
          columns: mockColumns,
          allHierarchyData: hierarchyData,
        });

        expect(exportDataGrid).not.toHaveBeenCalled();
        expect(mockWorkbook.addWorksheet).toHaveBeenCalled();
        expect(saveAs).toHaveBeenCalled();
        // header row + 3 data rows
        expect(mockWorksheet.addRow).toHaveBeenCalledTimes(4);
      });

      it('should build a bold header row with filtered columns and currency symbol', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Estimate',
          bidBreakdownName: 'Breakdown',
          currencySymbol: '$',
          columns: mockColumns,
          allHierarchyData: hierarchyData,
        });

        const headerRow = createdRows[0];
        expect(headerRow.font).toEqual({ bold: true });
        // selection, detailExpand and dataField-less columns are filtered out;
        // `totalLaborHrs` has no caption so it falls back to its dataField.
        expect(headerRow.values).toEqual(['Description', 'Material ($)', 'totalLaborHrs', 'Qty']);
      });

      it('should use plain caption for a currency header column when no currency symbol is provided', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Estimate',
          bidBreakdownName: 'Breakdown',
          columns: mockColumns,
          allHierarchyData: hierarchyData,
        });

        expect(createdRows[0].values).toEqual(['Description', 'Material', 'totalLaborHrs', 'Qty']);
      });

      it('should write data row values depth-first and default missing fields to empty string', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Estimate',
          bidBreakdownName: 'Breakdown',
          currencySymbol: '$',
          columns: mockColumns,
          allHierarchyData: hierarchyData,
        });

        // createdRows: [0] header, [1] Root A, [2] Child A1, [3] Root B
        expect(createdRows[1].values).toEqual(['Root A', 100, 5, 2]);
        expect(createdRows[2].values).toEqual(['Child A1', 50, 2, '']);
        expect(createdRows[3].values).toEqual(['Root B', 0, 0, 0]);
      });

      it('should apply an outline level to child rows only', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Estimate',
          bidBreakdownName: 'Breakdown',
          currencySymbol: '$',
          columns: mockColumns,
          allHierarchyData: hierarchyData,
        });

        expect(createdRows[1].outlineLevel).toBeUndefined();
        expect(createdRows[2].outlineLevel).toBe(1);
        expect(createdRows[3].outlineLevel).toBeUndefined();
      });

      it('should indent the description cell proportional to depth', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Estimate',
          bidBreakdownName: 'Breakdown',
          currencySymbol: '$',
          columns: mockColumns,
          allHierarchyData: hierarchyData,
        });

        // description is the first visible column -> excel cell index 1
        expect(createdRows[1].getCell(1).alignment).toEqual({ indent: 0, wrapText: false });
        expect(createdRows[2].getCell(1).alignment).toEqual({ indent: 2, wrapText: false });
      });

      it('should apply number formats to formatted columns only', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Estimate',
          bidBreakdownName: 'Breakdown',
          currencySymbol: '$',
          columns: mockColumns,
          allHierarchyData: hierarchyData,
        });

        const rootA = createdRows[1];
        expect(rootA.getCell(2).numFmt).toBe('"$"#,##0.00'); // materialCost (currency)
        expect(rootA.getCell(3).numFmt).toBe('#,##0.000'); // totalLaborHrs
        expect(rootA.getCell(4).numFmt).toBeUndefined(); // quantity (no format)
        expect(rootA.getCell(1).numFmt).toBeUndefined(); // description (no format)
      });

      it('should not indent any cell when there is no description column', async () => {
        (mockGridInstance.getVisibleColumns as jest.Mock).mockReturnValue([
          { dataField: 'materialCost', caption: 'Material' },
          { dataField: 'quantity', caption: 'Qty' },
        ] as VisibleCol[]);

        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Estimate',
          bidBreakdownName: 'Breakdown',
          currencySymbol: '$',
          columns: mockColumns,
          allHierarchyData: hierarchyData,
        });

        expect(saveAs).toHaveBeenCalled();
        createdRows.slice(1).forEach((row) => {
          row.cells.forEach((cell) => expect(cell.alignment).toBeUndefined());
        });
      });

      it('should fall back to the DevExtreme grid export when allHierarchyData is an empty array', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Estimate',
          bidBreakdownName: 'Breakdown',
          columns: mockColumns,
          allHierarchyData: [],
        });

        expect(exportDataGrid).toHaveBeenCalled();
        expect(mockWorksheet.addRow).not.toHaveBeenCalled();
      });
    });
  });
});
