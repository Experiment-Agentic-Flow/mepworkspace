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
import { CloseoutState } from '@hcworkspace/hcui/closeout/data-access';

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
          totalLabor: 1.1234,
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
          totalLabor: 1.1239,
        },
      ];
     
      const workbook: Workbook = new Workbook();
      const worksheet: Worksheet = workbook.addWorksheet('BOM');

      const bomWorksheet = TestBed.inject(BomWorksheet);

      bomWorksheet.export(workbook, bomList, closeoutState, estimate);

      expect(worksheet).toBeTruthy();
      expect(worksheet.getCell('A1').value).toEqual('en.estimateExport.bom.itemDescription');
      expect(worksheet.getCell('B1').value).toEqual('en.estimateExport.bom.quantity');
      expect(worksheet.getCell('C1').value).toEqual('en.estimateExport.bom.totalPrice ($)');
      expect(worksheet.getCell('D1').value).toEqual('en.estimateExport.bom.totalLabor (en.estimateExport.bom.hrs)');
      expect(worksheet.name).toEqual('en.estimateExport.bom.bomSheet');

      let i = 0;
      worksheet.eachRow((row, rowNumber) => {
        const itemDescriptionCell = worksheet.getCell('A' + rowNumber);
        const quantityCell = worksheet.getCell('B' + rowNumber);
        const totalPriceCell = worksheet.getCell('C' + rowNumber);
        const totalLaborCell = worksheet.getCell('D' + rowNumber);
        if (rowNumber > 1) {
          expect(itemDescriptionCell.value).toEqual(bomList[i].itemDescription);
          expect(parseFloat(quantityCell.value)).toEqual(bomList[i].quantity);
          expect(parseFloat(totalPriceCell.value)).toEqual(bomList[i].totalPrice);

          const cellnumber = parseFloat(totalLaborCell.value); //the displayed number has been rounded to 3 decimal places
          let laborhours = bomList[i].totalLabor;
          let factoredhours = laborhours * closeoutState.breakdown.globalFactors[0].globalFactor;
          factoredhours = Math.round(factoredhours * 1000) / 1000; //round to three decimals
          expect(cellnumber).toEqual(factoredhours);
          ++i;
        }
      });
    });
  });
});
