import { CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { TranslocoService } from '@jsverse/transloco';
import { FinalPricingSheetTemplate } from '../../../../models/estimate-export-sheet.model';
import { getCurrencySymbol } from '@angular/common';
import { Injectable } from '@angular/core';
import { CellFormat } from '../../../../models/cell-format.enum';

@Injectable()
export class LabourSection {

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
  ) { }
  
  getData(closeoutState: CloseoutState, estimate: Estimate) {   
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;
    const childRowsDirect = [];

    if (closeoutState.labor?.rateType === 0) {
      closeoutState.labor?.crewItemList.forEach((crewItem) => {
        if (crewItem.quantity > 0) {
          const total = crewItem.total;
          const header = this.translocoService.translate('estimateExport.finalPricing.quantityEqualsCrewItemQuantity',
          {
            crewItemDescription: crewItem.description,
            crewItemQuantity: crewItem.quantity,
          });
          
          const childRow = {
            cellValue: total,
            translatedHeader: header,
            cellFormat: CellFormat.TwoDecimalsWithComma
          };
          childRowsDirect.push(childRow);
        }
      });
    }

    const crewRateType = childRowsDirect.length == 0 ? 
      'estimateExport.finalPricing.averageCrewRate' :
      'estimateExport.finalPricing.calculatedCrewRate';

    const childRows = [];
    closeoutState.labor.indirectLaborCrewItemList?.forEach((indirectLabourItem) => {
      if (indirectLabourItem.total > 0) {
        const description = indirectLabourItem.description;
        const hours = this.translocoLocaleService.localizeNumber(indirectLabourItem.hours, 'decimal');
        const indirectLabourItemRate = this.translocoLocaleService.localizeNumber(indirectLabourItem.hourlyCost,'decimal', undefined, { minimumFractionDigits: 2 });
        const totalText = indirectLabourItem.total;
        const translatedHrs = this.translocoService.translate('estimateExport.finalPricing.hrs');
       
        const translatedHeader = `${description} (${hours} ${translatedHrs} @ ${indirectLabourItemRate})`;
        const childRow = { cellValue: totalText, translatedHeader: translatedHeader, cellFormat: CellFormat.TwoDecimalsWithComma}; 
       
        childRows.push(childRow);
      }
    });

    const data: FinalPricingSheetTemplate = {
      directLabour: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.directLabour'),
      },
      averageCrewRate: {
        translatedHeader:
          this.translocoService.translate(crewRateType) + 
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
        childRows: childRowsDirect,
        cellValue: closeoutState.labor.crewCostPerHour,
        cellFormat: CellFormat.TwoDecimalsWithComma
      },
      directLabourSubTotal: {
        cellValue: this.getDirectLaborSubTotal(closeoutState),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.directLabourSubTotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
        cellFormat: CellFormat.TwoDecimalsWithComma
      },
      indirectLabour: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.indirectLabour'),
        childRows: childRows,
      },
      indirectLabourSubTotal: {
        cellValue: finalPricingState.laborPricing.indirectLaborTotalCost,
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.indirectLabourSubTotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
        cellFormat: CellFormat.TwoDecimalsWithComma
      },
      laborPricing_subtotal: {
        cellValue: finalPricingState.laborPricing.subtotal,
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.labourSubTotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
        cellFormat: CellFormat.TwoDecimalsWithComma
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
        cellValue: finalPricingState.laborPricing.total,
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
        cellFormat: CellFormat.TwoDecimalsWithComma
      },
     
    } as FinalPricingSheetTemplate;
    return data;
  }

  private getDirectLaborSubTotal(closeoutState: CloseoutState): number {
    const factoredHours = closeoutState.breakdown.totalLaborHours - closeoutState.breakdown.unfactoredLaborHours;
    const breakdownFactoringTotalCost =  closeoutState.labor.crewCostPerHour * factoredHours;
    
    return closeoutState.labor.directLaborCostTotal + breakdownFactoringTotalCost;
  }

}
