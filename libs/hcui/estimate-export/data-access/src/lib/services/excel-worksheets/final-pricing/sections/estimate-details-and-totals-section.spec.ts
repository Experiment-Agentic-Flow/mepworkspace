import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateDetailsAndTotalsSection } from './estimate-details-and-totals-section';

describe('EstimateDetailsAndTotalsSection', () => {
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
        EstimateDetailsAndTotalsSection,
        TranslocoService
      ],
    });
  });

  describe('getData', () => {
    it('should return all estimate related data', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const estimateDetailsAndTotalsSection = TestBed.inject(EstimateDetailsAndTotalsSection);
      const closeOutState = <any>{
        labor: {
          directLaborTotalHours: 33
        },
        breakdown: {
          totalLaborHours: 15,
          unfactoredLaborHours: 5,
        },
        finalPricing: <any>{
          footerProjectTotal: 215.65,
          materialPricing: {
            total: 10.00,
          },
          laborPricing: {
            total: 10.00,
          },
          rentalEquipmentPricing: {
            total: 20.15,
            subtotal: 15.0,
            adjustment: 0.115,
          },
          generalExpensePricing: {
            total: 10.00,
          },
          subContractorsPricing: {
            total: 10.00,
          },
        },
      };
      const estimate = <any>{
        estimateid: '123456',
        currency: Currency.USD,
        name: "Test estimate",
        contentLanguage: "english",
        dueDate: new Date()
      };

      const estimateData = estimateDetailsAndTotalsSection.getData(closeOutState, estimate);

      const currentDate = new Date().toLocaleDateString(translocoService.getActiveLang());
      expect(estimateData).toEqual(<any>{
        estimateExport: { translatedHeader: 'en.estimateExport.finalPricing.estimateExport' },
        estimateName: { cellValue: 'Test estimate', translatedHeader: 'en.estimateExport.finalPricing.estimateName' },
        estimateNumber: { cellValue: '123456', translatedHeader: 'en.estimateExport.finalPricing.estimateNumber' },
        submitByDate: { cellValue: currentDate, translatedHeader: 'en.estimateExport.finalPricing.submitByDate' },
        exportDate: { cellValue: currentDate, translatedHeader: 'en.estimateExport.finalPricing.exportDate' },
        companyName: { translatedHeader: 'en.estimateExport.finalPricing.companyName' },
        companyContact: { translatedHeader: 'en.estimateExport.finalPricing.companyContact' },
        clientCompany: { translatedHeader: 'en.estimateExport.finalPricing.clientCompany' },
        clientCompanyContact: { translatedHeader: 'en.estimateExport.finalPricing.clientCompanyContact' },
        workDescription: { translatedHeader: 'en.estimateExport.finalPricing.workDescription' },
        contentLanguage: { cellValue: 'english', translatedHeader: 'en.estimateExport.finalPricing.contentLanguage' },
        laborUnits: {
          cellValue: undefined,
          translatedHeader: 'en.estimateExport.finalPricing.laborUnits',
          removableRowForRegion: ['UK', 'CH'],
        },
        measurementUnits: {
          cellValue: undefined,
          translatedHeader: 'en.estimateExport.finalPricing.measurementUnits',
          removableRowForRegion: ['UK', 'CH'],
        },
        globalFinalMarkupsAndTotal: { translatedHeader: 'en.estimateExport.finalPricing.globalFinalMarkupsAndTotal' },
        projectSubTotal: { cellValue: '60.15', translatedHeader: 'en.estimateExport.finalPricing.projectSubTotal ($):' },
        totalLabourHours: { cellValue: '43.000', translatedHeader: 'en.estimateExport.finalPricing.totalDirectLabourHours' },
        projectTotal: { cellValue: '215.65', translatedHeader: 'en.estimateExport.finalPricing.projectTotal ($):' },
      });
    });
  });
});
