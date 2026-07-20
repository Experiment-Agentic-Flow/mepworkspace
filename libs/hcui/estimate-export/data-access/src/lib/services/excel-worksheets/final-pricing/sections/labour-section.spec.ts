import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { LabourSection } from './labour-section';
import { CellFormat } from '../../../../models/cell-format.enum';

describe('LabourSection', () => {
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
      providers: [LabourSection, TranslocoService, provideTranslocoLocale()],
    });
  });

  describe('getData', () => {
    it('should return all labour related data', () => {
      const labourSection = TestBed.inject(LabourSection);
      const closeOutState = <any>{
        labor: {
          totalHours: 10,
          crewCostPerHour: 37.45,
          directLaborCostTotal: 1052.65,
          indirectLaborCrewItemList: [
            {
              description: 'foreman',
              hours: 10,
              hourlyCost: 35.25,
              total: 352.5,
            },
            {
              description: 'Project Manager',
              hours: 5,
              hourlyCost: 49.56,
              total: 247.8,
            },
          ],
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
          laborPricing: {
            total: 20.15,
            subtotal: 15.0,
            adjustment: 0.115,
            tax: 0.2001,
            overhead: 0.23789,
            markup: 0.198745,
            indirectLaborTotalCost: 600.3,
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

      const labourData = labourSection.getData(closeOutState, estimate);

      expect(labourData).toEqual(<any>{
        directLabour: { translatedHeader: 'estimateExport.finalPricing.directLabour' },
        laborPricing_subtotal: {
          cellValue: 15,
          translatedHeader: 'estimateExport.finalPricing.labourSubTotal ($):',
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        laborPricing_tax: {
          cellValue: '20.01%',
          translatedHeader: 'estimateExport.finalPricing.tax (%):',
          removableRowForRegion: ['UK'],
        },
        laborPricing_overhead: {
          cellValue: '23.79%',
          translatedHeader: 'estimateExport.finalPricing.overhead (%):',
          removableRowForRegion: ['UK'],
        },
        laborPricing_markup: { cellValue: '19.87%', translatedHeader: 'estimateExport.finalPricing.markup (%):' },
        laborPricing_total: {
          cellValue: 20.15,
          translatedHeader: 'estimateExport.finalPricing.total ($):',
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        averageCrewRate: {
          cellValue: 37.45,
          translatedHeader: 'estimateExport.finalPricing.averageCrewRate ($):',
          childRows: [],
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        directLabourSubTotal: {
          cellValue: 1427.15,
          translatedHeader: 'estimateExport.finalPricing.directLabourSubTotal ($):',
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        indirectLabour: {
          translatedHeader: 'estimateExport.finalPricing.indirectLabour',
          childRows: [
            {
              translatedHeader: 'foreman (10 estimateExport.finalPricing.hrs @ 35.25)',
              cellValue: 352.5,
              cellFormat: CellFormat.TwoDecimalsWithComma,
            },
            {
              translatedHeader: 'Project Manager (5 estimateExport.finalPricing.hrs @ 49.56)',
              cellValue: 247.8,
              cellFormat: CellFormat.TwoDecimalsWithComma,
            },
          ],
        },
        indirectLabourSubTotal: {
          cellValue: 600.3,
          translatedHeader: 'estimateExport.finalPricing.indirectLabourSubTotal ($):',
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
      });
    });

    it('should return all labour related data with calculated crew rate', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const spy = jest.spyOn(translocoService, 'translate');
      const labourSection = TestBed.inject(LabourSection);
      const closeOutState = <any>{
        labor: {
          totalHours: 10,
          crewCostPerHour: 37.45,
          directLaborCostTotal: 1052.65,
          indirectLaborCrewItemList: [
            {
              description: 'foreman',
              hours: 10,
              hourlyCost: 35.25,
              total: 352.5,
            },
            {
              description: 'Project Manager',
              hours: 5,
              hourlyCost: 49.56,
              total: 247.8,
            },
          ],
          crewItemList: [
            { quantity: 1, total: 100.0, description: 'Journeyman' },
            { quantity: 1, total: 200.0, description: 'Apprentice' },
          ],
          rateType: 0,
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
          laborPricing: {
            total: 20.15,
            subtotal: 15.0,
            adjustment: 0.115,
            tax: 0.2001,
            overhead: 0.23789,
            markup: 0.198745,
            indirectLaborTotalCost: 600.3,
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

      const labourData = labourSection.getData(closeOutState, estimate);

      expect(spy.mock.calls[0]).toEqual([
        'estimateExport.finalPricing.quantityEqualsCrewItemQuantity',
        { crewItemDescription: 'Journeyman', crewItemQuantity: 1 },
      ]);
      expect(spy.mock.calls[1]).toEqual([
        'estimateExport.finalPricing.quantityEqualsCrewItemQuantity',
        { crewItemDescription: 'Apprentice', crewItemQuantity: 1 },
      ]);
      expect(labourData).toEqual(<any>{
        directLabour: { translatedHeader: 'estimateExport.finalPricing.directLabour' },
        laborPricing_subtotal: {
          cellValue: 15,
          translatedHeader: 'estimateExport.finalPricing.labourSubTotal ($):',
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        laborPricing_tax: {
          cellValue: '20.01%',
          translatedHeader: 'estimateExport.finalPricing.tax (%):',
          removableRowForRegion: ['UK'],
        },
        laborPricing_overhead: {
          cellValue: '23.79%',
          translatedHeader: 'estimateExport.finalPricing.overhead (%):',
          removableRowForRegion: ['UK'],
        },
        laborPricing_markup: { cellValue: '19.87%', translatedHeader: 'estimateExport.finalPricing.markup (%):' },
        laborPricing_total: {
          cellValue: 20.15,
          translatedHeader: 'estimateExport.finalPricing.total ($):',
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        averageCrewRate: {
          cellValue: 37.45,
          translatedHeader: 'estimateExport.finalPricing.calculatedCrewRate ($):',
          childRows: [
            {
              cellValue: 100,
              translatedHeader: 'estimateExport.finalPricing.quantityEqualsCrewItemQuantity',
              cellFormat: CellFormat.TwoDecimalsWithComma,
            },
            {
              cellValue: 200,
              translatedHeader: 'estimateExport.finalPricing.quantityEqualsCrewItemQuantity',
              cellFormat: CellFormat.TwoDecimalsWithComma,
            },
          ],
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        directLabourSubTotal: {
          cellValue: 1427.15,
          translatedHeader: 'estimateExport.finalPricing.directLabourSubTotal ($):',
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        indirectLabour: {
          translatedHeader: 'estimateExport.finalPricing.indirectLabour',
          childRows: [
            {
              translatedHeader: 'foreman (10 estimateExport.finalPricing.hrs @ 35.25)',
              cellValue: 352.5,
              cellFormat: CellFormat.TwoDecimalsWithComma,
            },
            {
              translatedHeader: 'Project Manager (5 estimateExport.finalPricing.hrs @ 49.56)',
              cellValue: 247.8,
              cellFormat: CellFormat.TwoDecimalsWithComma,
            },
          ],
        },
        indirectLabourSubTotal: {
          cellValue: 600.3,
          translatedHeader: 'estimateExport.finalPricing.indirectLabourSubTotal ($):',
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
      });
    });
  });
});
