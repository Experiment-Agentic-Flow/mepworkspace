import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoTestingModule, TranslocoService, provideTransloco } from '@jsverse/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { ExpensesSection } from './expenses-section';
import { CellFormat } from '../../../../models/cell-format.enum';

describe('ExpensesSection', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [ExpensesSection, TranslocoService, provideTranslocoLocale()],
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
            { generalExpense: 'exp2', quantity: 8, cost: 25, adjustedTotal: 200 },
          ],
        },
      };
      const estimate = <any>{
        estimateid: '123456',
        currency: Currency.USD,
        name: 'Test estimate',
        contentLanguage: 'english',
        dueDate: new Date(),
      };

      const expensesData = expensesSection.getData(closeOutState, estimate);
      const keyExpenses = 'estimateExport.finalPricing.generalExpenseHeader';

      expect(expensesData).toEqual(<any>{
        expenses: {
          translatedHeader: 'estimateExport.finalPricing.expenses',
          childRows: [
            { cellValue: 100, translatedHeader: keyExpenses, cellFormat: CellFormat.TwoDecimalsWithComma },
            { cellValue: 200, translatedHeader: keyExpenses, cellFormat: CellFormat.TwoDecimalsWithComma },
          ],
          deleteRow: false,
        },
        expenses_total: {
          cellValue: 20.15,
          translatedHeader: 'estimateExport.finalPricing.total ($):',
          deleteRow: false,
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        expenses_subtotal: {
          cellValue: 15,
          translatedHeader: 'estimateExport.finalPricing.subtotal ($):',
          deleteRow: false,
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        expenses_adjustment: {
          cellValue: '11.5%',
          translatedHeader: 'estimateExport.finalPricing.adjustment (%):',
          deleteRow: false,
        },
      });
    });
  });
});
