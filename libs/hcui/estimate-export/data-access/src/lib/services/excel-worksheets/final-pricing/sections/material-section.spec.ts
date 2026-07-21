import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { MaterialSection } from './material-section';
import { CellFormat } from '../../../../models/cell-format.enum';

describe('MaterialSection', () => {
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
      providers: [MaterialSection, TranslocoService, provideTranslocoLocale()],
    });
  });

  describe('getData', () => {
    it('should return all material related data', () => {
      const materialSection = TestBed.inject(MaterialSection);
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
          materialPricing: {
            total: 20.15,
            subtotal: 15.0,
            adjustment: 0.115,
            tax: 0.2001,
            overhead: 0.23789,
            markup: 0.198745,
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

      const materialData = materialSection.getData(closeOutState, estimate);

      expect(materialData).toEqual(<any>{
        material: { translatedHeader: 'estimateExport.finalPricing.material' },
        materialPricing_subtotal: {
          cellValue: 15,
          translatedHeader: 'estimateExport.finalPricing.subtotal ($):',
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        materialPricing_tax: {
          cellValue: '20.01%',
          translatedHeader: 'estimateExport.finalPricing.tax (%):',
          removableRowForRegion: ['UK'],
        },
        materialPricing_overhead: {
          cellValue: '23.79%',
          translatedHeader: 'estimateExport.finalPricing.overhead (%):',
          removableRowForRegion: ['UK'],
        },
        materialPricing_markup: { cellValue: '19.87%', translatedHeader: 'estimateExport.finalPricing.markup (%):' },
        materialPricing_total: {
          cellValue: 20.15,
          translatedHeader: 'estimateExport.finalPricing.total ($):',
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
      });
    });
  });
});
