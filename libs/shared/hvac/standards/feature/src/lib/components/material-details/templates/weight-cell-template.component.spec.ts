import { waitForAsync, TestBed, tick } from '@angular/core/testing';
import { WeightCellTemplateComponent } from './weight-cell-template.component';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => {}),
    cloneDeep: jest.fn((options) => options),
  };
});

describe('WeightCellTemplateComponent', () => {
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToLocaleNumberFormat() { return 0.0 },
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [WeightCellTemplateComponent],
      providers: [
        {
          provide: UnitConversionService,
          useFactory: () => unitConversionServiceStub,
        }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    TestBed.overrideComponent(WeightCellTemplateComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });

  }));

  describe('formatWeight', () => {
    it('Should call unitConversionService', () => {
      const fixture = TestBed.createComponent(WeightCellTemplateComponent);

      const unitConversionService = TestBed.inject(UnitConversionService);
      jest.spyOn(unitConversionService, 'convertToLocaleNumberFormat');
      const component = fixture.componentInstance;

      component.formatWeight(100);

      expect(unitConversionService.convertToLocaleNumberFormat).toHaveBeenCalledWith(100, MeasurementType.MassPerArea);
    });
  });
});
