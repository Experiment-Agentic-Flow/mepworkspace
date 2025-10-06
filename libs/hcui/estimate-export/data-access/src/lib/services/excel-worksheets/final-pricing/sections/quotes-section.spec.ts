import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { QuotesSection } from './quotes-section';
import { CellFormat } from '../../../../models/cell-format.enum';

const Currency = { USD: 'USD' };

describe('QuotesSection', () => {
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
      providers: [QuotesSection, TranslocoService, provideTranslocoLocale()],
    });
  });

  describe('getData', () => {
    it('should return all quotes related data', () => {
      const quotesSection = TestBed.inject(QuotesSection);
      const closeoutState = {
        finalPricing: {
          quotesPricing: {
            total: 100.5,
            subtotal: 90.0,
            adjustment: 0.15,
          },
        },
      } as any;
      const estimate = {
        estimateid: '123456',
        currency: Currency.USD,
        name: 'Test estimate',
        contentLanguage: 'english',
        dueDate: new Date(),
      } as any;
      const quotes = [
        { total: 50, description: 'Quote A' },
        { total: 50.5, description: 'Quote B' },
      ] as any[];

      const data = quotesSection.getData(closeoutState, estimate, quotes);

      expect(data).toEqual({
        quotes: {
          translatedHeader: 'estimateExport.finalPricing.quotes',
          childRows: [
            { cellValue: 50, translatedHeader: 'Quote A', cellFormat: CellFormat.TwoDecimalsWithComma },
            { cellValue: 50.5, translatedHeader: 'Quote B', cellFormat: CellFormat.TwoDecimalsWithComma },
          ],
          deleteRow: false,
        },
        quotes_total: {
          cellValue: 100.5,
          translatedHeader: 'estimateExport.finalPricing.total ($):',
          deleteRow: false,
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        quotes_subtotal: {
          cellValue: 90.0,
          translatedHeader: 'estimateExport.finalPricing.subtotal ($):',
          deleteRow: false,
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        quotes_adjustment: {
          cellValue: '15%',
          translatedHeader: 'estimateExport.finalPricing.adjustment (%):',
          deleteRow: false,
        },
      });
    });

    it('should delete quotes related data if no quotes', () => {
      const quotesSection = TestBed.inject(QuotesSection);
      const closeoutState = {
        finalPricing: {
          quotesPricing: {
            total: 100.5,
            subtotal: 90.0,
            adjustment: 0.15,
          },
        },
      } as any;
      const estimate = {
        estimateid: '123456',
        currency: Currency.USD,
        name: 'Test estimate',
        contentLanguage: 'english',
        dueDate: new Date(),
      } as any;
      const quotes: any[] = [];

      const data = quotesSection.getData(closeoutState, estimate, quotes);

      expect(data).toEqual({
        quotes: {
          translatedHeader: 'estimateExport.finalPricing.quotes',
          childRows: [],
          deleteRow: true,
        },
        quotes_total: {
          cellValue: 100.5,
          translatedHeader: 'estimateExport.finalPricing.total ($):',
          deleteRow: true,
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        quotes_subtotal: {
          cellValue: 90.0,
          translatedHeader: 'estimateExport.finalPricing.subtotal ($):',
          deleteRow: true,
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        quotes_adjustment: {
          cellValue: '15%',
          translatedHeader: 'estimateExport.finalPricing.adjustment (%):',
          deleteRow: true,
        },
      });
    });
  });
});
