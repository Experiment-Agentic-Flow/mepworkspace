import { CloseoutQuoteResponse, CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { TranslocoService } from '@jsverse/transloco';
import { FinalPricingSheetTemplate } from '../../../../models/estimate-export-sheet.model';
import { getCurrencySymbol } from '@angular/common';
import { Injectable } from '@angular/core';
import { CellFormat } from '../../../../models/cell-format.enum';
import { RowTemplate } from '../../../../models/row-template.model';

@Injectable()
export class QuotesSection {
  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService
  ) {}

  getData(
    closeoutState: CloseoutState,
    estimate: Estimate,
    quotes: CloseoutQuoteResponse[]
  ): FinalPricingSheetTemplate {
    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;

    const childRows: RowTemplate[] = [];

    quotes?.forEach((quote) => {
      const childRow = {
        cellValue: quote.total,
        translatedHeader: quote.description,
        cellFormat: CellFormat.TwoDecimalsWithComma,
      };
      childRows.push(childRow);
    });

    const deleteMe = childRows.length == 0;

    const data: FinalPricingSheetTemplate = {
      quotes: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.quotes'),
        childRows: childRows,
        deleteRow: deleteMe,
      },
      quotes_total: {
        cellValue: finalPricingState.quotesPricing.total,
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
        deleteRow: deleteMe,
        cellFormat: CellFormat.TwoDecimalsWithComma,
      },
      quotes_subtotal: {
        cellValue: finalPricingState.quotesPricing.subtotal,
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
        deleteRow: deleteMe,
        cellFormat: CellFormat.TwoDecimalsWithComma,
      },
      quotes_adjustment: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.quotesPricing.adjustment,
          'percent',
          undefined,
          { minimumFractionDigits: 0, maximumFractionDigits: 2 }
        ),
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.adjustment') + ' (%):',
        deleteRow: deleteMe,
      },
    } as FinalPricingSheetTemplate;

    return data;
  }
}
