import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { SubContractorsSection } from './sub-contractors-section';
import { CellFormat } from '../../../../models/cell-format.enum';

describe('SubContractorsSection', () => {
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
        SubContractorsSection,
        TranslocoService,
        provideTranslocoLocale(),
      ],
    });
  });

  describe('getData', () => {
    it('should return all sub contractor related data', () => {
      const subContractorsSection = TestBed.inject(SubContractorsSection);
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
          subContractorsPricing: {
            total: 20.15,
            subtotal: 15.0,
            adjustment: 0.115,
            tax: 0.2001,
            overhead: 0.23789,
            markup: 0.198745,
          },
        },
        sub: {
          groups: [
            {
              name: 'Flooring',
              subContractors: [
                { lumpSum: 1000, using: true },
                { lumpSum: 1001, using: false },
              ],
              total: 1000,
            },
            {
              name: 'Roofing',
              subContractors: [
                { lumpSum: 2001, using: false },
                { lumpSum: 2000, using: true },
              ],
              total: 2000,
            },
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

      const subContractorsData = subContractorsSection.getData(closeOutState, estimate);

      expect(subContractorsData).toEqual(<any>{
        subContractors: {
          translatedHeader: 'estimateExport.finalPricing.subContractors',
          childRows: [
            { cellValue: 1000, translatedHeader: 'Flooring', cellFormat: CellFormat.TwoDecimalsWithComma },
            { cellValue: 2000, translatedHeader: 'Roofing', cellFormat: CellFormat.TwoDecimalsWithComma },
          ],
          deleteRow: false,
        },
        subContractors_total: {
          cellValue: 20.15,
          translatedHeader: 'estimateExport.finalPricing.total ($):',
          deleteRow: false, 
          cellFormat: CellFormat.TwoDecimalsWithComma
        },
        subContractors_subtotal: {
          cellValue: 15,
          translatedHeader: 'estimateExport.finalPricing.subtotal ($):',
          deleteRow: false, 
          cellFormat: CellFormat.TwoDecimalsWithComma
        },
        subContractors_adjustment: {
          cellValue: '11.5%',
          translatedHeader: 'estimateExport.finalPricing.adjustment (%):',
          deleteRow: false,
        },
      });
    });

    it('should delete sub contractor related data', () => {
      const subContractorsSection = TestBed.inject(SubContractorsSection);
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
          subContractorsPricing: {
            total: 20.15,
            subtotal: 15.0,
            adjustment: 0.115,
            tax: 0.2001,
            overhead: 0.23789,
            markup: 0.198745,
          },
        },
        sub: {
          groups: [
            { name: 'Flooring', subContractors: [] },
            { name: 'Roofing', subContractors: [] },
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

      const subContractorsData = subContractorsSection.getData(closeOutState, estimate);

      expect(subContractorsData).toEqual(<any>{
        subContractors: {
          translatedHeader: 'estimateExport.finalPricing.subContractors',
          childRows: [],
          deleteRow: true,
        },
        subContractors_total: {
          cellValue: 20.15,
          translatedHeader: 'estimateExport.finalPricing.total ($):',
          deleteRow: true, 
          cellFormat: CellFormat.TwoDecimalsWithComma
        },
        subContractors_subtotal: {
          cellValue: 15,
          translatedHeader: 'estimateExport.finalPricing.subtotal ($):',
          deleteRow: true, 
          cellFormat: CellFormat.TwoDecimalsWithComma
        },
        subContractors_adjustment: {
          cellValue: '11.5%',
          translatedHeader: 'estimateExport.finalPricing.adjustment (%):',
          deleteRow: true,
        },
      });
    });
  });
});
