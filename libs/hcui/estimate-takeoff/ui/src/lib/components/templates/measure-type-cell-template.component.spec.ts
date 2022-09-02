import { TestBed, waitForAsync } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { MeasureTypeCellTemplateComponent } from './measure-type-cell-template.component';

describe('MeasureTypeCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [MeasureTypeCellTemplateComponent],
      }).compileComponents();
    })
  );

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
