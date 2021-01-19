import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Workbook, Worksheet, Row } from 'exceljs';
import { CloseoutState } from './../../../../../closeout/data-access/src/lib/+state/closeout.reducer';
import { getCurrencySymbol } from '@angular/common';
import { from, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { FinalPricingRowTemplate } from '../models/finalPricing-row-template.model';
import { saveAs } from 'file-saver';
import { FinalPricingSheetTemplate } from './../models/estimate-export-sheet.model';
import { FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { DrawingsFacade } from './../../../../../drawings/data-access/src/lib/+state/drawings.facade';
import { map, take } from 'rxjs/operators';

type fileSaverType = { saveAs: Function };

@Injectable({
  providedIn: 'root'
})
export class EstimateExportService {
  constructor(
    private httpClient: HttpClient,
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private drawingsFacade: DrawingsFacade
  ) {}

  fileSaver: fileSaverType = { saveAs };
  selectedDrawings: any[];

  getExcelTemplate(): Observable<Blob> {
    return this.httpClient.get('/assets/excel_templates/EstimateExportTemplate.xlsx', { responseType: 'blob' });
  }

  exportEstimate(resource: Blob, closeoutState: CloseoutState, estimate: Estimate): Observable<ArrayBuffer> {
    const workbook: Workbook = new Workbook();
    const arrayBuffer = new Response(resource).arrayBuffer();
    return from(
      arrayBuffer
        .then(data => workbook.xlsx.load(data))
        .then(() => {
          const finalPricingWorksheet: Worksheet = workbook.getWorksheet('Final Pricing');
          const drawingsWorksheet: Worksheet = workbook.getWorksheet('Drawings');
          this.exportFinalPricing(finalPricingWorksheet, closeoutState, estimate);
          finalPricingWorksheet.name = this.translocoService.translate('estimateExport.finalPricing.finalPricingSheet');
          this.exportDrawings(drawingsWorksheet, closeoutState, estimate);
          drawingsWorksheet.name = 'Drawings'
          this.getDrawingData(closeoutState,estimate);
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
        const dataCell: FinalPricingRowTemplate = finalPricingData[headerCell.name];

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
  }

  exportDrawings(worksheet: Worksheet, closeoutFacade: CloseoutState, estimate: Estimate){
    const drawingsData = this.getDrawingData(closeoutFacade, estimate);
    this.selectedDrawings.forEach(() => {
      worksheet.eachRow((row: Row, rowNumber: number) => {
        const nameCell = worksheet.getCell('A' + rowNumber + 1);
        const dateCell = worksheet.getCell('B' + rowNumber + 1);
        nameCell.value = 'Yes';
        dateCell.value = 'No';

        row.commit();
      });
    });
  }

  getFinalPricingData(closeoutState: CloseoutState, estimate: Estimate) {
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;
    const totalLabourHours = closeoutState.labor.totalHours;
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
        cellValue: this.translocoLocaleService.localizeDate(estimate.createdDate),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.submitByDate')
      },
      exportDate: {
        cellValue: this.translocoLocaleService.localizeDate(new Date()),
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
      subContractors_adjustment: <FinalPricingRowTemplate>{
        cellValue: finalPricingState.subContractorsPricing.adjustment,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):'
      }
    };
    return data;
  }

  getDrawingData(closeoutFacade: CloseoutState, estimate: Estimate){
    this.drawingsFacade.allDrawings$.pipe(take(1)).
      subscribe(
        (drawings) => this.selectedDrawings = drawings);
    }

  downloadEstimateReport(data: ArrayBuffer, type: string) {
    const blob = new Blob([data], { type: type });
    const fileName = this.translocoService.translate('estimateExport.finalPricing.estimateExport');
    this.fileSaver.saveAs(blob, fileName);
  }
}
