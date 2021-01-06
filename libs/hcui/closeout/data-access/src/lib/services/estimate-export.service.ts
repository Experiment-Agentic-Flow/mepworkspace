import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Workbook, Worksheet, Row } from 'exceljs';
import { FinalPricingPayloadModel } from './../models/finalPricing';
import { CloseoutState } from './../+state/closeout.reducer';
import { getCurrencySymbol } from '@angular/common';
import { from, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { FinalPricingRowTemplate } from '../models/finalPricing-row-template.model';

@Injectable({
  providedIn: 'root'
})
export class EstimateExportService {
  constructor(
    private httpClient: HttpClient,
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService
  ) {}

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
          this.exportFinalPricing(finalPricingWorksheet, closeoutState, estimate);
          finalPricingWorksheet.name = this.translocoService.translate('estimateExport.finalPricing.finalPricingSheet');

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
    worksheet.eachRow((row: Row, rowNumber: string) => {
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

  getFinalPricingData(closeoutState: CloseoutState, estimate: Estimate) {
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;
    const totalLabourHours = closeoutState.labor.totalHours;
    const data = <any>{
      estimateExport: <FinalPricingRowTemplate>{
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateExport')
      },
      estimateName: <FinalPricingRowTemplate>{
        cellValue: estimate.name,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateName')
      },
      estimateNumber: <FinalPricingRowTemplate>{
        cellValue: estimate.estimateid,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateNumber')
      },
      submitByDate: <FinalPricingRowTemplate>{
        cellValue: this.translocoLocaleService.localizeDate(estimate.createdDate),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.submitByDate')
      },
      exportDate: <FinalPricingRowTemplate>{
        cellValue: this.translocoLocaleService.localizeDate(new Date()),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.exportDate')
      },
      contentLanguage: <FinalPricingRowTemplate>{
        cellValue: estimate.contentLanguage,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.contentLanguage')
      },
      laborUnits: <FinalPricingRowTemplate>{
        cellValue: estimate.laborUnits,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.laborUnits'),
        removableRowForRegion: ['UK', 'CH']
      },
      measurementUnits: <FinalPricingRowTemplate>{
        cellValue: estimate.measurementSystem,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.measurementUnits'),
        removableRowForRegion: ['UK', 'CH']
      },
      totalLabourHours: <FinalPricingRowTemplate>{
        cellValue: totalLabourHours,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.totalLaborHours')
      },
      estimateTotal: <FinalPricingRowTemplate>{
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.footerProjectTotal, 'decimal'),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateTotal')
      },
      finalTotalMarkup: <FinalPricingRowTemplate>{
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.finalTotalMarkup')
      },
      footerTax: <FinalPricingRowTemplate>{
        cellValue: finalPricingState.footerTax,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):'
      },
      footerOverhead: <FinalPricingRowTemplate>{
        cellValue: finalPricingState.footerOverhead,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):'
      },
      footerMarkup: <FinalPricingRowTemplate>{
        cellValue: finalPricingState.footerMarkup,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):'
      },
      material: <FinalPricingRowTemplate>{
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.material')
      },
      materialPricing_subtotal: <FinalPricingRowTemplate>{
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.materialPricing.subtotal, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      materialPricing_tax: <FinalPricingRowTemplate>{
        cellValue: finalPricingState.materialPricing.tax,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):',
        removableRowForRegion: ['UK']
      },
      materialPricing_overhead: <FinalPricingRowTemplate>{
        cellValue: finalPricingState.materialPricing.overhead,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):',
        removableRowForRegion: ['UK']
      },
      materialPricing_markup: <FinalPricingRowTemplate>{
        cellValue: finalPricingState.materialPricing.markup,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):'
      },
      materialPricing_total: <FinalPricingRowTemplate>{
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.materialPricing.total, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      labor: <FinalPricingRowTemplate>{
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.labor')
      },
      laborPricing_subtotal: <FinalPricingRowTemplate>{
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.laborPricing.subtotal, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      laborPricing_tax: <FinalPricingRowTemplate>{
        cellValue: finalPricingState.materialPricing.tax,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):',
        removableRowForRegion: ['UK']
      },
      laborPricing_overhead: <FinalPricingRowTemplate>{
        cellValue: finalPricingState.laborPricing.overhead,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):',
        removableRowForRegion: ['UK']
      },
      laborPricing_markup: <FinalPricingRowTemplate>{
        cellValue: finalPricingState.laborPricing.markup,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):'
      },
      laborPricing_total: <FinalPricingRowTemplate>{
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.laborPricing.total, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      equipment: <FinalPricingRowTemplate>{
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.equipment')
      },
      equipment_total: <FinalPricingRowTemplate>{
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.rentalEquipmentPricing.total,
          'decimal'
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      equipment_subtotal: <FinalPricingRowTemplate>{
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.rentalEquipmentPricing.subtotal,
          'decimal'
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      equipment_adjustment: <FinalPricingRowTemplate>{
        cellValue: finalPricingState.rentalEquipmentPricing.adjustment,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):'
      },
      expenses: <FinalPricingRowTemplate>{
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.expenses')
      },
      expenses_total: <FinalPricingRowTemplate>{
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.generalExpensePricing.total, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      expenses_subtotal: <FinalPricingRowTemplate>{
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.generalExpensePricing.subtotal,
          'decimal'
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      expenses_adjustment: <FinalPricingRowTemplate>{
        cellValue: finalPricingState.generalExpensePricing.adjustment,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):'
      },
      subContractors: <FinalPricingRowTemplate>{
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.subContractors')
      },
      subContractors_total: <FinalPricingRowTemplate>{
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.subContractorsPricing.total, 'decimal'),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`
      },
      subContractors_subtotal: <FinalPricingRowTemplate>{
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

  downloadEstimateReport(data: ArrayBuffer, type: string) {
    const blob = new Blob([data], { type: type });
    const downloadLink = document.createElement('a');
    downloadLink.href = window.URL.createObjectURL(blob);
    const fileName = this.translocoService.translate('estimateExport.finalPricing.estimateExport');
    downloadLink.setAttribute('download', fileName);
    document.body.appendChild(downloadLink);

    downloadLink.click();

    downloadLink.parentNode.removeChild(downloadLink);
  }
}
