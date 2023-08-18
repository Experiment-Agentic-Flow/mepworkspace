import { waitForAsync, TestBed } from '@angular/core/testing';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { WeightCellTemplateComponent } from './weight-cell-template.component';
import { StateService } from 'libs/shared/hvac/hvac-settings/feature/src/lib/application-services/state.service';
import { of } from 'rxjs';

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
        {provide:StateService, useValue:{
          userSettings$: of({
            measurementUnit: "MetricScale"
          }),
          region$: of('US')
        }}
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

      expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(20.4816, 'decimal', 'en-US', { maximumFractionDigits: 5 });
    });
  });
});
