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

    console.log(closeoutState.labor)

    const childRows = [];

    if (closeoutState.labor?.rateType === 0) {
      closeoutState.labor?.crewItemList.forEach((crewItem) => {
        if (crewItem) {
          const total = crewItem.total; 
          const childRow = {
            cellValue: this.translocoLocaleService.localizeNumber(total, 'decimal', undefined, {
              minimumFractionDigits: 2,
            }),
            translatedHeader: crewItem.description,
          };
          childRows.push(childRow);
        }
      });
    }

    const crewRateType = childRows.length == 0 ? 
      'estimateExport.finalPricing.averageCrewRate' :
      'estimateExport.finalPricing.calculatedCrewRate';
    
    const data: FinalPricingSheetTemplate = {
      labor: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.labor'),
      },
      averageCrewRate: {
        translatedHeader:
        this.translocoService.translate(crewRateType) + 
        ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
          childRows: childRows,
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
    console.log(data)
    return data;
  }

  private getDirectLaborSubTotal(closeoutState: CloseoutState): number {
    const factoredHours = closeoutState.breakdown.totalLaborHours - closeoutState.breakdown.unfactoredLaborHours;
    const breakdownFactoringTotalCost =  closeoutState.labor.crewCostPerHour * factoredHours;
    
    return closeoutState.labor.directLaborCostTotal + breakdownFactoringTotalCost;
  }

}
