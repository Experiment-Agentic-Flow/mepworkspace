import { CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { TranslocoService } from '@jsverse/transloco';
import { FinalPricingSheetTemplate } from '../../../../models/estimate-export-sheet.model';
import { getCurrencySymbol } from '@angular/common';
import { Injectable } from '@angular/core';
import { CellFormat } from '../../../../models/cell-format.enum';

@Injectable()
export class MaterialSection {

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
  ) { }
  
  getData(closeoutState: CloseoutState, estimate: Estimate) {   
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;   
    const data: FinalPricingSheetTemplate = {
      material: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.material'),
      },
      materialPricing_subtotal: {
        cellValue: finalPricingState.materialPricing.subtotal,
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
        cellFormat: CellFormat.TwoDecimalsWithComma
      },
      materialPricing_tax: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.materialPricing.tax,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.tax') + ' (%):',
        removableRowForRegion: ['UK'],
      },
      materialPricing_overhead: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.materialPricing.overhead,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.overhead') + ' (%):',
        removableRowForRegion: ['UK'],
      },
      materialPricing_markup: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.materialPricing.markup,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.markup') + ' (%):',
      },
      materialPricing_total: {
        cellValue: finalPricingState.materialPricing.total,
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
        cellFormat: CellFormat.TwoDecimalsWithComma
      },
    } as FinalPricingSheetTemplate;
    return data;
  }
}
