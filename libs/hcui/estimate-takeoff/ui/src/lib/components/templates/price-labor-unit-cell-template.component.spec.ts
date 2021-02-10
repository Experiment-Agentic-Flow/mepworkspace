import { async, TestBed } from '@angular/core/testing';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { PriceLaborUnitCellTemplateComponent } from './price-labor-unit-cell-template.component';

describe('PriceLaborUnitTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };
  beforeEach(async(() => {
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
    it('Should format the number value based on the language', () => {
      const fixture = TestBed.createComponent(PriceLaborUnitCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.formatPriceLaborUnit('Meter');

      expect(result).toEqual('Meter');
    });

    it('Should not format the string value', () => {
      const fixture = TestBed.createComponent(PriceLaborUnitCellTemplateComponent);
      const component = fixture.componentInstance;
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      spyOn(translocoLocaleService, 'localizeNumber');

      const result = component.formatPriceLaborUnit(100);

      expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(100, 'decimal');
    });
  });
});
