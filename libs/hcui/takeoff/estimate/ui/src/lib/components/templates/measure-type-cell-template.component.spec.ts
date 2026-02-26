import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { MeasureTypeCellTemplateComponent } from './measure-type-cell-template.component';

describe('MeasureTypeCellTemplateComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MeasureTypeCellTemplateComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  describe('getMeasureType', () => {
    it("should return translations for countBased key if line item's are countBased measure type", () => {
      const fixture = TestBed.createComponent(MeasureTypeCellTemplateComponent);

      const key = fixture.componentInstance.getMeasureType(<EstimateLineItem>{
        measureType: ItemMeasureType.Count,
      });

      expect(key).toEqual('countBased');
    });

    it("should return translations for lengthBased key if line item's are lengthBased measure type", () => {
      const fixture = TestBed.createComponent(MeasureTypeCellTemplateComponent);

      const key = fixture.componentInstance.getMeasureType(<EstimateLineItem>{
        measureType: ItemMeasureType.Length,
      });

      expect(key).toEqual('lengthBased');
    });

    it("should return translations for lengthBased key if line item's are null measureType", () => {
      const fixture = TestBed.createComponent(MeasureTypeCellTemplateComponent);

      const key = fixture.componentInstance.getMeasureType(<EstimateLineItem>{
        measureType: null,
      });
      
      expect(key).toEqual('lengthBased');
    });
  });
});
