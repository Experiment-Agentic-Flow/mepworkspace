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
    const data: FinalPricingSheetTemplate = {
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
     
    } as FinalPricingSheetTemplate;
    return data;
  }
}
