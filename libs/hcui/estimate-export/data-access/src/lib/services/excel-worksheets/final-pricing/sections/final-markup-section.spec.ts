import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { FinalMarkupSection } from './final-markup-section';

describe('FinalMarkupSection', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        FinalMarkupSection,
        TranslocoService,
        provideTranslocoLocale(),
      ],
    });
  });

  describe('getData', () => {
    it('should return all expense related data', () => {
      const finalMarkupSection = TestBed.inject(FinalMarkupSection);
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
          footerTax: 0.15,
          footerOverhead: 0.2357,
          footerMarkup: 0.58968,
          generalExpensePricing: {
            total: 20.15,
            subtotal: 15.0,
            adjustment: 0.115,
          },
        },
      };
      const estimate = <any>{
        estimateid: '123456',
        currency: Currency.USD,
        name: 'Test estimate',
        contentLanguage: 'english',
        dueDate: new Date(),
      };

      const finalMarkupData = finalMarkupSection.getData(closeOutState, estimate);

      expect(finalMarkupData).toEqual(<any>{
        finalTotalMarkup: { translatedHeader: 'estimateExport.finalPricing.finalTotalMarkup' },
        footerTax: { cellValue: '15%', translatedHeader: 'estimateExport.finalPricing.tax (%):' },
        footerOverhead: { cellValue: '23.57%', translatedHeader: 'estimateExport.finalPricing.overhead (%):' },
        footerMarkup: { cellValue: '58.97%', translatedHeader: 'estimateExport.finalPricing.markup (%):' }
      });
    });
  });
});
