import { TestBed } from '@angular/core/testing';
import { TranslocoConfig, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';
import { BidBreakdownExportService } from './bid-breakdown-export.service';
import { Workbook } from 'exceljs';
import { exportDataGrid } from 'devextreme/excel_exporter';
import saveAs from 'file-saver';
import dxDataGrid from 'devextreme/ui/data_grid';
import * as ExcelJS from 'exceljs';

// Mock external dependencies
jest.mock('exceljs', () => ({
  Workbook: jest.fn(),
}));
jest.mock('devextreme/excel_exporter', () => ({
  exportDataGrid: jest.fn(),
}));
jest.mock('file-saver', () => ({
  default: jest.fn(),
}));

describe('BidBreakdownExportService', () => {
  let service: BidBreakdownExportService;
  let mockTranslocoService: TranslocoService;
  let mockToastService: MepToastService;
  let mockWorkbook: jest.Mocked<Workbook>;
  let mockWorksheet: jest.Mocked<ExcelJS.Worksheet>;
  let mockGridInstance: jest.Mocked<dxDataGrid>;

  beforeEach(() => {
    mockWorksheet = {
      name: 'Bid Breakdown Sheet',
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
      });

      expect(mockToastService.error).toHaveBeenCalledWith('Failed to download the bid breakdown');
    });

    it('should not call saveAs if export fails early', async () => {
      (exportDataGrid as jest.Mock).mockRejectedValue(new Error('Export failed'));

      await service.exportGrid({
        gridInstance: mockGridInstance,
        estimateName: 'Test',
        bidBreakdownName: 'Test',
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
      });

      expect(translateSpy).toHaveBeenCalledWith(expect.stringContaining('export.failed'));
    });

    it('should handle concurrent export requests', async () => {
      const promise1 = service.exportGrid({
        gridInstance: mockGridInstance,
        estimateName: 'Estimate 1',
        bidBreakdownName: 'Breakdown 1',
      });

      const promise2 = service.exportGrid({
        gridInstance: mockGridInstance,
        estimateName: 'Estimate 2',
        bidBreakdownName: 'Breakdown 2',
      });

      await Promise.all([promise1, promise2]);

      expect(exportDataGrid).toHaveBeenCalledTimes(2);
      expect(saveAs).toHaveBeenCalledTimes(2);
    });

    describe('customizeCell', () => {
      beforeEach(() => {
        (Workbook as jest.Mock).mockImplementation(() => mockWorkbook);
      });

      it('should pass customizeCell function to exportDataGrid', async () => {
        await service.exportGrid({
          gridInstance: mockGridInstance,
          estimateName: 'Test',
          bidBreakdownName: 'Test',
          currencySymbol: '$',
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
        });

        const { customizeCell } = (exportDataGrid as jest.Mock).mock.calls[0][0];
        const excelCell = { value: 'original' };
        customizeCell({
          gridCell: { rowType: 'header', column: undefined },
          excelCell,
        });

        expect(excelCell.value).toBe('original');
      });
    });
  });
});
