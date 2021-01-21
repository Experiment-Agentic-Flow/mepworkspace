import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Workbook, Worksheet, Row } from 'exceljs';
import { getCurrencySymbol } from '@angular/common';
import { from, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { RowTemplate } from '../models/row-template.model';
import { saveAs } from 'file-saver';
import { DrawingsSheetTemplate, FinalPricingSheetTemplate } from './../models/estimate-export-sheet.model';
import { CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { StateService } from '../aplication-services/state.service';
import { Drawing } from '@hcworkspace/hcui/drawings/data-access';

type fileSaverType = { saveAs: Function };

@Injectable({
  providedIn: 'root'
})
export class EstimateExportService {
  constructor(
    private httpClient: HttpClient,
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private stateService: StateService
  ) {}

  fileSaver: fileSaverType = { saveAs };
  selectedDrawings: any[];

  getExcelTemplate(): Observable<Blob> {
    return this.httpClient.get('/assets/excel_templates/EstimateExportTemplate.xlsx', { responseType: 'blob' });
  }

  exportEstimate(resource: Blob, closeoutState: CloseoutState, estimate: Estimate, allDrawings: Drawing[]): Observable<ArrayBuffer> {
    const workbook: Workbook = new Workbook();
    const arrayBuffer = new Response(resource).arrayBuffer();
    return from(
      arrayBuffer
        .then(data => workbook.xlsx.load(data))
        .then(() => {
          const finalPricingWorksheet: Worksheet = workbook.getWorksheet('Final Pricing');
          this.exportFinalPricing(finalPricingWorksheet, closeoutState, estimate);
          finalPricingWorksheet.name = this.translocoService.translate('estimateExport.finalPricing.finalPricingSheet');
          const drawingsWorksheet: Worksheet = workbook.getWorksheet('Drawings');
          this.exportDrawings(drawingsWorksheet, allDrawings);
          drawingsWorksheet.name = 'Drawings'
          return workbook.xlsx.writeBuffer();
        })
    );
  }

  exportFinalPricing(worksheet: Worksheet, closeoutState: CloseoutState, estimate: Estimate) {
    //get estimate and final pricing information for estimate export
    const finalPricingData = this.getFinalPricingData(closeoutState, estimate);

    const rowsToDelete = [];
    let columnHeaderWidth = 10;
    let columnValueWidth = 10;
    worksheet.eachRow((row: Row, rowNumber: number) => {
      //A column is the column that contains the headers
      const headerCell = worksheet.getCell('A' + rowNumber);

      if (headerCell.name != null) {
        const dataCell: RowTemplate = finalPricingData[headerCell.name];

        if (dataCell != null) {
          //if data cell is a removable one for the estimate region, add it to the delete array
          if (dataCell.removableRowForRegion != null && dataCell.removableRowForRegion.includes(estimate.region)) {
            rowsToDelete.push(rowNumber);
          } else {
            //B column is the column that contains the values
            const valueCell = worksheet.getCell('B' + rowNumber);
            headerCell.value = dataCell.translatedHeader;
            valueCell.value = dataCell.cellValue;

            //calculate the width for each column
            columnHeaderWidth =
              dataCell.translatedHeader.length > columnHeaderWidth
                ? dataCell.translatedHeader.length
                : columnHeaderWidth;
            columnValueWidth =
              typeof dataCell.cellValue === 'string' && dataCell.cellValue.length > columnValueWidth
                ? dataCell.cellValue.length
                : columnValueWidth;

            //remove the header cell name which was used as a property key for value mapping
            headerCell.removeName(headerCell.name);
          }
        }
        row.commit();
      }
    });

    //delete the rows which are not visible for a specific region
    rowsToDelete.forEach((rowNumber, index) => {
      worksheet.spliceRows(rowNumber - index, 1);
    });

    //set columns width
    worksheet.getColumn('A').width = columnHeaderWidth;
    worksheet.getColumn('B').width = columnValueWidth;
    worksheet.getRow('1').height = 41;
  }

  exportDrawings(worksheet: Worksheet, drawingList: Drawing[]){ // de pe state-ul drawing iau all drawings, prin state service
    const drawingsData = this.getDrawingData(drawingList);
    const language = this.translocoService.getActiveLang();
    let nameColumnWidth = 10;
    let dateColumnWidth = 10;
    typeof drawingsData.drawingName.values;
    const drawingNameValues = [drawingsData.drawingName.translatedHeader,...drawingsData.drawingName.values]
    worksheet.getColumn('A').values = drawingNameValues;
    drawingsData.uploadedDate.values.forEach((date,index)=>{
      drawingsData.uploadedDate.values[index]=new Date(date).toLocaleDateString(language);
    })
    const uploadedDateValues = [drawingsData.uploadedDate.translatedHeader,...drawingsData.uploadedDate.values]
    worksheet.getColumn('B').values = uploadedDateValues;

    drawingNameValues.forEach((drawing) => {
      nameColumnWidth = typeof drawing === 'string' &&
        drawing.length > nameColumnWidth ? drawing.length : nameColumnWidth
    })

    uploadedDateValues.forEach((drawing) => {
      dateColumnWidth = typeof drawing === 'string' &&
        drawing.length > dateColumnWidth ? drawing.length : dateColumnWidth
    })
    worksheet.getColumn('A').width = nameColumnWidth;
    worksheet.getColumn('B').width = dateColumnWidth;
  }

  getFinalPricingData(closeoutState: CloseoutState, estimate: Estimate) {
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;
    const totalLabourHours = closeoutState.labor.totalHours;
    const language = this.translocoService.getActiveLang();
    const data: FinalPricingSheetTemplate = {
      estimateExport: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateExport')
      },
      estimateName: {
        cellValue: estimate.name,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateName')
      },
      estimateNumber: {
        cellValue: estimate.estimateid,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateNumber')
      },
      submitByDate: {
        cellValue: estimate.createdDate.toLocaleDateString(language),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.submitByDate')
      },
      exportDate: {
        cellValue: new Date().toLocaleDateString(language),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.exportDate')
      },
      contentLanguage: {
        cellValue: estimate.contentLanguage,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.contentLanguage')
      },
      laborUnits: {
        cellValue: estimate.laborUnits,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.laborUnits'),
        removableRowForRegion: ['UK', 'CH']
      },
      measurementUnits: {
        cellValue: estimate.measurementSystem,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.measurementUnits'),
        removableRowForRegion: ['UK', 'CH']
      },
      totalLabourHours: {
        cellValue: totalLabourHours,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.totalLaborHours')
      },
      estimateTotal: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.footerProjectTotal, 'decimal'),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateTotal')
      },
      finalTotalMarkup: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.finalTotalMarkup')
      },
      footerTax: {
        cellValue: finalPricingState.footerTax,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):'
      },
      footerOverhead: {
        cellValue: finalPricingState.footerOverhead,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):'
      },
      footerMarkup: {
        cellValue: finalPricingState.footerMarkup,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):'
      },
      material: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.material')
      },
      materialPricing_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.materialPricing.subtotal, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      materialPricing_tax: {
        cellValue: finalPricingState.materialPricing.tax,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):',
        removableRowForRegion: ['UK']
      },
      materialPricing_overhead: {
        cellValue: finalPricingState.materialPricing.overhead,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):',
        removableRowForRegion: ['UK']
      },
      materialPricing_markup: {
        cellValue: finalPricingState.materialPricing.markup,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):'
      },
      materialPricing_total: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.materialPricing.total, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      labor: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.labor')
      },
      laborPricing_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.laborPricing.subtotal, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      laborPricing_tax: {
        cellValue: finalPricingState.materialPricing.tax,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):',
        removableRowForRegion: ['UK']
      },
      laborPricing_overhead: {
        cellValue: finalPricingState.laborPricing.overhead,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):',
        removableRowForRegion: ['UK']
      },
      laborPricing_markup: {
        cellValue: finalPricingState.laborPricing.markup,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):'
      },
      laborPricing_total: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.laborPricing.total, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      equipment: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.equipment')
      },
      equipment_total: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.rentalEquipmentPricing.total,
          'decimal'
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      equipment_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.rentalEquipmentPricing.subtotal,
          'decimal'
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      equipment_adjustment: {
        cellValue: finalPricingState.rentalEquipmentPricing.adjustment,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):'
      },
      expenses: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.expenses')
      },
      expenses_total: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.generalExpensePricing.total, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      expenses_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.generalExpensePricing.subtotal,
          'decimal'
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      expenses_adjustment: {
        cellValue: finalPricingState.generalExpensePricing.adjustment,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):'
      },
      subContractors: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.subContractors')
      },
      subContractors_total: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.subContractorsPricing.total, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      subContractors_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.subContractorsPricing.total, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      subContractors_adjustment: <RowTemplate>{
        cellValue: finalPricingState.subContractorsPricing.adjustment,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):'
      }
    };
    return data;
  }

  getDrawingData(drawingList: Drawing[]) {
    let names: string[] = [];
    let uploadedDates: string[] = [];
    drawingList.forEach((drawing) => {
      if(drawing.createdDate != undefined) {
        names.push(drawing.name);
        uploadedDates.push(drawing.createdDate)
      }
    });
    const data: DrawingsSheetTemplate = {
      drawingName: {
        values: names,
        translatedHeader: "Drawing"
        // translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateExport')
      },
      uploadedDate: {
        values: uploadedDates,
        translatedHeader: "Uploaded"
        // translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateName')
      }
    };
    return data;
    }

  downloadEstimateReport(data: ArrayBuffer, type: string) {
    const blob = new Blob([data], { type: type });
    const fileName = this.translocoService.translate('estimateExport.finalPricing.estimateExport');
    this.fileSaver.saveAs(blob, fileName);
  }
}
