import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  BreakdownPayloadModel,
  FinalPricingPayloadModel,
  GeneralExpensePricingModel,
  LaborPricingModel,
  MaterialPricingModel,
  RentalEquipmentPricingModel,
  SubContractorsPricingModel,
} from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { using } from 'jasmine-test-cases';
import { Worksheet, Workbook } from 'exceljs';
import { FinalPricingWorksheet } from './final-pricing-worksheet';
import { EstimateDetailsAndTotalsSection } from './sections/estimate-details-and-totals-section';
import { EquipmentSection } from './sections/equipment-section';
import { ExpensesSection } from './sections/expenses-section';
import { FinalMarkupSection } from './sections/final-markup-section';
import { LabourSection } from './sections/labour-section';
import { MaterialSection } from './sections/material-section';
import { SubContractorsSection } from './sections/sub-contractors-section';

describe('FinalPricingWorksheet', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      providers: [
        FinalPricingWorksheet,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('getFinalPricingData', () => {
    it('should get final pricing data', () => {
      const estimateDetailsAndTotalsData = <any>{
        estimateName: <any>{
          cellValue: 'test estimate',
        },
      };
      const finalMarkupData = <any>{
        finalTotalMarkup: <any>{
          translatedHeader: 'Final Markup',
        },
      };
      const materialData = <any>{
        material: <any>{
          translatedHeader: 'Material Data',
        },
      };
      const labourData = <any>{
        labor: <any>{
          translatedHeader: 'Labor Data',
        },
      };
      const equipmentData = <any>{
        equipment: <any>{
          translatedHeader: 'Equipment Data',
        },
      };
      const expensesData = <any>{
        expenses: <any>{
          translatedHeader: 'Expenses Data',
        },
      };
      const subContractorsData = <any>{
        subContractors: <any>{
          translatedHeader: 'Sub Contractor Data',
        },
      };

      spyOn(EstimateDetailsAndTotalsSection.prototype, 'getData').and.returnValue(estimateDetailsAndTotalsData);
      spyOn(FinalMarkupSection.prototype, 'getData').and.returnValue(finalMarkupData);
      spyOn(MaterialSection.prototype, 'getData').and.returnValue(materialData);
      spyOn(LabourSection.prototype, 'getData').and.returnValue(labourData);
      spyOn(EquipmentSection.prototype, 'getData').and.returnValue(equipmentData);
      spyOn(ExpensesSection.prototype, 'getData').and.returnValue(expensesData);
      spyOn(SubContractorsSection.prototype, 'getData').and.returnValue(subContractorsData);

      const closeOutState = <any>{
        labor: <any>{
          totalHours: 2,
        },
      };
      const estimate = <any>{ id: '123456' };
      const finalPricingWorksheet = TestBed.inject(FinalPricingWorksheet);

      const finalPricingData = finalPricingWorksheet.getFinalPricingData(closeOutState, estimate);

      expect(EstimateDetailsAndTotalsSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate);
      expect(FinalMarkupSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate);
      expect(MaterialSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate);
      expect(LabourSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate);
      expect(EquipmentSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate);
      expect(ExpensesSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate);
      expect(SubContractorsSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate);

      expect(finalPricingData).toEqual(<any>{
        estimateName: <any>{
          cellValue: 'test estimate',
        },
        finalTotalMarkup: <any>{
          translatedHeader: 'Final Markup',
        },
        material: <any>{
          translatedHeader: 'Material Data',
        },
        labor: <any>{
          translatedHeader: 'Labor Data',
        },
        equipment: <any>{
          translatedHeader: 'Equipment Data',
        },
        expenses: <any>{
          translatedHeader: 'Expenses Data',
        },
        subContractors: <any>{
          translatedHeader: 'Sub Contractor Data',
        },
      });
    });
  });

  describe('getFinalPricingData', () => {
    it('should get final pricing data', () => {
      const finalPricingWorksheet = TestBed.inject(FinalPricingWorksheet);
      const closeoutState: CloseoutState = <any>{
        labor: <any>{
          totalHours: 2,
        },
        finalPricing: <FinalPricingPayloadModel>{
          footerTax: 0.3,
          footerOverhead: 0.2,
          footerMarkup: 0.1,
          footerProjectTotal: 0.5,
          materialPricing: <MaterialPricingModel>{
            tax: 0.1,
            overhead: 0.2,
            markup: 0,
            subtotal: 1,
            total: 2,
          },
          laborPricing: <LaborPricingModel>{
            tax: 0.1,
            overhead: 0.2,
            markup: 0,
            subtotal: 1,
            total: 2,
          },
          rentalEquipmentPricing: <RentalEquipmentPricingModel>{
            adjustment: 0.1,
            subtotal: 1,
            total: 2,
          },
          generalExpensePricing: <GeneralExpensePricingModel>{
            adjustment: 0.1,
            subtotal: 1,
            total: 2,
          },
          subContractorsPricing: <SubContractorsPricingModel>{
            adjustment: 0.1,
            subtotal: 1,
            total: 2,
          },
        },
        breakdown: <BreakdownPayloadModel>{
          totalLaborHours: 10,
          unfactoredLaborHours: 5,
        },
      };
      const estimate: Estimate = <any>{
        name: 'test',
        estimateid: '1234test',
        measurementSystem: 'measurementTest',
        laborUnits: 'laborTest',
        contentLanguage: 'en',
        createdDate: new Date('20/1/2020'),
        currency: 'USD',
      };
      const finalPricingData = finalPricingWorksheet.getFinalPricingData(closeoutState, estimate);
      const expectedFinalPricingData = <any>{
        estimateName: <any>{
          cellValue: 'test',
        },
        contentLanguage: <any>{
          cellValue: 'en',
        },
        laborUnits: <any>{
          cellValue: 'laborTest',
        },
        measurementUnits: <any>{
          cellValue: 'measurementTest',
        },
        totalLabourHours: <any>{
          cellValue: '7.000',
        },
        projectTotal: <any>{
          cellValue: '0.50',
        },
        footerOverhead: <any>{
          cellValue: '20%',
        },
        materialPricing_subtotal: <any>{
          cellValue: '1.00',
        },
        materialPricing_tax: <any>{
          cellValue: '10%',
        },
        laborPricing_total: <any>{
          cellValue: '2.00',
        },
        equipment_total: <any>{
          cellValue: '2.00',
        },
        expenses_subtotal: <any>{
          cellValue: '1.00',
        },
        subContractors_adjustment: <any>{
          cellValue: '10%',
        },
      };
      expect(finalPricingData.estimateName).toEqual(jasmine.objectContaining(expectedFinalPricingData.estimateName));
      expect(finalPricingData.contentLanguage).toEqual(
        jasmine.objectContaining(expectedFinalPricingData.contentLanguage)
      );
      expect(finalPricingData.laborUnits).toEqual(jasmine.objectContaining(expectedFinalPricingData.laborUnits));
      expect(finalPricingData.measurementUnits).toEqual(
        jasmine.objectContaining(expectedFinalPricingData.measurementUnits)
      );
      expect(finalPricingData.totalLabourHours).toEqual(
        jasmine.objectContaining(expectedFinalPricingData.totalLabourHours)
      );
      expect(finalPricingData.projectTotal).toEqual(jasmine.objectContaining(expectedFinalPricingData.projectTotal));
      expect(finalPricingData.footerOverhead).toEqual(
        jasmine.objectContaining(expectedFinalPricingData.footerOverhead)
      );
      expect(finalPricingData.materialPricing_subtotal).toEqual(
        jasmine.objectContaining(expectedFinalPricingData.materialPricing_subtotal)
      );
      expect(finalPricingData.materialPricing_tax).toEqual(
        jasmine.objectContaining(expectedFinalPricingData.materialPricing_tax)
      );
      expect(finalPricingData.laborPricing_total).toEqual(
        jasmine.objectContaining(expectedFinalPricingData.laborPricing_total)
      );
      expect(finalPricingData.equipment_total).toEqual(
        jasmine.objectContaining(expectedFinalPricingData.equipment_total)
      );
      expect(finalPricingData.expenses_subtotal).toEqual(
        jasmine.objectContaining(expectedFinalPricingData.expenses_subtotal)
      );
      expect(finalPricingData.subContractors_adjustment).toEqual(
        jasmine.objectContaining(expectedFinalPricingData.subContractors_adjustment)
      );
    });
  });

  describe('export', () => {
    using
      .cases(
        [
          {
            laborPricing_total: <any>{
              cellValue: '12',
              translatedHeader: 'Labor',
            },
            laborUnits: <any>{
              cellValue: 'laborTest',
              translatedHeader: 'Labor total',
              removableRowForRegion: ['UK'],
            },
          },
          'CH',
        ],
        [
          {
            estimateTotal: <any>{
              cellValue: '13',
              translatedHeader: 'Estimate Total',
            },
            measurementUnits: <any>{
              cellValue: null,
              translatedHeader: 'Measurement Units',
              removableRowForRegion: ['UK'],
            },
          },
          'UK',
        ]
      )
      .it(
        'should update final pricing worksheet with final pricing and estimate information',
        (finalPricingData, region) => {
          const workbook: Workbook = new Workbook();
          const worksheet: Worksheet = workbook.addWorksheet('Final Pricing');

          const keys = Object.keys(finalPricingData);
          worksheet.getCell('A3').name = keys[0];
          worksheet.getCell('A3').value = finalPricingData[keys[0]].translatedHeader;
          worksheet.getCell('A4').name = keys[1];
          worksheet.getCell('A4').value = finalPricingData[keys[1]].translatedHeader;

          const fakeWorkBook = {
            getWorksheet(worksheetName) {
              console.log('getworksheet', worksheetName);
              console.log('headerName', worksheet.getCell('A3').name);
              return worksheet;
            },
          };

          const finalPricingWorksheet = TestBed.inject(FinalPricingWorksheet);
          spyOn(finalPricingWorksheet, 'getFinalPricingData').and.returnValue(finalPricingData);
          const closeoutState = <any>{};
          const estimate = <any>{ region: region };

          finalPricingWorksheet.export(fakeWorkBook, closeoutState, estimate);

          expect(worksheet).toBeTruthy();

          let i = 0;
          worksheet.eachRow((row, rowNumber) => {
            const valueCell = worksheet.getCell('B' + rowNumber);
            const headerCell = worksheet.getCell('A' + rowNumber);

            expect(valueCell.value).toEqual(finalPricingData[keys[i]].cellValue);
            expect(headerCell.value).toEqual(finalPricingData[keys[i]].translatedHeader);
            ++i;
          });
        }
      );
  });
});
