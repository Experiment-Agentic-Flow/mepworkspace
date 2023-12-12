import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';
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
          itemType: 'testTestTesttestTestTesttestTestTest',
          catalogNumber: 'testTestTesttestTestTesttestTestTest',
          itemDescription: 'Description row 1',
          size: 'size row 1',
          manufacturer: 'testTestTesttestTestTesttestTestTest',
          supplier: 'testTestTesttestTestTesttestTestTest',
          quantity: 1,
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
          itemType: 'test',
          catalogNumber: 'test',
          itemDescription: 'Description row 2',
          size: 'size row 2',
          manufacturer: 'test',
          supplier: 'test',
          quantity: 2,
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
      expect(worksheet.getCell('A1').value).toEqual('estimateExport.bom.itemDescription');
      expect(worksheet.getCell('B1').value).toEqual('estimateExport.bom.size');
      expect(worksheet.getCell('C1').value).toEqual('estimateExport.bom.quantity');
      expect(worksheet.getCell('D1').value).toEqual('estimateExport.bom.totalPrice ($)');
      expect(worksheet.getCell('E1').value).toEqual('estimateExport.bom.totalLabor (estimateExport.bom.hrs)');
      expect(worksheet.name).toEqual('estimateExport.bom.bomSheet');

      expect(worksheet.getCell('A2').value).toEqual('Description row 1');
      expect(worksheet.getCell('B2').value).toEqual('size row 1');
      expect(worksheet.getCell('C2').value).toEqual('1.00');
      expect(worksheet.getCell('D2').value).toEqual('105.56');
      expect(worksheet.getCell('E2').value).toEqual('1.236');

      expect(worksheet.getCell('A3').value).toEqual('Description row 2');
      expect(worksheet.getCell('B3').value).toEqual('size row 2');
      expect(worksheet.getCell('C3').value).toEqual('2.00');
      expect(worksheet.getCell('D3').value).toEqual('2,898.45');
      expect(worksheet.getCell('E3').value).toEqual('2.482');
     });
  });
});
