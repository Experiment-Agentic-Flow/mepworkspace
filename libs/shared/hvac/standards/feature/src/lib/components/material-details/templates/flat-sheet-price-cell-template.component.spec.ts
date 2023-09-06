import { waitForAsync, TestBed } from '@angular/core/testing';
import { FlatSheetPriceCellTemplateComponent } from './flat-sheet-price-cell-template.component';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';

describe('FlatSheetPriceCellTemplateComponent', () => {
  const unitConversionServiceStub = <any>{
    isMetric: true,
    convertToDisplay() { return 0.0 },
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [FlatSheetPriceCellTemplateComponent],
      providers: [
        {
          provide: UnitConversionService, 
          useFactory: () => unitConversionServiceStub,
        }
      ],
    }).compileComponents();
  }));

  describe('formatFlatSheetPrice', () => {
    it('Should call unitConversionService', () => {
      const fixture = TestBed.createComponent(FlatSheetPriceCellTemplateComponent);

      const unitConversionService = TestBed.inject(UnitConversionService);
      spyOn(unitConversionService, 'convertToDisplay');
      const component = fixture.componentInstance;

      component.formatFlatSheetPrice(100);

      expect(unitConversionService.convertToDisplay).toHaveBeenCalledWith(100, MeasurementType.UnitlessPerMass);
    });
  });
});
