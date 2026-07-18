import { waitForAsync, TestBed } from '@angular/core/testing';
import { DimensionCellTemplateComponent } from './dimension-cell-template.component';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('DimensionCellTemplateComponent', () => {
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToDisplay() {
      return 0.0;
    },
    convertToLocaleNumberFormat() {
      return '0';
    },
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DimensionCellTemplateComponent],
      providers: [
        {
          provide: UnitConversionService,
          useFactory: () => unitConversionServiceStub,
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    TestBed.overrideComponent(DimensionCellTemplateComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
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
      jest.spyOn(unitConversionService, 'convertToLocaleNumberFormat');
      const component = fixture.componentInstance;

      component.formatDimension(100);

      expect(unitConversionService.convertToLocaleNumberFormat).toHaveBeenCalledWith(100, MeasurementType.Length);
    });
  });
});
