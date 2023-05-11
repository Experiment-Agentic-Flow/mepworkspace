import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { Worksheet, Workbook } from 'exceljs';
import { BomWorksheet } from './bom-worksheet';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { BomSheetTemplate, DrawingsSheetTemplate } from '../../../models/estimate-export-sheet.model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Bom } from '../../../models/bom.model';
import { PricedItem } from '@hcworkspace/hcui/summary/data-access';

describe('BomWorksheet', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      providers: [
        BomWorksheet,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('getBomData', () => {
    it('should get BOM data', () => {
      const bomWorksheet = TestBed.inject(BomWorksheet);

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
      const bomData = bomWorksheet.getBomData(pricedItemList, estimate);
      const expectedBomData = <any>{
        itemType: 'test',
        size: 'sizeTest',
      };

      expect(bomData.itemType.values[0]).toEqual(expectedBomData.itemType);
      expect(bomData.size.values[0]).toEqual(expectedBomData.size);
    });
  });

  describe('export', () => {
    it('should update BOM worksheet with BOM information', () => {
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
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          totalPrice: 1,
          totalLabor: 1,
        },
      ];
     
      const workbook: Workbook = new Workbook();
      const worksheet: Worksheet = workbook.addWorksheet('BOM');
      const fakeWorkBook = {
        getWorksheet(worksheetName) {
          return worksheet;
        },
      };

      spyOn(fakeWorkBook,"getWorksheet").and.returnValue(worksheet);

      const bomWorksheet = TestBed.inject(BomWorksheet);
      spyOn(bomWorksheet, 'getBomData').and.returnValue(bomData);

      bomWorksheet.export(fakeWorkBook, bomList, estimate);


      expect(fakeWorkBook.getWorksheet).toHaveBeenCalledWith('BOM')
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
      expect(worksheet.name).toEqual('en.estimateExport.bom.bomSheet');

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
        const laborUnitCell = worksheet.getCell('M' + rowNumber);
        const totalPriceCell = worksheet.getCell('N' + rowNumber);
        const totalLaborCell = worksheet.getCell('O' + rowNumber);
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
  });
});
