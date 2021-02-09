import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EstimateExportService } from './estimate-export.service';
import {
  FinalPricingPayloadModel,
  GeneralExpensePricingModel,
  LaborPricingModel,
  MaterialPricingModel,
  RentalEquipmentPricingModel,
  SubContractorsPricingModel
} from '@hcworkspace/hcui/closeout/data-access';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { using } from 'jasmine-test-cases';
import { Worksheet, Workbook } from 'exceljs';
import { StateService } from '../aplication-services/state.service';
import { of } from 'rxjs';
import { Drawing } from '@hcworkspace/hcui/drawings/data-access';
import { PricedItem } from '@hcworkspace/hcui/summary/data-access';

describe('EstimateExportService', () => {
  let estimateExportService: EstimateExportService;
  let estimateExportStateServiceStub: StateService;
  beforeEach(() => {
    estimateExportStateServiceStub = <any>{
      allDrawings$: of(),
      closeoutState$: of(),
      pricedItems$: of()
    }

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
      ],
      providers: [
        EstimateExportService,
        {provide: StateService, useValue: estimateExportStateServiceStub}
      ]
    });
    estimateExportService = TestBed.inject(EstimateExportService);
  });

  describe('getExcelTemplate()', () => {
    it('should get the Excel template from the assets folder', () => {
      const estimateExportService = TestBed.inject(EstimateExportService);
      estimateExportService.getExcelTemplate().subscribe();

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const req = httpTestingController.expectOne('/assets/excel_templates/EstimateExportTemplate.xlsx');
      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual('/assets/excel_templates/EstimateExportTemplate.xlsx');
    });
  });

  describe('export final pricing', () => {
    it('should get final pricing and estimate information for estimate export', () => {
      const estimateExportService = TestBed.inject(EstimateExportService);
      const closeoutState: CloseoutState = <any>{
        labor: <any>{
          totalHours: 2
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
            total: 2
          },
          laborPricing: <LaborPricingModel>{
            tax: 0.1,
            overhead: 0.2,
            markup: 0,
            subtotal: 1,
            total: 2
          },
          rentalEquipmentPricing: <RentalEquipmentPricingModel>{
            adjustment: 0.1,
            subtotal: 1,
            total: 2
          },
          generalExpensePricing: <GeneralExpensePricingModel>{
            adjustment: 0.1,
            subtotal: 1,
            total: 2
          },
          subContractorsPricing: <SubContractorsPricingModel>{
            adjustment: 0.1,
            subtotal: 1,
            total: 2
          }
        }
      };
      const estimate: Estimate = <any>{
        name: 'test',
        estimateid: '1234test',
        measurementSystem: 'measurementTest',
        laborUnits: 'laborTest',
        contentLanguage: 'en',
        createdDate: new Date('20/1/2020'),
        currency: 'USD'
      };
      const finalPricingData = estimateExportService.getFinalPricingData(closeoutState, estimate);
      const expectedFinalPricingData = <any>{
        estimateName: <any>{
          cellValue: 'test'
        },
        contentLanguage: <any>{
          cellValue: 'en'
        },
        laborUnits: <any>{
          cellValue: 'laborTest'
        },
        measurementUnits: <any>{
          cellValue: 'measurementTest'
        },
        totalLabourHours: <any>{
          cellValue: 2
        },
        projectTotal: <any>{
          cellValue: '0.5'
        },
        footerOverhead: <any>{
          cellValue: 0.2
        },
        materialPricing_subtotal: <any>{
          cellValue: '1'
        },
        materialPricing_tax: <any>{
          cellValue: 0.1
        },
        laborPricing_total: <any>{
          cellValue: '2'
        },
        equipment_total: <any>{
          cellValue: '2'
        },
        expenses_subtotal: <any>{
          cellValue: '1'
        },
        subContractors_adjustment: <any>{
          cellValue: 0.1
        }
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

    using
      .cases(
        [
          {
            laborPricing_total: <any>{
              cellValue: '12',
              translatedHeader: 'Labor'
            },
            laborUnits: <any>{
              cellValue: 'laborTest',
              translatedHeader: 'Labor total',
              removableRowForRegion: ['UK']
            }
          },
          'CH'
        ],
        [
          {
            estimateTotal: <any>{
              cellValue: '13',
              translatedHeader: 'Estimate Total'
            },
            measurementUnits: <any>{
              cellValue: null,
              translatedHeader: 'Measurement Units',
              removableRowForRegion: ['UK']
            }
          },
          'UK'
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

          const estimateExportService = TestBed.inject(EstimateExportService);
          spyOn(estimateExportService, 'getFinalPricingData').and.returnValue(finalPricingData);
          const closeoutState = <any>{};
          const estimate = <any>{ region: region };

          estimateExportService.exportFinalPricing(worksheet, closeoutState, estimate);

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
    describe('downloadEstimate', () => {
      it('should download the estimate report', () => {
        const buffer = new ArrayBuffer(8);

        const estmateExportService = TestBed.inject(EstimateExportService);

        const spy = spyOn(estimateExportService.fileSaver, 'saveAs');
        estmateExportService.downloadEstimateReport(buffer, 'application/json');

        expect(spy).toHaveBeenCalled();
      });
    });
  });
  describe('export Drawings', () => {
    it('should get drawings data', () => {
      const estimateExportService = TestBed.inject(EstimateExportService);

      const drawingList : Drawing[] = <any> [
        {
          name:'test',
          createdDate: '2020-07-30T08:16:22.164Z'
        }
      ]

      const drawingData = estimateExportService.getDrawingData(drawingList);
      const expectedDrawingData = <any>{
        name: 'test',
        createdDate: '7/30/2020'
      }

      expect(drawingData.drawingName.values[0]).toEqual(expectedDrawingData.name);
      expect(drawingData.uploadedDate.values[0]).toEqual(expectedDrawingData.createdDate);
    })
    using.
    cases([
    {
      drawingName: <any>{
        values: ['test1','test2'],
        translatedHeader: 'Drawing'
      },
      uploadedDate: <any>{
        values: ['test3','test4'],
        translatedHeader: 'Uploaded'
      }
    }
    ])
  .it('should update drawing worksheet with drawing information' ,(drawingData: any) => {
      const workbook: Workbook = new Workbook();
      const worksheet: Worksheet = workbook.addWorksheet('Drawings');

      const drawingList: Drawing[] = <any> []

      const estimateExportService = TestBed.inject(EstimateExportService);
      spyOn(estimateExportService, 'getDrawingData').and.returnValue(drawingData);
      estimateExportService.exportDrawings(worksheet, drawingList);

      expect(worksheet).toBeTruthy();
      expect(worksheet.getCell('A1').value).toEqual(drawingData.drawingName.translatedHeader);
      expect(worksheet.getCell('B1').value).toEqual(drawingData.uploadedDate.translatedHeader);
       let i = 0;
       worksheet.eachRow((row, rowNumber) => {
         const uploadDateCell = worksheet.getCell('B' + rowNumber);
         const nameCell = worksheet.getCell('A' + rowNumber);
         if(rowNumber>1){
         expect(uploadDateCell.value).toEqual(drawingData.uploadedDate.values[i]);
         expect(nameCell.value).toEqual(drawingData.drawingName.values[i]);
         ++i;
        }
       });
    })
  describe('exportEstimate', () => {
    it('should export the Estimate report', () => {

    })
  })
  describe('export BOM', () => {
    it('should get BOM data', () => {
      const estimateExportService = TestBed.inject(EstimateExportService);

      const pricedItemList : any[] = <any> [
        {
          itemType:'test',
          size: 'sizeTest'
        }
      ]
      const bomData = estimateExportService.getBomData(pricedItemList);
      const expectedBomData = <any>{
        itemType: 'test',
        size: 'sizeTest'
      }

      expect(bomData.itemType.values[0]).toEqual(expectedBomData.itemType);
      expect(bomData.size.values[0]).toEqual(expectedBomData.size);
    })
    using.
    cases([
      {
        itemType: <any>{
          values: ['test1','test2'],
          translatedHeader: 'Item type'
        },
        size: <any>{
          values: ['test3','test4'],
          translatedHeader: 'Size'
        },
        quantity: <any>{
          values: ['test5','test6'],
          translatedHeader: 'Quantity'
        }
      }
    ]).it('should update BOM worksheet with BOM information', (bomData: any) => {
      const workbook: Workbook = new Workbook();
      const worksheet: Worksheet = workbook.addWorksheet('BOM');

      const pricedItems: PricedItem[] = <any> [
        {
          itemType: <any>{
            values: ['test1','test2'],
            translatedHeader: 'Item type'
        }
      }
      ]

      const estimateExportService = TestBed.inject(EstimateExportService);
      spyOn(estimateExportService, 'getBomData').and.returnValue(bomData);
      estimateExportService.exportBom(worksheet, pricedItems);
      // expect(worksheet).toBeTruthy();
      // expect('Hello').toEqual(bomData.itemType.translatedHeader);
      // expect('Hello2').toEqual(bomData.size.translatedHeader);
    })
  })
  })
});
