import { waitForAsync, TestBed, tick } from '@angular/core/testing';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { WeightCellTemplateComponent } from './weight-cell-template.component';
import { StateService } from 'libs/shared/hvac/hvac-settings/feature/src/lib/application-services/state.service';
import { of } from 'rxjs';

describe('WeightCellTemplateComponent', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() { },
    getLocale() { return 'en-US' },
  };
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [WeightCellTemplateComponent],
      providers: [
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
        {
          provide: StateService, useValue: {
            userSettings$: of({
              measurementUnit: "USScale"
            }),
            region$: of('US')
          }
        }],
    }).compileComponents();
  }));

  describe('formatWeight', () => {
    it('Should not format the string value', () => {
      const fixture = TestBed.createComponent(WeightCellTemplateComponent);
      const component = fixture.componentInstance;

      const result = component.formatWeight('Meter');

      expect(result).toEqual('Meter');
    });

    [
      { isMetric: true, input: 100, output: 100 },
      { isMetric: false, input: 100, output: 20.48161436196288 }
    ].forEach((testCase) => {
      it('Should format the number value based on the number of decimals', () => {
        const fixture = TestBed.createComponent(WeightCellTemplateComponent);
        const stateService = TestBed.inject(StateService);
        stateService.
          userSettings$ = of({
            measurementUnit: testCase.isMetric ? 'MetricScale' : "USScale"
          });

        stateService.region$ = of('US');
        const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
        spyOn(translocoLocaleService, 'localizeNumber');
        const component = fixture.componentInstance;

        component.ngOnInit();
        component.formatWeight(testCase.input);

        expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(testCase.output, 'decimal', 'en-US', { maximumFractionDigits: 5, minimumFractionDigits: 5 });
      });
    });
  });
});
