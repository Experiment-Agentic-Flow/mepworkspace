import { waitForAsync, TestBed } from '@angular/core/testing';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { PriceLaborUnitCellTemplateComponent } from './price-labor-unit-cell-template.component';

describe('PriceLaborUnitTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [PriceLaborUnitCellTemplateComponent],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
      ],
    }).compileComponents();
  }));

  describe('formatPriceLaborUnit', () => {
    it('should NOT format a non-numeric string value', () => {
      const fixture = TestBed.createComponent(PriceLaborUnitCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.formatPriceLaborUnit('Meter');

      expect(result).toEqual(1);
    });

    it('should NOT format an empty string value', () => {
      const fixture = TestBed.createComponent(PriceLaborUnitCellTemplateComponent);
      const component = fixture.componentInstance;
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      spyOn(translocoLocaleService, 'localizeNumber');

      const result = component.formatPriceLaborUnit('');

      expect(result).toEqual(1);
    });

    it('should format a number value based on the language', () => {
      const fixture = TestBed.createComponent(PriceLaborUnitCellTemplateComponent);
      const component = fixture.componentInstance;
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      spyOn(translocoLocaleService, 'localizeNumber');

      const result = component.formatPriceLaborUnit(100);

      expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(100, 'decimal');
    });

  });
});
