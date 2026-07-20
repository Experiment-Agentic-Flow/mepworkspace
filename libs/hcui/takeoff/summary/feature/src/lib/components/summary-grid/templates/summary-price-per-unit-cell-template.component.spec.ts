import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { SummaryPricePerUnitCellTemplateComponent } from './summary-price-per-unit-cell-template.component';

describe('PricePerUnitTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
  };
  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      declarations: [SummaryPricePerUnitCellTemplateComponent],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  describe('formatPricePerUnit', () => {
    it('Should format the number value based on the language', () => {
      const fixture = TestBed.createComponent(SummaryPricePerUnitCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.formatPricePerUnit('Meter');

      expect(result).toEqual('Meter');
    });

    it('Should not format the string value', () => {
      const fixture = TestBed.createComponent(SummaryPricePerUnitCellTemplateComponent);
      const component = fixture.componentInstance;
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      jest.spyOn(translocoLocaleService, 'localizeNumber');

      const result = component.formatPricePerUnit(100);

      expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(100, 'decimal');
    });
  });
});
