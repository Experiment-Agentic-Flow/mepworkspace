import { CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { TranslocoService } from '@ngneat/transloco';
import { FinalPricingSheetTemplate } from '../../../../models/estimate-export-sheet.model';
import { getCurrencySymbol } from '@angular/common';
import { Injectable } from '@angular/core';

@Injectable()
export class EquipmentSection {

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
  ) { }

  getData(closeoutState: CloseoutState, estimate: Estimate) {   
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing; 

    const data: FinalPricingSheetTemplate = {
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
    } as FinalPricingSheetTemplate;
    return data;
  }
}
