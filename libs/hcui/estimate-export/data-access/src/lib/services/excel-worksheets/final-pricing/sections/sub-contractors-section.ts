import { CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { TranslocoService } from '@ngneat/transloco';
import { FinalPricingSheetTemplate } from '../../../../models/estimate-export-sheet.model';
import { getCurrencySymbol } from '@angular/common';
import { Injectable } from '@angular/core';

@Injectable()
export class SubContractorsSection {
  constructor(private translocoService: TranslocoService, private translocoLocaleService: TranslocoLocaleService) {}

  getData(closeoutState: CloseoutState, estimate: Estimate) {
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;

    const childRows = [];

    closeoutState.sub?.groups.forEach((group) => {
      let subcon = group.subContractors.find((sub) => sub.using);

      if (subcon) {
        const childRow = {
          cellValue: this.translocoLocaleService.localizeNumber(subcon.lumpSum, 'decimal', undefined, {
            minimumFractionDigits: 2,
          }),
          translatedHeader: group.name,
        };
        childRows.push(childRow);
      }
    });

    const deleteMe = childRows.length == 0;

    const data: FinalPricingSheetTemplate = {
      subContractors: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.subContractors'),
        childRows: childRows,
        deleteRow: deleteMe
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
        deleteRow: deleteMe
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
        deleteRow: deleteMe
      },
      subContractors_adjustment: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.subContractorsPricing.adjustment,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):',
        deleteRow: deleteMe
      },
    } as FinalPricingSheetTemplate;

    return data;
  }
}
