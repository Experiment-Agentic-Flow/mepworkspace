import { Injectable } from '@angular/core';
import { Workbook } from 'exceljs';
import { exportDataGrid } from 'devextreme/excel_exporter';
import saveAs from 'file-saver';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { featureScopeName } from '../transloco.scope';

@Injectable({
  providedIn: 'root',
})
export class BidBreakdownExportService {
  constructor(
    private readonly transloco: TranslocoService,
    private readonly toastService: MepToastService
  ) {}

  async exportGrid({
    gridInstance,
    estimateName,
    bidBreakdownName,
  }: {
    gridInstance: any;
    estimateName: string;
    bidBreakdownName: string;
  }) {
    const now = new Date();
    // Format: YYYY-MM-DD-HH-mm
    const pad = (n: number) => n.toString().padStart(2, '0');
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}-${pad(now.getMinutes())}`;
    const filename = `${estimateName} - ${bidBreakdownName} ${dateStr}.xlsx`;
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet('Bid Breakdown');
    try {
      await exportDataGrid({
        component: gridInstance,
        worksheet,
        customizeCell: () => {},
        selectedRowsOnly: false,
      });
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer], { type: 'application/octet-stream' }), filename);
    } catch (e) {
      this.toastService.error(this.transloco.translate(`${featureScopeName}.export.failed`));
    }
  }
}
