import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Workbook, Worksheet } from 'exceljs';
import { TranslocoService } from '@jsverse/transloco';
import { DrawingsSheetTemplate } from '../../../models/estimate-export-sheet.model';
import { Injectable } from '@angular/core';

@Injectable()
export class DrawingsWorksheet {

  constructor(
    private translocoService: TranslocoService   
  ) { }
  
  export(workbook: Workbook, drawingList: Drawing[], estimate: Estimate): Worksheet {
    const worksheet: Worksheet = workbook.getWorksheet('Drawings');

    //get drawing information for estimate export
    const drawingsData = this.getDrawingData(drawingList);

    let nameColumnWidth = 10;
    let dateColumnWidth = 10;

    const drawingNameValues = [drawingsData.drawingName.translatedHeader, ...drawingsData.drawingName.values];
    worksheet.getColumn('A').values = drawingNameValues;

    const uploadedDateValues = [drawingsData.uploadedDate.translatedHeader, ...drawingsData.uploadedDate.values];
    worksheet.getColumn('B').values = uploadedDateValues;

    drawingNameValues.forEach((drawing) => {
      nameColumnWidth =
        typeof drawing === 'string' && drawing.length > nameColumnWidth ? drawing.length : nameColumnWidth;
    });

    uploadedDateValues.forEach((drawing) => {
      dateColumnWidth =
        typeof drawing === 'string' && drawing.length > dateColumnWidth ? drawing.length : dateColumnWidth;
    });
    worksheet.getColumn('A').width = nameColumnWidth;
    worksheet.getColumn('B').width = dateColumnWidth;

    worksheet.name = this.translocoService.translate('estimateExport.drawings.drawingsSheet');
    return worksheet;
  }

  getDrawingData(drawingList: Drawing[]) {
    const names: string[] = [];
    const uploadedDates: string[] = [];
    const language = this.translocoService.getActiveLang();

    drawingList.forEach((drawing) => {
      if (drawing.createdDate != null) {
        names.push(drawing.name);
        uploadedDates.push(new Date(drawing.createdDate).toLocaleDateString(language));
      }
    });
    const data: DrawingsSheetTemplate = {
      drawingName: {
        values: names,
        translatedHeader: this.translocoService.translate('estimateExport.drawings.drawing'),
      },
      uploadedDate: {
        values: uploadedDates,
        translatedHeader: this.translocoService.translate('estimateExport.drawings.uploaded'),
      },
    };
    return data;
  }

}
