import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EstimateExportService } from './estimate-export.service';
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
import { StateService } from '../aplication-services/state.service';
import { of } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { PricedItem } from '@hcworkspace/hcui/summary/data-access';
import { BomSheetTemplate, DrawingsSheetTemplate } from '../models/estimate-export-sheet.model';
import { Bom } from '../models/bom.model';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';

describe('EstimateExportService', () => {

  let estimateExportStateServiceStub: StateService;

  beforeEach(() => {
    estimateExportStateServiceStub = <any>{
      allDrawings$: of(),
      closeoutState$: of(),
      pricedItems$: of(),
      isSplitPriceLabourUnitEnabled$: of(),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        EstimateExportService,
        { provide: StateService, useValue: estimateExportStateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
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
      const finalPricingData = estimateExportService.getFinalPricingData(closeoutState, estimate);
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

        const estimateExportService = TestBed.inject(EstimateExportService);

        const spy = spyOn(estimateExportService.fileSaver, 'saveAs');
        estimateExportService.downloadEstimateReport(buffer, 'application/json');

        expect(spy).toHaveBeenCalled();
      });
    });
  });
  describe('export Drawings', () => {
    it('should get drawings data', () => {
      const estimateExportService = TestBed.inject(EstimateExportService);

      const drawingList: Drawing[] = <any>[
        {
          name: 'test',
          createdDate: '2020-07-30T08:16:22.164Z',
        },
      ];

      const drawingData = estimateExportService.getDrawingData(drawingList);
      const expectedDrawingData = <any>{
        name: 'test',
        createdDate: '7/30/2020',
      };

      expect(drawingData.drawingName.values[0]).toEqual(expectedDrawingData.name);
      expect(drawingData.uploadedDate.values[0]).toEqual(expectedDrawingData.createdDate);
    });

    it('should update drawing worksheet with drawing information', () => {
      const drawingData: DrawingsSheetTemplate = {
        drawingName: {
          values: ['test', 'testTestTesttestTestTesttestTestTest'],
          translatedHeader: 'Drawing',
        },
        uploadedDate: {
          values: ['test', 'testTestTesttestTestTesttestTestTest'],
          translatedHeader: 'Uploaded',
        },
      };
      const workbook: Workbook = new Workbook();
      const worksheet: Worksheet = workbook.addWorksheet('Drawings');

      const drawingList: Drawing[] = <any>[];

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
        if (rowNumber > 1) {
          expect(uploadDateCell.value).toEqual(drawingData.uploadedDate.values[i]);
          expect(nameCell.value).toEqual(drawingData.drawingName.values[i]);
          ++i;
        }
      });
    });
  });

  describe('export BOM', () => {
    it('should get BOM data', () => {
      const estimateExportService = TestBed.inject(EstimateExportService);

      const pricedItemList: any[] = <any>[
        {
          itemType: 'test',
          size: 'sizeTest',
        },
      ];

      const estimate: Estimate = <any>{
        name: 'test',
        estimateid: '1234test',
        measurementSystem: 'measurementTest',
        laborUnits: 'laborTest',
        contentLanguage: 'en',
        createdDate: new Date('20/1/2020'),
        currency: 'USD',
      };
      const bomData = estimateExportService.getBomData(pricedItemList, estimate);
      const expectedBomData = <any>{
        itemType: 'test',
        size: 'sizeTest',
      };

      expect(bomData.itemType.values[0]).toEqual(expectedBomData.itemType);
      expect(bomData.size.values[0]).toEqual(expectedBomData.size);
    });

    it('should update BOM worksheet with BOM information when PriceLaborUnit is not enabled', () => {  
    
      const estimate = <any>{ region: 'US', id: '1' };
      const bomData: BomSheetTemplate = {
        itemType: {
          values: ['test', 'itemTypeTestValue'],
          translatedHeader: 'Item type',
          removableColumnForRegion: ['CH'],
        },
        catalogNumber: {
          values: ['test', 'catalogNumberTestValue'],
          translatedHeader: 'Catalog Number',
        },
        itemDescription: {
          values: ['test', 'itemDescriptionTestValue'],
          translatedHeader: 'Item Description',
        },
        size: {
          values: ['test', 'sizeTestValue'],
          translatedHeader: 'Size',
          removableColumnForRegion: ['CH'],
        },
        manufacturer: {
          values: ['test', 'manufacturerTestValue'],
          translatedHeader: 'Manufacturer',
        },
        vendor: {
          values: ['test', 'vendorTestValue'],
          translatedHeader: 'Vendor',
        },
        quantity: {
          values: ['test', 'quantityTestValue'],
          translatedHeader: 'Quantity',
        },
        price: {
          values: ['test', 'priceTestValue'],
          translatedHeader: 'Price',
        },
        discountMultiplier: {
          values: ['test', 'discountMultiplierTestValue'],
          translatedHeader: 'Discount Multiplier',
        },
        netPrice: {
          values: ['test', 'netPriceTestValue'],
          translatedHeader: 'Net Price',
        },
        priceLaborUnit: {
          values: ['test', 'priceLaborUnitTestValue'],
          translatedHeader: 'Price Labor Unit',
        },
        priceUnit: {
          values: ['test', 'priceUnitTestValue'],
          translatedHeader: 'Price Unit',
        },
        laborUnit: {
          values: ['test', 'priceLaborUnitTestValue'],
          translatedHeader: 'Labor Unit',
        },
        labor: {
          values: ['test', 'laborTestValue'],
          translatedHeader: 'Labor',
        },
        totalPrice: {
          values: ['test', 'totalPriceTestValue'],
          translatedHeader: 'Total Price',
        },
        totalLabor: {
          values: ['test', 'totalLaborTestValue'],
          translatedHeader: 'Total Labor',
        },
      };
      const bomList: Bom[] = [
        {
          itemType: 'testTestTesttestTestTesttestTestTest',
          catalogNumber: 'testTestTesttestTestTesttestTestTest',
          itemDescription: 'testTestTesttestTestTesttestTestTest',
          size: 'testTestTesttestTestTesttestTestTest',
          manufacturer: 'testTestTesttestTestTesttestTestTest',
          supplier: 'testTestTesttestTestTesttestTestTest',
          quantity: 1,
          price: 1,
          discountMultiplier: 1,
          netPrice: 1,
          pricePerUnit: 'testTestTesttestTestTesttestTestTest',
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          totalPrice: 1,
          totalLabor: 1,
        },
        {
          itemType: 'test',
          catalogNumber: 'test',
          itemDescription: 'test',
          size: 'test',
          manufacturer: 'test',
          supplier: 'test',
          quantity: 1,
          price: 1,
          discountMultiplier: 1,
          netPrice: 1,
          pricePerUnit: 'test',
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          totalPrice: 1,
          totalLabor: 1,
        },
      ];
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.isSplitPriceLabourUnitEnabled$ = of(false);

      const workbook: Workbook = new Workbook();
      const worksheet: Worksheet = workbook.addWorksheet('BOM');

      const estimateExportService = TestBed.inject(EstimateExportService);
      spyOn(estimateExportService, 'getBomData').and.returnValue(bomData);

      estimateExportService.exportBom(worksheet, bomList, estimate);
      expect(worksheet).toBeTruthy();
      expect(worksheet.getCell('A1').value).toEqual(bomData.itemType.translatedHeader);
      expect(worksheet.getCell('B1').value).toEqual(bomData.catalogNumber.translatedHeader);
      expect(worksheet.getCell('C1').value).toEqual(bomData.itemDescription.translatedHeader);
      expect(worksheet.getCell('D1').value).toEqual(bomData.size.translatedHeader);
      expect(worksheet.getCell('E1').value).toEqual(bomData.manufacturer.translatedHeader);
      expect(worksheet.getCell('F1').value).toEqual(bomData.vendor.translatedHeader);
      expect(worksheet.getCell('G1').value).toEqual(bomData.quantity.translatedHeader);
      expect(worksheet.getCell('H1').value).toEqual(bomData.price.translatedHeader);
      expect(worksheet.getCell('I1').value).toEqual(bomData.discountMultiplier.translatedHeader);
      expect(worksheet.getCell('J1').value).toEqual(bomData.netPrice.translatedHeader);
      expect(worksheet.getCell('K1').value).toEqual(bomData.labor.translatedHeader);
      expect(worksheet.getCell('L1').value).toEqual(bomData.priceLaborUnit.translatedHeader);
      expect(worksheet.getCell('M1').value).toEqual(bomData.totalPrice.translatedHeader);
      expect(worksheet.getCell('N1').value).toEqual(bomData.totalLabor.translatedHeader);
      
      let i = 0;
      worksheet.eachRow((row, rowNumber) => {
        const itemTypeCell = worksheet.getCell('A' + rowNumber);
        const catalogNumberCell = worksheet.getCell('B' + rowNumber);
        const itemDescriptionCell = worksheet.getCell('C' + rowNumber);
        const sizeCell = worksheet.getCell('D' + rowNumber);
        const manufacturerCell = worksheet.getCell('E' + rowNumber);
        const vendorCell = worksheet.getCell('F' + rowNumber);
        const quantityCell = worksheet.getCell('G' + rowNumber);
        const priceCell = worksheet.getCell('H' + rowNumber);
        const discountMultiplierCell = worksheet.getCell('I' + rowNumber);
        const netPriceCell = worksheet.getCell('J' + rowNumber);
        const laborCell = worksheet.getCell('K' + rowNumber);
        const priceLaborUnitCell = worksheet.getCell('L' + rowNumber);
        const totalPriceCell = worksheet.getCell('M' + rowNumber);
        const totalLaborCell = worksheet.getCell('N' + rowNumber);
        if (rowNumber > 1) {
          expect(itemTypeCell.value).toEqual(bomData.itemType.values[i]);
          expect(catalogNumberCell.value).toEqual(bomData.catalogNumber.values[i]);
          expect(itemDescriptionCell.value).toEqual(bomData.itemDescription.values[i]);
          expect(sizeCell.value).toEqual(bomData.size.values[i]);
          expect(manufacturerCell.value).toEqual(bomData.manufacturer.values[i]);
          expect(vendorCell.value).toEqual(bomData.vendor.values[i]);
          expect(quantityCell.value).toEqual(bomData.quantity.values[i]);
          expect(priceCell.value).toEqual(bomData.price.values[i]);
          expect(discountMultiplierCell.value).toEqual(bomData.discountMultiplier.values[i]);
          expect(netPriceCell.value).toEqual(bomData.netPrice.values[i]);
          expect(laborCell.value).toEqual(bomData.labor.values[i]);
          expect(priceLaborUnitCell.value).toEqual(bomData.priceLaborUnit.values[i]);
          expect(totalPriceCell.value).toEqual(bomData.totalPrice.values[i]);
          expect(totalLaborCell.value).toEqual(bomData.totalLabor.values[i]);

          ++i;
        }
      });
    });

    it('should update BOM worksheet with BOM information when PriceLaborUnit is enabled', () => {  
    
      const estimate = <any>{ region: 'US', id: '1' };
      const bomData: BomSheetTemplate = {
        itemType: {
          values: ['test', 'itemTypeTestValue'],
          translatedHeader: 'Item type',
          removableColumnForRegion: ['CH'],
        },
        catalogNumber: {
          values: ['test', 'catalogNumberTestValue'],
          translatedHeader: 'Catalog Number',
        },
        itemDescription: {
          values: ['test', 'itemDescriptionTestValue'],
          translatedHeader: 'Item Description',
        },
        size: {
          values: ['test', 'sizeTestValue'],
          translatedHeader: 'Size',
          removableColumnForRegion: ['CH'],
        },
        manufacturer: {
          values: ['test', 'manufacturerTestValue'],
          translatedHeader: 'Manufacturer',
        },
        vendor: {
          values: ['test', 'vendorTestValue'],
          translatedHeader: 'Vendor',
        },
        quantity: {
          values: ['test', 'quantityTestValue'],
          translatedHeader: 'Quantity',
        },
        price: {
          values: ['test', 'priceTestValue'],
          translatedHeader: 'Price',
        },
        discountMultiplier: {
          values: ['test', 'discountMultiplierTestValue'],
          translatedHeader: 'Discount Multiplier',
        },
        netPrice: {
          values: ['test', 'netPriceTestValue'],
          translatedHeader: 'Net Price',
        },
        priceLaborUnit: {
          values: ['test', 'priceLaborUnitTestValue'],
          translatedHeader: 'Price Labor Unit',
        },
        priceUnit: {
          values: ['test', 'priceUnitTestValue'],
          translatedHeader: 'Price Unit',
        },
        laborUnit: {
          values: ['test', 'priceLaborUnitTestValue'],
          translatedHeader: 'Labor Unit',
        },
        labor: {
          values: ['test', 'laborTestValue'],
          translatedHeader: 'Labor',
        },
        totalPrice: {
          values: ['test', 'totalPriceTestValue'],
          translatedHeader: 'Total Price',
        },
        totalLabor: {
          values: ['test', 'totalLaborTestValue'],
          translatedHeader: 'Total Labor',
        },
      };
      const bomList: Bom[] = [
        {
          itemType: 'testTestTesttestTestTesttestTestTest',
          catalogNumber: 'testTestTesttestTestTesttestTestTest',
          itemDescription: 'testTestTesttestTestTesttestTestTest',
          size: 'testTestTesttestTestTesttestTestTest',
          manufacturer: 'testTestTesttestTestTesttestTestTest',
          supplier: 'testTestTesttestTestTesttestTestTest',
          quantity: 1,
          price: 1,
          discountMultiplier: 1,
          netPrice: 1,
          pricePerUnit: 'testTestTesttestTestTesttestTestTest',
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          totalPrice: 1,
          totalLabor: 1,
        },
        {
          itemType: 'test',
          catalogNumber: 'test',
          itemDescription: 'test',
          size: 'test',
          manufacturer: 'test',
          supplier: 'test',
          quantity: 1,
          price: 1,
          discountMultiplier: 1,
          netPrice: 1,
          pricePerUnit: 'test',
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          totalPrice: 1,
          totalLabor: 1,
        },
      ];
       const stateServiceStub = TestBed.inject(StateService);
       stateServiceStub.isSplitPriceLabourUnitEnabled$ = of(true);

      const workbook: Workbook = new Workbook();
      const worksheet: Worksheet = workbook.addWorksheet('BOM');

      const estimateExportService = TestBed.inject(EstimateExportService);
      spyOn(estimateExportService, 'getBomData').and.returnValue(bomData);

      estimateExportService.exportBom(worksheet, bomList, estimate);
      expect(worksheet).toBeTruthy();
      expect(worksheet.getCell('A1').value).toEqual(bomData.itemType.translatedHeader);
      expect(worksheet.getCell('B1').value).toEqual(bomData.catalogNumber.translatedHeader);
      expect(worksheet.getCell('C1').value).toEqual(bomData.itemDescription.translatedHeader);
      expect(worksheet.getCell('D1').value).toEqual(bomData.size.translatedHeader);
      expect(worksheet.getCell('E1').value).toEqual(bomData.manufacturer.translatedHeader);
      expect(worksheet.getCell('F1').value).toEqual(bomData.vendor.translatedHeader);
      expect(worksheet.getCell('G1').value).toEqual(bomData.quantity.translatedHeader);
      expect(worksheet.getCell('H1').value).toEqual(bomData.price.translatedHeader);
      expect(worksheet.getCell('I1').value).toEqual(bomData.discountMultiplier.translatedHeader);
      expect(worksheet.getCell('J1').value).toEqual(bomData.netPrice.translatedHeader);
      expect(worksheet.getCell('K1').value).toEqual(bomData.labor.translatedHeader);
      expect(worksheet.getCell('L1').value).toEqual(bomData.priceUnit.translatedHeader);
      expect(worksheet.getCell('M1').value).toEqual(bomData.laborUnit.translatedHeader);
      expect(worksheet.getCell('N1').value).toEqual(bomData.totalPrice.translatedHeader);
      expect(worksheet.getCell('O1').value).toEqual(bomData.totalLabor.translatedHeader);
      
      let i = 0;
      worksheet.eachRow((row, rowNumber) => {
        const itemTypeCell = worksheet.getCell('A' + rowNumber);
        const catalogNumberCell = worksheet.getCell('B' + rowNumber);
        const itemDescriptionCell = worksheet.getCell('C' + rowNumber);
        const sizeCell = worksheet.getCell('D' + rowNumber);
        const manufacturerCell = worksheet.getCell('E' + rowNumber);
        const vendorCell = worksheet.getCell('F' + rowNumber);
        const quantityCell = worksheet.getCell('G' + rowNumber);
        const priceCell = worksheet.getCell('H' + rowNumber);
        const discountMultiplierCell = worksheet.getCell('I' + rowNumber);
        const netPriceCell = worksheet.getCell('J' + rowNumber);
        const laborCell = worksheet.getCell('K' + rowNumber);
        const priceUnitCell = worksheet.getCell('L' + rowNumber);
        const laborUnitCell =  worksheet.getCell('M' + rowNumber) ;
        const totalPriceCell = worksheet.getCell('N' + rowNumber) ;
        const totalLaborCell =  worksheet.getCell('O' + rowNumber) ;
        if (rowNumber > 1) {
          expect(itemTypeCell.value).toEqual(bomData.itemType.values[i]);
          expect(catalogNumberCell.value).toEqual(bomData.catalogNumber.values[i]);
          expect(itemDescriptionCell.value).toEqual(bomData.itemDescription.values[i]);
          expect(sizeCell.value).toEqual(bomData.size.values[i]);
          expect(manufacturerCell.value).toEqual(bomData.manufacturer.values[i]);
          expect(vendorCell.value).toEqual(bomData.vendor.values[i]);
          expect(quantityCell.value).toEqual(bomData.quantity.values[i]);
          expect(priceCell.value).toEqual(bomData.price.values[i]);
          expect(discountMultiplierCell.value).toEqual(bomData.discountMultiplier.values[i]);
          expect(netPriceCell.value).toEqual(bomData.netPrice.values[i]);
          expect(laborCell.value).toEqual(bomData.labor.values[i]);
          expect(priceUnitCell.value).toEqual(bomData.priceUnit.values[i]);
          expect(laborUnitCell.value).toEqual(bomData.laborUnit.values[i]);
          expect(totalPriceCell.value).toEqual(bomData.totalPrice.values[i]);
          expect(totalLaborCell.value).toEqual(bomData.totalLabor.values[i]);

          ++i;
        }
      });
    });

    it('getBomListSummaryV1 should get bom list for summary V1', () => {
      const pricedItems: PricedItem[] = [
        <any>{
          itemType: 'testTestTesttestTestTesttestTestTest',
          catalogueNumber: 'testTestTesttestTestTesttestTestTest',
          itemDescription: 'testTestTesttestTestTesttestTestTest',
          size: 'testTestTesttestTestTesttestTestTest',
          manufacturer: 'testTestTesttestTestTesttestTestTest',
          vendor: 'testTestTesttestTestTesttestTestTest',
          quantity: 1,
          price: 0,
          discountMultiplier: 1,
          netPrice: 0,
          pricePerUnit: '0',
          laborHours: 1,
          laborFactor: 1,
        },
        {
          itemType: 'test',
          catalogueNumber: 'test',
          itemDescription: 'test',
          size: 'test',
          manufacturer: 'test',
          vendor: 'test',
          quantity: 1,
          price: 1,
          discountMultiplier: 1,
          netPrice: 1,
          pricePerUnit: 'test',
          laborHours: 1,
          laborFactor: 1,
        },
      ];

      const bomList: Bom[] = [
        {
          itemType: 'testTestTesttestTestTesttestTestTest',
          catalogNumber: 'testTestTesttestTestTesttestTestTest',
          itemDescription: 'testTestTesttestTestTesttestTestTest',
          size: 'testTestTesttestTestTesttestTestTest',
          manufacturer: 'testTestTesttestTestTesttestTestTest',
          supplier: 'testTestTesttestTestTesttestTestTest',
          quantity: 1,
          price: 0,
          discountMultiplier: null,
          netPrice: 0,
          pricePerUnit: '0',
          priceQuantity: 0,
          laborQuantity: 0,
          labor: 1,
          totalLabor: 1,
          totalPrice: 0,
        },
        {
          itemType: 'test',
          catalogNumber: 'test',
          itemDescription: 'test',
          size: 'test',
          manufacturer: 'test',
          supplier: 'test',
          quantity: 1,
          price: 1,
          discountMultiplier: 1,
          netPrice: 1,
          pricePerUnit: 'test',
          priceQuantity: NaN,
          laborQuantity: NaN,
          labor: 1,
          totalLabor: 1,
          totalPrice: 1,
        },
      ];

      const estimateExportService = TestBed.inject(EstimateExportService);
      const result = estimateExportService.getBomListSummaryV1(pricedItems);

      expect(result).toEqual(bomList);
    });

    it('getBomListSummaryV2 should get bom list for summary V2', () => {
      const estimateLineItems: EstimateLineItem[] = [
        <any>{
          itemType: 'testTestTesttestTestTesttestTestTest',
          catalogNumber: 'testTestTesttestTestTesttestTestTest',
          itemDescription: 'testTestTesttestTestTesttestTestTest',
          sizeString: 'testTestTesttestTestTesttestTestTest',
          manufacturer: 'testTestTesttestTestTesttestTestTest',
          quantity: 1,
          unitPrice: 0,
          discountMultiplier: 1,
          netPrice: 0,
          priceLaborUnitDisplayValue: 'testTestTesttestTestTesttestTestTest',
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          priceTotal: 0,
          laborTotal: 1,
          supplier: 'testTestTesttestTestTesttestTestTest',
        },
        {
          itemType: 'test',
          catalogNumber: 'test',
          itemDescription: 'test',
          sizeString: 'test',
          manufacturer: 'test',
          quantity: 1,
          unitPrice: 1,
          discountMultiplier: 1,
          netPrice: 1,
          priceLaborUnitDisplayValue: 'test',
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          priceTotal: 1,
          laborTotal: 1,
        },
      ];

      const bomList: Bom[] = [
        {
          itemType: 'testTestTesttestTestTesttestTestTest',
          catalogNumber: 'testTestTesttestTestTesttestTestTest',
          itemDescription: 'testTestTesttestTestTesttestTestTest',
          size: 'testTestTesttestTestTesttestTestTest',
          manufacturer: 'testTestTesttestTestTesttestTestTest',
          supplier: 'testTestTesttestTestTesttestTestTest',
          quantity: 1,
          price: 0,
          discountMultiplier: null,
          netPrice: 0,
          pricePerUnit: 'testTestTesttestTestTesttestTestTest',
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          totalLabor: 1,
          totalPrice: 0,
        },
        {
          itemType: 'test',
          catalogNumber: 'test',
          itemDescription: 'test',
          size: 'test',
          manufacturer: 'test',
          supplier: undefined,
          quantity: 1,
          price: 1,
          discountMultiplier: 1,
          netPrice: 1,
          pricePerUnit: 'test',
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          totalLabor: 1,
          totalPrice: 1,
        },
      ];

      const estimateExportService = TestBed.inject(EstimateExportService);
      const result = estimateExportService.getBomListSummaryV2(estimateLineItems);

      expect(result).toEqual(bomList);
    });
  });
});
