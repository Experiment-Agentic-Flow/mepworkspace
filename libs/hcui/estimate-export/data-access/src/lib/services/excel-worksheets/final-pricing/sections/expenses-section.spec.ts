import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { ExpensesSection } from './expenses-section';

describe('ExpensesSection', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      providers: [
        ExpensesSection,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        TranslocoService,
      ],
    });
  });

  describe('getData', () => {
    it('should return all expense related data', () => {
      const expensesSection = TestBed.inject(ExpensesSection);
      const closeOutState = <any>{
        labor: {
          totalHours: 10,
        },
        breakdown: {
          totalLaborHours: 15,
          unfactoredLaborHours: 5,
        },
        finalPricing: <any>{
          footerProjectTotal: 215.65,
          generalExpensePricing: {
            total: 20.15,
            subtotal: 15.0,
            adjustment: 0.115,
          },
        },
        generalExpense: {
          generalExpenseList: [ 
            { generalExpense: 'exp1', quantity: 2, cost: 50, adjustedTotal: 100 },
            { generalExpense: 'exp2', quantity: 8, cost: 25, adjustedTotal: 200 }            
          ]
        }
      };
      const estimate = <any>{
        estimateid: '123456',
        currency: Currency.USD,
        name: 'Test estimate',
        contentLanguage: 'english',
        dueDate: new Date(),
      };

      const expensesData = expensesSection.getData(closeOutState, estimate);
      const suffix1 = 'en.estimateExport.finalPricing.quantityAtRate';
      const suffix2 = 'en.estimateExport.finalPricing.quantityAtRate';

      expect(expensesData).toEqual(<any>{
        expenses: { translatedHeader: 'en.estimateExport.finalPricing.expenses', childRows: [
          {cellValue: '100.00', translatedHeader: 'exp1 ' + suffix1 }, 
          {cellValue: '200.00', translatedHeader: 'exp2 ' + suffix2 }], 
          deleteRow: false  },
        expenses_total: { cellValue: '20.15', translatedHeader: 'en.estimateExport.finalPricing.total ($):', deleteRow: false  },
        expenses_subtotal: { cellValue: '15.00', translatedHeader: 'en.estimateExport.finalPricing.subtotal ($):', deleteRow: false  },
        expenses_adjustment: { cellValue: '11.5%', translatedHeader: 'en.estimateExport.finalPricing.adjustment (%):', deleteRow: false  },
      });
    });
  });
});
