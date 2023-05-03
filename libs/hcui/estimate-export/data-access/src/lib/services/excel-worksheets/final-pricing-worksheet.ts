import { CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Row, Workbook, Worksheet } from 'exceljs';
import { RowTemplate } from '../../models/row-template.model';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { TranslocoService } from '@ngneat/transloco';
import { FinalPricingSheetTemplate } from '../../models/estimate-export-sheet.model';
import { getCurrencySymbol } from '@angular/common';
import { MaterialSection} from './material-section';

export class FinalPricingWorksheet {

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
  ) { }
  
  export(workbook: Workbook, closeoutState: CloseoutState, estimate: Estimate): Worksheet {
    const worksheet: Worksheet = workbook.getWorksheet('Final Pricing');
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
    worksheet.name = this.translocoService.translate('estimateExport.finalPricing.finalPricingSheet');
    return worksheet;
  }

  getFinalPricingData(closeoutState: CloseoutState, estimate: Estimate) {
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;
    const totalLabourHours =
      closeoutState.labor.totalHours +
      closeoutState.breakdown.totalLaborHours -
      closeoutState.breakdown.unfactoredLaborHours;
    const language = this.translocoService.getActiveLang();


    
    const data = {
      estimateExport: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateExport'),
      },
      estimateName: {
        cellValue: estimate.name,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateName'),
      },
      estimateNumber: {
        cellValue: estimate.estimateid,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.estimateNumber'),
      },
      submitByDate: {
        //first usage of the download button on an estimate retrieves the createdDate as a string, subsequent usage retrieve the createdDate as Date (as it is defined in model)
        cellValue: estimate.dueDate === null ? null : new Date(estimate.dueDate).toLocaleDateString(language),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.submitByDate'),
      },
      exportDate: {
        cellValue: new Date().toLocaleDateString(language),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.exportDate'),
      },
      contentLanguage: {
        cellValue: estimate.contentLanguage,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.contentLanguage'),
      },
      laborUnits: {
        cellValue: estimate.laborUnits,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.laborUnits'),
        removableRowForRegion: ['UK', 'CH'],
      },
      measurementUnits: {
        cellValue: estimate.measurementSystem,
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.measurementUnits'),
        removableRowForRegion: ['UK', 'CH'],
      },
      totalLabourHours: {
        cellValue: this.translocoLocaleService.localizeNumber(totalLabourHours, 'decimal', undefined, {
          minimumFractionDigits: 3,
          maximumFractionDigits: 3,
        }),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.totalLaborHours'),
      },
      projectTotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.footerProjectTotal,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.projectTotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      finalTotalMarkup: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.finalTotalMarkup'),
      },
      footerTax: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.footerTax, 'percent', undefined, {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):',
      },
      footerOverhead: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.footerOverhead, 'percent', undefined, {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):',
      },
      footerMarkup: {
        cellValue: this.translocoLocaleService.localizeNumber(finalPricingState.footerMarkup, 'percent', undefined, {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):',
      },
      labor: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.labor'),
      },
      laborPricing_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.laborPricing.subtotal,
          'decimal',
          undefined,
          { minimumFractionDigits: 2, maximumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      laborPricing_tax: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.laborPricing.tax,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):',
        removableRowForRegion: ['UK'],
      },
      laborPricing_overhead: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.laborPricing.overhead,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):',
        removableRowForRegion: ['UK'],
      },
      laborPricing_markup: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.laborPricing.markup,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):',
      },
      laborPricing_total: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.laborPricing.total,
          'decimal',
          undefined,
          { minimumFractionDigits: 2, maximumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      equipment: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.equipment'),
      },
      equipment_total: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.rentalEquipmentPricing.total,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      equipment_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.rentalEquipmentPricing.subtotal,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      equipment_adjustment: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.rentalEquipmentPricing.adjustment,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):',
      },
      expenses: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.expenses'),
      },
      expenses_total: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.generalExpensePricing.total,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      expenses_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.generalExpensePricing.subtotal,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      expenses_adjustment: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.generalExpensePricing.adjustment,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):',
      },
      subContractors: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.subContractors'),
      },
      subContractors_total: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.subContractorsPricing.total,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      subContractors_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.subContractorsPricing.subtotal,
          'decimal',
          undefined,
          { minimumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      subContractors_adjustment: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.subContractorsPricing.adjustment,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):',
      },
    };

    const materialData = new MaterialSection(this.translocoService,this.translocoLocaleService).getData(closeoutState.finalPricing, estimate);

    return {...data, ...materialData};
  }
}
