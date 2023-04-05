import { waitForAsync, TestBed } from '@angular/core/testing';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { FlatSheetPriceCellTemplateComponent } from './flat-sheet-price-cell-template.component';

describe('FlatSheetPriceCellTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
    getLocale() {return 'en-US'},
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [FlatSheetPriceCellTemplateComponent],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
      ],
    }).compileComponents();
  }));

  describe('formatFlatSheetPrice', () => {
    it('Should not format the string value', () => {
      const fixture = TestBed.createComponent(FlatSheetPriceCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.formatFlatSheetPrice('Meter');

      expect(result).toEqual('Meter');
    });

    it('Should format the number value based on the number of decimals', () => {
      const fixture = TestBed.createComponent(FlatSheetPriceCellTemplateComponent);
      const component = fixture.componentInstance;
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      spyOn(translocoLocaleService, 'localizeNumber');

      component.formatFlatSheetPrice(100);

      expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(100, 'decimal', 'en-US', { maximumFractionDigits: 4 });
    });
  });
});
