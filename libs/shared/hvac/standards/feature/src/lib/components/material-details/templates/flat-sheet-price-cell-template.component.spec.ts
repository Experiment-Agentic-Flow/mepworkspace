import { waitForAsync, TestBed } from '@angular/core/testing';
import { FlatSheetPriceCellTemplateComponent } from './flat-sheet-price-cell-template.component';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => {}),
    cloneDeep: jest.fn((options) => options),
  };
});

describe('FlatSheetPriceCellTemplateComponent', () => {
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToLocaleNumberFormat() { return 0.0 },
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [FlatSheetPriceCellTemplateComponent],
      providers: [
        {
          provide: UnitConversionService,
          useFactory: () => unitConversionServiceStub,
        }
      ],
    }).compileComponents();
    
    TestBed.overrideComponent(FlatSheetPriceCellTemplateComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });
  }));

  describe('formatFlatSheetPrice', () => {
    it('Should call unitConversionService', () => {
      const fixture = TestBed.createComponent(FlatSheetPriceCellTemplateComponent);

      const unitConversionService = TestBed.inject(UnitConversionService);
      jest.spyOn(unitConversionService, 'convertToLocaleNumberFormat');
      const component = fixture.componentInstance;

      component.formatFlatSheetPrice(100);

      expect(unitConversionService.convertToLocaleNumberFormat).toHaveBeenCalledWith(100, MeasurementType.UnitlessPerMass);
    });
  });
});
