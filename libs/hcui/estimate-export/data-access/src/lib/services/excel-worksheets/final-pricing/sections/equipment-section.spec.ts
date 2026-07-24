import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EquipmentSection } from './equipment-section';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { CellFormat } from '../../../../models/cell-format.enum';

describe('EquipmentSection', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [EquipmentSection, provideTranslocoLocale()],
    });
  });

  describe('getData', () => {
    it('should return all equipment related data with non-zero cost rows', () => {
      const equipmentSection = TestBed.inject(EquipmentSection);
      const closeOutState = <any>{
        equipment: <any>{
          equipmentList: <any>[
            {
              equipment: 'Forklift',
              quantity: 1,
              rentalLength: 3,
              rateType: 'Hourly',
              rentalRate: 75,
              initialTotal: 225,
              adjustedTotal: 247.5,
            },
            {
              equipment: 'Portaloo',
              quantity: 1,
              rentalLength: 3,
              rateType: 'Hourly',
              rentalRate: 75,
              initialTotal: 0,
              adjustedTotal: 0,
            },
          ],
        },
        finalPricing: <any>{
          rentalEquipmentPricing: <any>{
            subtotal: 247.5,
            total: 272.25,
            adjustment: 0.1,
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

      const equipmentData = equipmentSection.getData(closeOutState, estimate);

      expect(equipmentData).toEqual(<any>{
        equipment: {
          translatedHeader: 'estimateExport.finalPricing.equipment',
          childRows: [
            {
              cellValue: 247.5,
              translatedHeader: 'estimateExport.finalPricing.rentalEquipmentHeader',
              cellFormat: CellFormat.TwoDecimalsWithComma,
            },
          ],
          deleteRow: false,
        },
        equipment_total: <any>{
          cellValue: 272.25,
          translatedHeader: 'estimateExport.finalPricing.total ($):',
          deleteRow: false,
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        equipment_subtotal: {
          cellValue: 247.5,
          translatedHeader: 'estimateExport.finalPricing.subtotal ($):',
          deleteRow: false,
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        equipment_adjustment: {
          cellValue: '10%',
          translatedHeader: 'estimateExport.finalPricing.adjustment (%):',
          deleteRow: false,
        },
      });
    });

    it('should return all rate types', () => {
      const equipmentSection = TestBed.inject(EquipmentSection);
      const closeOutState = <any>{
        equipment: <any>{
          equipmentList: <any>[
            {
              equipment: 'Forklift',
              quantity: 1,
              rentalLength: 1,
              rateType: 'Weekly',
              rentalRate: 250,
              initialTotal: 250,
              adjustedTotal: 250,
            },
            {
              equipment: 'Portaloo',
              quantity: 1,
              rentalLength: 7,
              rateType: 'Daily',
              rentalRate: 120,
              initialTotal: 840,
              adjustedTotal: 840,
            },
            {
              equipment: 'Fence',
              quantity: 5,
              rentalLength: 1,
              rateType: 'Monthly',
              rentalRate: 75,
              initialTotal: 375,
              adjustedTotal: 375,
            },
          ],
        },
        finalPricing: <any>{
          rentalEquipmentPricing: <any>{
            subtotal: 225,
            total: 247.5,
            adjustment: 0.1,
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

      jest.spyOn(equipmentSection, 'formatEquipmentHeader');

      const equipmentData = equipmentSection.getData(closeOutState, estimate);

      expect(equipmentSection.formatEquipmentHeader).toHaveBeenCalledWith(
        'Forklift',
        '1',
        'estimateExport.finalPricing.rateTypeList.weeks'
      );
      expect(equipmentSection.formatEquipmentHeader).toHaveBeenCalledWith(
        'Portaloo',
        '7',
        'estimateExport.finalPricing.rateTypeList.days'
      );
      expect(equipmentSection.formatEquipmentHeader).toHaveBeenCalledWith(
        'Fence',
        '5',
        'estimateExport.finalPricing.rateTypeList.months'
      );

      expect(equipmentData.equipment.childRows.length).toEqual(3);
      expect(equipmentData.equipment.childRows[0].cellValue).toEqual(250);
      expect(equipmentData.equipment.childRows[1].cellValue).toEqual(840);
      expect(equipmentData.equipment.childRows[2].cellValue).toEqual(375);
    });

    it('should mark the equipment section for removal if no rental data is added', () => {
      const equipmentSection = TestBed.inject(EquipmentSection);
      const closeOutState = <any>{
        equipment: <any>{
          equipmentList: <any>[],
        },
        finalPricing: <any>{
          rentalEquipmentPricing: <any>{
            subtotal: 0,
            total: 0,
            adjustment: 0,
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

      const subContractorsData = equipmentSection.getData(closeOutState, estimate);

      expect(subContractorsData).toEqual(<any>{
        equipment: {
          translatedHeader: 'estimateExport.finalPricing.equipment',
          childRows: [],
          deleteRow: true,
        },
        equipment_total: {
          cellValue: 0,
          translatedHeader: 'estimateExport.finalPricing.total ($):',
          deleteRow: true,
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        equipment_subtotal: {
          cellValue: 0,
          translatedHeader: 'estimateExport.finalPricing.subtotal ($):',
          deleteRow: true,
          cellFormat: CellFormat.TwoDecimalsWithComma,
        },
        equipment_adjustment: {
          cellValue: '0%',
          translatedHeader: 'estimateExport.finalPricing.adjustment (%):',
          deleteRow: true,
        },
      });
    });
  });
});
