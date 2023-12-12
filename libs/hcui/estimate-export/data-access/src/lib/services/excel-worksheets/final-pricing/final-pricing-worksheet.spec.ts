import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';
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
        FinalPricingWorksheet,
        provideTranslocoLocale(),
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
        ],
        [
          {
            subContractors: <any>{
              cellValue: null,
              translatedHeader: 'Subcontractors',
              childRows: [{translatedHeader: "Flooring", cellValue: "2,000.00"}]
            },
            subContractors_subtotal: <any>{
              cellValue: null,
              translatedHeader: 'Subcontractors Subtotal',
              removableRowForRegion: ['UK'],
            },
          },
          'UK',
        ],
        [
          {
            subContractors: <any>{
              cellValue: null,
              translatedHeader: 'Subcontractors',
              deleteRow: true
            },
            subContractors_subtotal: <any>{
              cellValue: null,
              translatedHeader: 'Subcontractors Subtotal',
              removableRowForRegion: ['UK'],
              deleteRow: true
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

          // build the fake Excel template
          const keys = Object.keys(finalPricingData);
          worksheet.getCell('A3').name = keys[0];
          worksheet.getCell('A3').value = finalPricingData[keys[0]].translatedHeader;
          worksheet.getCell('A4').name = keys[1];
          worksheet.getCell('A4').value = finalPricingData[keys[1]].translatedHeader;

          const fakeWorkBook = {
            getWorksheet(worksheetName) {
              return worksheet;
            },
          };
          spyOn(fakeWorkBook, 'getWorksheet').and.returnValue(worksheet);

          const finalPricingWorksheet = TestBed.inject(FinalPricingWorksheet);
          spyOn(finalPricingWorksheet, 'getFinalPricingData').and.returnValue(finalPricingData);
          let closeoutState = <any>{};
          if (finalPricingData[keys[0]]?.childRows?.length) {
            closeoutState = {sub: {groups: [{name: "Flooring", subContractors: [{lumpSum: 2000, using: true}]}]}};
          }
          const estimate = <any>{ region: region };

          finalPricingWorksheet.export(fakeWorkBook, closeoutState, estimate);

          expect(fakeWorkBook.getWorksheet).toHaveBeenCalledWith('Final Pricing');
          expect(worksheet.name).toEqual('estimateExport.finalPricing.finalPricingSheet');
          expect(worksheet).toBeTruthy();

          let i = 0;
          let didchildrow = false;
          worksheet.eachRow((row, rowNumber) => {
            const headerCell = worksheet.getCell('A' + rowNumber);
            const valueCell = worksheet.getCell('B' + rowNumber);
            expect(headerCell.name).toBeUndefined();
            if (! didchildrow && i == 1 && finalPricingData[keys[0]]?.childRows?.length) {
              expect(headerCell.value).toEqual(finalPricingData[keys[0]].childRows[0].translatedHeader);
              expect(valueCell.value).toEqual(finalPricingData[keys[0]].childRows[0].cellValue);
              didchildrow = true;
            }
            else {
              expect(valueCell.value).toEqual(finalPricingData[keys[i]].cellValue);
              expect(headerCell.value).toEqual(finalPricingData[keys[i]].translatedHeader);
              ++i;
            }
          });
        }
      );
  });
});
