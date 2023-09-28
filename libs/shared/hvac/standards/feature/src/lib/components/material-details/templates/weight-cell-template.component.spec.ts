import { waitForAsync, TestBed, tick } from '@angular/core/testing';
import { WeightCellTemplateComponent } from './weight-cell-template.component';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';

describe('WeightCellTemplateComponent', () => {
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToLocaleNumberFormat() { return 0.0 },
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [WeightCellTemplateComponent],
      providers: [
        {
          provide: UnitConversionService, 
          useFactory: () => unitConversionServiceStub,
        }
      ],
    }).compileComponents();
  }));

  describe('formatWeight', () => {
    it('Should call unitConversionService', () => {
      const fixture = TestBed.createComponent(WeightCellTemplateComponent);

      const unitConversionService = TestBed.inject(UnitConversionService);
      spyOn(unitConversionService, 'convertToLocaleNumberFormat');
      const component = fixture.componentInstance;

      component.formatWeight(100);

      expect(unitConversionService.convertToLocaleNumberFormat).toHaveBeenCalledWith(100, MeasurementType.MassPerArea);
    });
  });
});
