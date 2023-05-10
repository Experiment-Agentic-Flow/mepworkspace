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
        finalPricing: <any>{
          rentalEquipmentPricing: {
            total: 20.15,
            subtotal: 15.0,
            adjustment: 0.115,
          },
        },
      };
      const estimate = <any>{
        id: '123456',
        currency: Currency.USD,
      };

      const equipmentData = equipmentSection.getData(closeOutState, estimate);

      expect(equipmentData).toEqual(<any>{
        equipment: { 
          translatedHeader: 'en.estimateExport.finalPricing.equipment' 
        },
        equipment_total: <any>{
          cellValue: '20.15',
          translatedHeader: 'en.estimateExport.finalPricing.total ($):',
        },
        equipment_subtotal: {
          cellValue: '15.00',
          translatedHeader: 'en.estimateExport.finalPricing.subtotal ($):',
        },
        equipment_adjustment: {
          cellValue: '11.5%',
          translatedHeader: 'en.estimateExport.finalPricing.adjustment (%):',
        },
      });
    });
  });
});
