import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EquipmentSection } from './equipment-section';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';

describe('EquipmentSection', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      providers: [
        EquipmentSection,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('getData', () => {
    it('should return all equipment related data', () => {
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

      console.log(closeOutState);
      console.log(estimate);

      const equipmentData = equipmentSection.getData(closeOutState, estimate);

      expect(equipmentData).toEqual(<any>{
        equipment: {
          translatedHeader: 'en.estimateExport.finalPricing.equipment',
          childRows: [
            {
              cellValue: '225.00',
              translatedHeader: 'Forklift (1 X 3 Hourly @ 75.00)',
            },
          ],
          deleteRow: false,
        },
        equipment_total: <any>{
          cellValue: '247.50',
          translatedHeader: 'en.estimateExport.finalPricing.total ($):',
          deleteRow: false,
        },
        equipment_subtotal: {
          cellValue: '225.00',
          translatedHeader: 'en.estimateExport.finalPricing.subtotal ($):',
          deleteRow: false,
        },
        equipment_adjustment: {
          cellValue: '10%',
          translatedHeader: 'en.estimateExport.finalPricing.adjustment (%):',
          deleteRow: false,
        },
      });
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
          translatedHeader: 'en.estimateExport.finalPricing.equipment',
          childRows: [],
          deleteRow: true,
        },
        equipment_total: {
          cellValue: '0.00',
          translatedHeader: 'en.estimateExport.finalPricing.total ($):',
          deleteRow: true,
        },
        equipment_subtotal: {
          cellValue: '0.00',
          translatedHeader: 'en.estimateExport.finalPricing.subtotal ($):',
          deleteRow: true,
        },
        equipment_adjustment: {
          cellValue: '0%',
          translatedHeader: 'en.estimateExport.finalPricing.adjustment (%):',
          deleteRow: true,
        },
      });
    });
  });
});
