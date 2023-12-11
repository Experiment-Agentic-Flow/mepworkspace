import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { LabourSection } from './labour-section';

describe('LabourSection', () => {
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
        LabourSection,
        TranslocoService,
      ],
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
            indirectLaborTotalCost: 600.3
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
        directLabour: { translatedHeader: 'en.estimateExport.finalPricing.directLabour' },
        laborPricing_subtotal: {
          cellValue: '15.00',
          translatedHeader: 'en.estimateExport.finalPricing.labourSubTotal ($):',
        },
        laborPricing_tax: {
          cellValue: '20.01%',
          translatedHeader: 'en.estimateExport.finalPricing.tax (%):',
          removableRowForRegion: ['UK'],
        },
        laborPricing_overhead: {
          cellValue: '23.79%',
          translatedHeader: 'en.estimateExport.finalPricing.overhead (%):',
          removableRowForRegion: ['UK'],
        },
        laborPricing_markup: { cellValue: '19.87%', translatedHeader: 'en.estimateExport.finalPricing.markup (%):' },
        laborPricing_total: { cellValue: '20.15', translatedHeader: 'en.estimateExport.finalPricing.total ($):' },
        averageCrewRate: {
          cellValue: '37.45',
          translatedHeader: 'en.estimateExport.finalPricing.averageCrewRate ($):',
          childRows: [],
        },
        directLabourSubTotal: {
          cellValue: '1,427.15',
          translatedHeader: 'en.estimateExport.finalPricing.directLabourSubTotal ($):',
        },
        indirectLabour: {
          translatedHeader: 'en.estimateExport.finalPricing.indirectLabour',
          childRows: [
            {
              translatedHeader: 'foreman (10 en.estimateExport.finalPricing.hrs @ 35.25)',
              cellValue: '352.50',
            },
            {
              translatedHeader: 'Project Manager (5 en.estimateExport.finalPricing.hrs @ 49.56)',
              cellValue: '247.80',
            },
          ],
        },
        indirectLabourSubTotal: {
          cellValue: '600.30',
          translatedHeader: 'en.estimateExport.finalPricing.indirectLabourSubTotal ($):',
        }
      });
    });

    it('should return all labour related data with calculated crew rate', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const spy = spyOn(translocoService, "translate").and.callThrough()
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
            { quantity: 1, total: 100.00, description: 'Journeyman' },
            { quantity: 1, total: 200.00, description: 'Apprentice' },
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
            indirectLaborTotalCost: 600.3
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

      expect(spy.calls.argsFor(0)).toEqual([ 'estimateExport.finalPricing.quantityEqualsCrewItemQuantity', { crewItemDescription: 'Journeyman', crewItemQuantity: 1 } ]);
      expect(spy.calls.argsFor(1)).toEqual([ 'estimateExport.finalPricing.quantityEqualsCrewItemQuantity', { crewItemDescription: 'Apprentice', crewItemQuantity: 1 } ]);
      expect(labourData).toEqual(<any>{
        directLabour: { translatedHeader: 'en.estimateExport.finalPricing.directLabour' },
        laborPricing_subtotal: {
          cellValue: '15.00',
          translatedHeader: 'en.estimateExport.finalPricing.labourSubTotal ($):',
        },
        laborPricing_tax: {
          cellValue: '20.01%',
          translatedHeader: 'en.estimateExport.finalPricing.tax (%):',
          removableRowForRegion: ['UK'],
        },
        laborPricing_overhead: {
          cellValue: '23.79%',
          translatedHeader: 'en.estimateExport.finalPricing.overhead (%):',
          removableRowForRegion: ['UK'],
        },
        laborPricing_markup: { cellValue: '19.87%', translatedHeader: 'en.estimateExport.finalPricing.markup (%):' },
        laborPricing_total: { cellValue: '20.15', translatedHeader: 'en.estimateExport.finalPricing.total ($):' },
        averageCrewRate: {
          cellValue: '37.45',
          translatedHeader: 'en.estimateExport.finalPricing.calculatedCrewRate ($):',
          childRows: [
            { cellValue: '100.00', translatedHeader: 'en.estimateExport.finalPricing.quantityEqualsCrewItemQuantity' },
            { cellValue: '200.00', translatedHeader: 'en.estimateExport.finalPricing.quantityEqualsCrewItemQuantity' },
          ]
        },
        directLabourSubTotal: {
          cellValue: '1,427.15',
          translatedHeader: 'en.estimateExport.finalPricing.directLabourSubTotal ($):',
        },
        indirectLabour: {
          translatedHeader: 'en.estimateExport.finalPricing.indirectLabour',
          childRows: [
            {
              translatedHeader: 'foreman (10 en.estimateExport.finalPricing.hrs @ 35.25)',
              cellValue: '352.50',
            },
            {
              translatedHeader: 'Project Manager (5 en.estimateExport.finalPricing.hrs @ 49.56)',
              cellValue: '247.80',
            },
          ],
        },
        indirectLabourSubTotal: {
          cellValue: '600.30',
          translatedHeader: 'en.estimateExport.finalPricing.indirectLabourSubTotal ($):',
        }
      });
    });
  });
});
