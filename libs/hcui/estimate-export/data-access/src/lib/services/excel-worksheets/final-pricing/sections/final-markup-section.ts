import { CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { TranslocoService } from '@ngneat/transloco';
import { FinalPricingSheetTemplate } from '../../../../models/estimate-export-sheet.model';
import { getCurrencySymbol } from '@angular/common';
import { Injectable } from '@angular/core';

@Injectable()
export class FinalMarkupSection {

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
  ) { }
  
  getData(closeoutState: CloseoutState, estimate: Estimate) {   
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;   
    
    const data: FinalPricingSheetTemplate = {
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
        numFmt: '0.00%',
      },    
    } as FinalPricingSheetTemplate;
    return data;
  }
}
