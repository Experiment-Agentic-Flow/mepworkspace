import { CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { TranslocoService } from '@ngneat/transloco';
import { FinalPricingSheetTemplate } from '../../../../models/estimate-export-sheet.model';
import { getCurrencySymbol } from '@angular/common';
import { Injectable } from '@angular/core';

@Injectable()
export class LabourSection {

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
  ) { }
  
  getData(closeoutState: CloseoutState, estimate: Estimate) {   
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;
    const rateText = this.translocoService.translate('estimateExport.finalPricing.rate');
    const quantityText = this.translocoService.translate('estimateExport.finalPricing.quantity');

    const childRowsDirect = [];
    if (closeoutState.labor?.rateType === 0) {
      closeoutState.labor?.crewItemList.forEach((crewItem) => {
        if (crewItem.quantity > 0) {
          const total = crewItem.total;
          const header = crewItem.description + " " + rateText + " (" + quantityText + " = " + crewItem.quantity + ")";
          const childRow = {
            cellValue: this.translocoLocaleService.localizeNumber(total, 'decimal', undefined, {
              minimumFractionDigits: 2,
            }),
            translatedHeader: header,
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
        const totalText = this.translocoLocaleService.localizeNumber(indirectLabourItem.total, 'decimal', undefined, { minimumFractionDigits: 2 });
        const translatedHrs = this.translocoService.translate('estimateExport.finalPricing.hrs');
       
        const translatedHeader = `${description} (${hours} ${translatedHrs} @ ${indirectLabourItemRate})`;
        const childRow = { cellValue: totalText, translatedHeader: translatedHeader}; 
       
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
        cellValue: this.translocoLocaleService.localizeNumber(
          closeoutState.labor.crewCostPerHour,
          'decimal',
          undefined,
          { minimumFractionDigits: 2, maximumFractionDigits: 2 }
        ),
      },
      directLabourSubTotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          this.getDirectLaborSubTotal(closeoutState),
          'decimal',
          undefined,
          { minimumFractionDigits: 2, maximumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.directLabourSubTotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      indirectLabour: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.indirectLabour'),
        childRows: childRows,
      },
      indirectLabourSubTotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.laborPricing.indirectLaborTotalCost,
          'decimal',
          undefined,
          { minimumFractionDigits: 2, maximumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.indirectLabourSubTotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
      },
      laborPricing_subtotal: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.laborPricing.subtotal,
          'decimal',
          undefined,
          { minimumFractionDigits: 2, maximumFractionDigits: 2 }
        ),
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.labourSubTotal') +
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
     
    } as FinalPricingSheetTemplate;
    return data;
  }

  private getDirectLaborSubTotal(closeoutState: CloseoutState): number {
    const factoredHours = closeoutState.breakdown.totalLaborHours - closeoutState.breakdown.unfactoredLaborHours;
    const breakdownFactoringTotalCost =  closeoutState.labor.crewCostPerHour * factoredHours;
    
    return closeoutState.labor.directLaborCostTotal + breakdownFactoringTotalCost;
  }

}
