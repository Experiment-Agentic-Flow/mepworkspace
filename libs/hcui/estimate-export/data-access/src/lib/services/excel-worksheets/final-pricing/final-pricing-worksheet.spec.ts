import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Worksheet, Workbook } from 'exceljs';
import { FinalPricingWorksheet } from './final-pricing-worksheet';
import { EstimateDetailsAndTotalsSection } from './sections/estimate-details-and-totals-section';
import { EquipmentSection } from './sections/equipment-section';
import { ExpensesSection } from './sections/expenses-section';
import { FinalMarkupSection } from './sections/final-markup-section';
import { LabourSection } from './sections/labour-section';
import { MaterialSection } from './sections/material-section';
import { SubContractorsSection } from './sections/sub-contractors-section';
import { CellFormat } from '../../../models/cell-format.enum';
import { QuotesSection } from './sections/quotes-section';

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
      const quotessData = <any>{
        quotes: <any>{
          translatedHeader: 'Quotes Data',
        },
      };

      jest.spyOn(EstimateDetailsAndTotalsSection.prototype, 'getData').mockReturnValue(estimateDetailsAndTotalsData);
      jest.spyOn(FinalMarkupSection.prototype, 'getData').mockReturnValue(finalMarkupData);
      jest.spyOn(MaterialSection.prototype, 'getData').mockReturnValue(materialData);
      jest.spyOn(LabourSection.prototype, 'getData').mockReturnValue(labourData);
      jest.spyOn(EquipmentSection.prototype, 'getData').mockReturnValue(equipmentData);
      jest.spyOn(ExpensesSection.prototype, 'getData').mockReturnValue(expensesData);
      jest.spyOn(SubContractorsSection.prototype, 'getData').mockReturnValue(subContractorsData);
      jest.spyOn(QuotesSection.prototype, 'getData').mockReturnValue(quotessData);

      const closeOutState = <any>{
        labor: <any>{
          totalHours: 2,
        },
      };
      const estimate = <any>{ id: '123456' };
      const quotes = <any>{
        quotes: [{ description: "Test Quote", total: 1000 }]
      };
      const finalPricingWorksheet = TestBed.inject(FinalPricingWorksheet);
      const finalPricingData = finalPricingWorksheet.getFinalPricingData(closeOutState, estimate, quotes);

      expect(EstimateDetailsAndTotalsSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate);
      expect(FinalMarkupSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate);
      expect(MaterialSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate);
      expect(LabourSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate);
      expect(EquipmentSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate);
      expect(ExpensesSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate);
      expect(SubContractorsSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate);
      expect(QuotesSection.prototype.getData).toHaveBeenCalledWith(closeOutState, estimate, quotes);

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
        quotes: <any>{
          translatedHeader: 'Quotes Data',
        },
      });
    });
  });

  describe('export', () => {
    let testCases = [
      {
        finalPricingData: {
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
        region: 'UK',
      },
      {
        finalPricingData: {
          subContractors: <any>{
            cellValue: null,
            translatedHeader: 'Subcontractors',
            childRows: [{translatedHeader: "Flooring", cellValue: "2,000.00", cellFormat: CellFormat.TwoDecimalsWithComma}]
          },
          subContractors_subtotal: <any>{
            cellValue: null,
            translatedHeader: 'Subcontractors Subtotal',
            removableRowForRegion: ['UK'],
          },
        },
        region: 'UK',
      },
      {
        finalPricingData: {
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
        region: 'UK',
      }
    ];

    testCases.forEach((testCase) => {
      it(
        'should update final pricing worksheet with final pricing and estimate information',
        () => {
          const workbook: Workbook = new Workbook();
          const worksheet: Worksheet = workbook.addWorksheet('Final Pricing');

          // build the fake Excel template
          const keys = Object.keys(testCase.finalPricingData);
          worksheet.getCell('A3').name = keys[0];
          worksheet.getCell('A3').value = testCase.finalPricingData[keys[0]].translatedHeader;
          worksheet.getCell('A4').name = keys[1];
          worksheet.getCell('A4').value = testCase.finalPricingData[keys[1]].translatedHeader;

          const fakeWorkBook = {
            getWorksheet(worksheetName) {
              return worksheet;
            },
          };
          jest.spyOn(fakeWorkBook, 'getWorksheet').mockReturnValue(worksheet);

          const finalPricingWorksheet = TestBed.inject(FinalPricingWorksheet);
          jest.spyOn(finalPricingWorksheet, 'getFinalPricingData').mockReturnValue(<any>testCase.finalPricingData);
          let closeoutState = <any>{};
          if (testCase.finalPricingData[keys[0]]?.childRows?.length) {
            closeoutState = {sub: {groups: [{name: "Flooring", subContractors: [{lumpSum: 2000, using: true}]}]}};
          }
          const estimate = <any>{ region: testCase.region };
          const quotes = <any>{
            quotes: [{ description: "Test Quote", total: 1000 }]
          };

          finalPricingWorksheet.export(fakeWorkBook, closeoutState, estimate, quotes);

          expect(fakeWorkBook.getWorksheet).toHaveBeenCalledWith('Final Pricing');
          expect(worksheet.name).toEqual('estimateExport.finalPricing.finalPricingSheet');
          expect(worksheet).toBeTruthy();

          let i = 0;
          let didchildrow = false;
          worksheet.eachRow((row, rowNumber) => {
            const headerCell = worksheet.getCell('A' + rowNumber);
            const valueCell = worksheet.getCell('B' + rowNumber);
            expect(headerCell.name).toBeUndefined();
            if (! didchildrow && i == 1 && testCase.finalPricingData[keys[0]]?.childRows?.length) {
              expect(headerCell.value).toEqual(testCase.finalPricingData[keys[0]].childRows[0].translatedHeader);
              expect(valueCell.value).toEqual(testCase.finalPricingData[keys[0]].childRows[0].cellValue);
              expect(valueCell.style.numFmt).toEqual(CellFormat.TwoDecimalsWithComma);
              didchildrow = true;
            }
            else {
              expect(valueCell.value).toEqual(testCase.finalPricingData[keys[i]].cellValue);
              expect(headerCell.value).toEqual(testCase.finalPricingData[keys[i]].translatedHeader);
              ++i;
            }
          });
        }
      );
    });
  });
});
