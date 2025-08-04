import { CloseoutState, FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { TranslocoService } from '@jsverse/transloco';
import { FinalPricingSheetTemplate } from '../../../../models/estimate-export-sheet.model';
import { getCurrencySymbol } from '@angular/common';
import { Injectable } from '@angular/core';
import { CellFormat } from '../../../../models/cell-format.enum';

@Injectable()
export class ExpensesSection {

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
  ) { }
  
  getData(closeoutState: CloseoutState, estimate: Estimate) {   
 
    const childRows = []; 
 
    closeoutState.generalExpense?.generalExpenseList?.forEach((expense) => { 
 
      if (expense.adjustedTotal) { 
        const quantityText = this.translocoLocaleService.localizeNumber(expense.quantity, 'decimal');
        const params = { description: expense.generalExpense, quantity: quantityText };
        const generalExpenseHeader = this.translocoService.translate('estimateExport.finalPricing.generalExpenseHeader', params);
        const childRow = { cellValue: expense.adjustedTotal, translatedHeader: generalExpenseHeader, cellFormat: CellFormat.TwoDecimalsWithComma }; 
 
        childRows.push(childRow); 
      } 
    }); 
 
    const deleteMe = childRows.length == 0; 

    const finalPricingState: FinalPricingPayloadModel = closeoutState.finalPricing;   
    const data: FinalPricingSheetTemplate = {
      expenses: {
        translatedHeader: this.translocoService.translate('estimateExport.finalPricing.expenses'),
        childRows: childRows, 
        deleteRow: deleteMe                
      },
      expenses_total: {
        cellValue: finalPricingState.generalExpensePricing.total,
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.total') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
        deleteRow: deleteMe,
        cellFormat: CellFormat.TwoDecimalsWithComma
      },
      expenses_subtotal: {
        cellValue: finalPricingState.generalExpensePricing.subtotal,
        translatedHeader:
          this.translocoService.translate('estimateExport.finalPricing.subtotal') +
          ` (${getCurrencySymbol(estimate.currency.toString(), 'narrow')}):`,
        deleteRow: deleteMe, 
        cellFormat: CellFormat.TwoDecimalsWithComma
      },
      expenses_adjustment: {
        cellValue: this.translocoLocaleService.localizeNumber(
          finalPricingState.generalExpensePricing.adjustment,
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
