import { inject, Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { StatusType } from '@hcworkspace/shared/estimating/drawings/model';
import { format } from 'date-fns';
import { Workbook } from 'exceljs';
import saveAs from 'file-saver';
import { featureScopeName } from '../transloco.scope';

@Injectable({
  providedIn: 'root',
})
export class DrawingsExportService {
  private readonly transloco = inject(TranslocoService);

  async exportToExcel(drawings: Drawing[], jobName?: string): Promise<void> {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet(
      this.transloco.translate(`${featureScopeName}.newDrawingList.drawings`)
    );

    worksheet.columns = [
      {
        header: this.transloco.translate(`${featureScopeName}.newDrawingList.numberText`),
        key: 'number',
        width: 15,
      },
      {
        header: this.transloco.translate(`${featureScopeName}.newDrawingList.name`),
        key: 'name',
        width: 30,
      },
      {
        header: this.transloco.translate(`${featureScopeName}.newDrawingList.versionText`),
        key: 'version',
        width: 12,
      },
      {
        header: this.transloco.translate(`${featureScopeName}.newDrawingList.status`),
        key: 'status',
        width: 15,
      },
      {
        header: this.transloco.translate(`${featureScopeName}.newDrawingList.scale`),
        key: 'scale',
        width: 20,
      },
      {
        header: this.transloco.translate(`${featureScopeName}.newDrawingList.uploaded`),
        key: 'uploaded',
        width: 18,
      },
      {
        header: this.transloco.translate(`${featureScopeName}.newDrawingList.originalFileName`),
        key: 'originalFileName',
        width: 35,
      },
    ];

    worksheet.views = [{ state: 'frozen', ySplit: 1 }];
    worksheet.getRow(1).alignment = { vertical: 'bottom' };

    drawings.forEach((drawing) => {
      worksheet.addRow({
        number: drawing.numberText || '',
        name: drawing.name,
        version: this.getVersionText(drawing),
        status: StatusType[drawing.status],
        scale: this.getScaleName(drawing),
        uploaded: format(new Date(drawing.createdDate), 'MM/dd/yyyy'),
        originalFileName: drawing.originalFileName,
      });
    });

    worksheet.columns.forEach((column) => {
      let maxLength = 0;
      column.eachCell((cell) => {
        const text = String(cell.value || '');
        maxLength = Math.max(maxLength, text.length);

        if (typeof cell.value === 'string') {
          const trimmedValue = cell.value.trim();
          if (trimmedValue === '') {
            cell.value = '';
            return;
          }

          const asNumber = Number(trimmedValue);
          if (!isNaN(asNumber)) {
            cell.value = asNumber;
          }
        }
      });
      column.width = Math.max(maxLength + 2, 8);
    });

    const filename = `${jobName} - ${this.transloco.translate(`${featureScopeName}.newDrawingList.drawingsList`)}.xlsx`

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer], { type: 'application/octet-stream' }), filename);
  }

  private getVersionText(drawing: Drawing): string {
    if (drawing.versionText) {
      return drawing.versionText;
    }
    if (drawing.versionNumber !== undefined) {
      return this.transloco.translate(`${featureScopeName}.newDrawingList.versionTextFormat`, {
        versionNumber: drawing.versionNumber,
      });
    }
    return '';
  }

  private getScaleName(drawing: Drawing): string {
    if (drawing.scaleId === NOT_SET_SCALE_ID) {
      return this.transloco.translate(`${featureScopeName}.takeoff.drawingScale.noScale`);
    }
    return drawing.scale?.name || '';
  }
}
