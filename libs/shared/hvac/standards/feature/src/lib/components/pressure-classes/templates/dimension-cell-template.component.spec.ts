import { waitForAsync, TestBed } from '@angular/core/testing';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { DimensionCellTemplateComponent } from './dimension-cell-template.component';

describe('DimensionCellTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
    getLocale() {return 'en-US'},
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [DimensionCellTemplateComponent],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
      ],
    }).compileComponents();
  }));

  describe('formatDimension', () => {
    it('Should not format the string value', () => {
      const fixture = TestBed.createComponent(DimensionCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.formatDimension('Meter');

      expect(result).toEqual('Meter');
    });

    it('Should format the number value based on the number of decimals', () => {
      const fixture = TestBed.createComponent(DimensionCellTemplateComponent);
      const component = fixture.componentInstance;
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      spyOn(translocoLocaleService, 'localizeNumber');

      component.formatDimension(100);

      expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(100, 'decimal', 'en-US', { maximumFractionDigits: 4 });
    });
  });
});
