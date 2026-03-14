import { inject, Injectable } from '@angular/core';
import { Workbook } from 'exceljs';
import { exportDataGrid } from 'devextreme/excel_exporter';
import saveAs from 'file-saver';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { featureScopeName } from '../transloco.scope';
import dxDataGrid from 'devextreme/ui/data_grid';

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownExportService {
  private readonly transloco = inject(TranslocoService);
  private readonly toastService = inject(MepToastService);

  async exportGrid({
    gridInstance,
    estimateName,
    bidBreakdownName,
    currencySymbol,
  }: {
    gridInstance: dxDataGrid;
    estimateName: string;
    bidBreakdownName: string;
    currencySymbol?: string;
  }) {
    const now = new Date();
    // Format: YYYY-MM-DD-HH-mm
    const pad = (n: number) => n.toString().padStart(2, '0');
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}-${pad(now.getMinutes())}`;
    const filename = `${estimateName} - ${bidBreakdownName} ${dateStr}.xlsx`;

    const workbook = new Workbook();    
    try {
      const worksheet = workbook.addWorksheet();
      await exportDataGrid({
        component: gridInstance,
        worksheet,
        selectedRowsOnly: false,
        customizeCell: ({ gridCell, excelCell }) => {
          if (gridCell.rowType === 'header' && gridCell.column?.headerCellTemplate === 'currencyHeaderCell' && currencySymbol) {
            excelCell.value = `${gridCell.column.caption} (${currencySymbol})`;
          }
        },
      });
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer], { type: 'application/octet-stream' }), filename);
    } catch (e) {
      this.toastService.error(this.transloco.translate(`${featureScopeName}.export.failed`));
    }
  }
}
