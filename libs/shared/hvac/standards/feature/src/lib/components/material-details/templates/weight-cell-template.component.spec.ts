import { waitForAsync, TestBed } from '@angular/core/testing';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { WeightCellTemplateComponent } from './weight-cell-template.component';

describe('WeightCellTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
    getLocale() {return 'en-US'},
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [WeightCellTemplateComponent],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
      ],
    }).compileComponents();
  }));

  describe('formatWeight', () => {
    it('Should not format the string value', () => {
      const fixture = TestBed.createComponent(WeightCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.formatWeight('Meter');

      expect(result).toEqual('Meter');
    });

    it('Should format the number value based on the number of decimals', () => {
      const fixture = TestBed.createComponent(WeightCellTemplateComponent);
      const component = fixture.componentInstance;
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      spyOn(translocoLocaleService, 'localizeNumber');

      component.formatWeight(100);

      expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(100, 'decimal', 'en-US', { maximumFractionDigits: 4 });
    });
  });
});
