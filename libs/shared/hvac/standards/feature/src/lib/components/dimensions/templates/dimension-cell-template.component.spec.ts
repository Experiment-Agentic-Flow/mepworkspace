import { waitForAsync, TestBed } from '@angular/core/testing';
import { DimensionCellTemplateComponent } from './dimension-cell-template.component';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';

describe('DimensionCellTemplateComponent', () => {
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToDisplay() { return 0.0 },
    convertToLocaleNumberFormat() { return '0' }
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [DimensionCellTemplateComponent],
      providers: [
        {
          provide: UnitConversionService, 
          useFactory: () => unitConversionServiceStub,
        }
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(DimensionCellTemplateComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('formatDimension', () => {
    it('Should call unitConversionService', () => {
      const fixture = TestBed.createComponent(DimensionCellTemplateComponent);

      const unitConversionService = TestBed.inject(UnitConversionService);
      spyOn(unitConversionService, 'convertToLocaleNumberFormat');
      const component = fixture.componentInstance;

      component.formatDimension(100);

      expect(unitConversionService.convertToLocaleNumberFormat).toHaveBeenCalledWith(100, MeasurementType.Length);
    });
  });
});
