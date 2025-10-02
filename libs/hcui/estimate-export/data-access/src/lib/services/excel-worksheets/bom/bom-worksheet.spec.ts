import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { Worksheet, Workbook } from 'exceljs';
import { BomWorksheet } from './bom-worksheet';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Bom } from '../../../models/bom.model';
import { CloseoutState } from '@hcworkspace/hcui/closeout/data-access';

describe('BomWorksheet', () => {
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
        BomWorksheet,
        provideTranslocoLocale(),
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

      const closeoutState: CloseoutState = <any>{
        breakdown: {
          globalFactors: [1]
        }
      };

      const bomData = bomWorksheet.getBomData(pricedItemList, closeoutState, estimate);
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
      const estimate = <any>{ region: 'US', id: '1', currency: '$' };

      const closeoutState: CloseoutState = <any>{
        breakdown: {
          globalFactors: [{ globalFactor: 1.1}]
        }
      };

      const bomList: Bom[] = [
        {
          itemType: 'itemType1',
          catalogNumber: 'catalogNumber1',
          itemDescription: 'Description row 1',
          size: 'size row 1',
          installType: 'None',
          material: 'material1',
          color: 'color1',
          finish: 'finish1',
          manufacturer: 'manufacturer1',
          supplier: 'supplier1',
          quantityCount: 1,
          quantityLength: 2,
          price: 1,
          discountMultiplier: 1,
          netPrice: 1,
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          totalPrice: 105.56,
          totalLabor: 1.1234,
        },
        {
          itemType: 'itemType2',
          catalogNumber: 'catalogNumber2',
          itemDescription: 'Description row 2',
          size: 'size row 2',
          installType: 'None 2',
          material: 'material2',
          color: 'color2',
          finish: 'finish2',
          manufacturer: 'manufacturer2',
          supplier: 'supplier2',
          quantityCount: 3,
          quantityLength: 4,
          price: 1,
          discountMultiplier: 1,
          netPrice: 1,
          priceQuantity: 1,
          laborQuantity: 1,
          labor: 1,
          totalPrice: 2898.45,
          totalLabor: 2.25648,
        },
      ];

      const workbook: Workbook = new Workbook();
      const worksheet: Worksheet = workbook.addWorksheet('BOM');

      const bomWorksheet = TestBed.inject(BomWorksheet);

      bomWorksheet.export(workbook, bomList, closeoutState, estimate);

      expect(worksheet).toBeTruthy();
      expect(worksheet.getCell('A1').value).toEqual('estimateExport.bom.catalogNumber');
      expect(worksheet.getCell('B1').value).toEqual('estimateExport.bom.itemDescription');
      expect(worksheet.getCell('C1').value).toEqual('estimateExport.bom.size');
      expect(worksheet.getCell('D1').value).toEqual('estimateExport.bom.installType');
      expect(worksheet.getCell('E1').value).toEqual('estimateExport.bom.material');
      expect(worksheet.getCell('F1').value).toEqual('estimateExport.bom.color');
      expect(worksheet.getCell('G1').value).toEqual('estimateExport.bom.finish');
      expect(worksheet.getCell('H1').value).toEqual('estimateExport.bom.quantity');
      expect(worksheet.getCell('H2').value).toEqual('estimateExport.bom.quantityCount');
      expect(worksheet.getCell('I2').value).toEqual('estimateExport.bom.quantityLength');
      expect(worksheet.getCell('J1').value).toEqual('estimateExport.bom.totalPrice ($)');
      expect(worksheet.getCell('K1').value).toEqual('estimateExport.bom.totalLabor (estimateExport.bom.hrs)');
      expect(worksheet.name).toEqual('estimateExport.bom.bomSheet');

      expect(worksheet.getCell('A3').value).toEqual('catalogNumber1');
      expect(worksheet.getCell('B3').value).toEqual('Description row 1');
      expect(worksheet.getCell('C3').value).toEqual('size row 1');
      expect(worksheet.getCell('D3').value).toEqual('None');
      expect(worksheet.getCell('E3').value).toEqual('material1');
      expect(worksheet.getCell('F3').value).toEqual('color1');
      expect(worksheet.getCell('G3').value).toEqual('finish1');
      expect(worksheet.getCell('H3').value).toEqual(1);
      expect(worksheet.getCell('I3').value).toEqual(2);
      expect(worksheet.getCell('J3').value).toEqual(105.56);
      expect(worksheet.getCell('K3').value).toEqual(1.23574);

      expect(worksheet.getCell('A4').value).toEqual('catalogNumber2');
      expect(worksheet.getCell('B4').value).toEqual('Description row 2');
      expect(worksheet.getCell('C4').value).toEqual('size row 2');
      expect(worksheet.getCell('D4').value).toEqual('None 2');
      expect(worksheet.getCell('E4').value).toEqual('material2');
      expect(worksheet.getCell('F4').value).toEqual('color2');
      expect(worksheet.getCell('G4').value).toEqual('finish2');
      expect(worksheet.getCell('H4').value).toEqual(3);
      expect(worksheet.getCell('I4').value).toEqual(4);
      expect(worksheet.getCell('J4').value).toEqual(2898.45);
      expect(worksheet.getCell('K4').value).toEqual(2.482128);
     });
  });
});
