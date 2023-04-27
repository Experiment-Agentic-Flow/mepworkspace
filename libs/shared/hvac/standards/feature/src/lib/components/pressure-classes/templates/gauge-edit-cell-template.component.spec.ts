import { waitForAsync, TestBed } from '@angular/core/testing';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { GaugeEditCellTemplateComponent } from './gauge-edit-cell-template.component';

describe('GaugeEditCellTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() {},
    getLocale() {return 'en-US'},
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [GaugeEditCellTemplateComponent],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
      ],
    }).compileComponents();
  }));

  describe('formatGauge', () => {
    it('Should not format the string value', () => {
      const fixture = TestBed.createComponent(GaugeEditCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.formatGauge('Meter');

      expect(result).toEqual('Meter');
    });

    it('Should format the number value based on the number of decimals', () => {
      const fixture = TestBed.createComponent(GaugeEditCellTemplateComponent);
      const component = fixture.componentInstance;
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      spyOn(translocoLocaleService, 'localizeNumber');

      component.formatGauge(100);

      expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(100, 'decimal', 'en-US', { maximumFractionDigits: 4 });
    });
  });
});
