import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateDetailsAndTotalsSection } from './estimate-details-and-totals-section';
import { CellFormat } from '../../../../models/cell-format.enum';

describe('EstimateDetailsAndTotalsSection', () => {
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
      providers: [EstimateDetailsAndTotalsSection, TranslocoService, provideTranslocoLocale()],
    });
  });

  describe('getData', () => {
    it('should return all estimate related data', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const estimateDetailsAndTotalsSection = TestBed.inject(EstimateDetailsAndTotalsSection);
      const closeOutState = <any>{
        labor: {
          directLaborTotalHours: 33,
        },
        breakdown: {
          totalLaborHours: 15,
          unfactoredLaborHours: 5,
        },
        finalPricing: <any>{
          footerProjectTotal: 215.65,
          materialPricing: {
            total: 10.0,
          },
          laborPricing: {
            total: 10.0,
          },
          rentalEquipmentPricing: {
            total: 20.15,
            subtotal: 15.0,
            adjustment: 0.115,
          },
          generalExpensePricing: {
            total: 10.0,
          },
          subContractorsPricing: {
            total: 10.0,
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

      const estimateData = estimateDetailsAndTotalsSection.getData(closeOutState, estimate);

      const currentDate = new Date().toLocaleDateString(translocoService.getActiveLang());
      expect(estimateData).toEqual(<any>{
        estimateExport: { translatedHeader: 'estimateExport.finalPricing.estimateExport' },
        estimateName: { cellValue: 'Test estimate', translatedHeader: 'estimateExport.finalPricing.estimateName' },
        estimateNumber: { cellValue: '123456', translatedHeader: 'estimateExport.finalPricing.estimateNumber' },
        submitByDate: { cellValue: currentDate, translatedHeader: 'estimateExport.finalPricing.submitByDate' },
        exportDate: { cellValue: currentDate, translatedHeader: 'estimateExport.finalPricing.exportDate' },
        companyName: { translatedHeader: 'estimateExport.finalPricing.companyName' },
        companyContact: { translatedHeader: 'estimateExport.finalPricing.companyContact' },
        clientCompany: { translatedHeader: 'estimateExport.finalPricing.clientCompany' },
        clientCompanyContact: { translatedHeader: 'estimateExport.finalPricing.clientCompanyContact' },
        workDescription: { translatedHeader: 'estimateExport.finalPricing.workDescription' },
        contentLanguage: { cellValue: 'english', translatedHeader: 'estimateExport.finalPricing.contentLanguage' },
        laborUnits: {
          cellValue: undefined,
          translatedHeader: 'estimateExport.finalPricing.laborUnits',
          removableRowForRegion: ['UK'],
        },
        measurementUnits: {
          cellValue: undefined,
          translatedHeader: 'estimateExport.finalPricing.measurementUnits',
          removableRowForRegion: ['UK'],
        },
        globalFinalMarkupsAndTotal: { translatedHeader: 'estimateExport.finalPricing.globalFinalMarkupsAndTotal' },
        projectSubTotal: {
          cellValue: 60.15,
          translatedHeader: 'estimateExport.finalPricing.projectSubTotal ($):',
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        totalLabourHours: {
          cellValue: 43,
          translatedHeader: 'estimateExport.finalPricing.totalDirectLabourHours',
          cellFormat: CellFormat.ThreeDecimalsWithComma,
        },
        projectTotal: {
          cellValue: 215.65,
          translatedHeader: 'estimateExport.finalPricing.projectTotal ($):',
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
      });
    });
  });
});
