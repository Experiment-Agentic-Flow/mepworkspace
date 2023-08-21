import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { GaugesGridColumnDefinition } from './gauges-grid-column-definition';
import { StateService } from 'libs/shared/hvac/hvac-settings/feature/src/lib/application-services/state.service';
import { of } from 'rxjs';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { MaterialDetailsUtils } from '../material-details-utils';


describe('GaugesGridColumnDefinition', () => {
  const translocoLocaleServiceStub = <any>{
    localizeNumber() { },
    getLocale() { return 'en-US' },
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [GaugesGridColumnDefinition,
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleServiceStub,
        },
        {
          provide: StateService, useValue: {
            userSettings$: of({
              measurementUnit: "MetricScale"
            }),
            region$: of('US')
          }
        }],
    });
  });

  describe('configure gauges columns', () => {
    describe('weight column', () => {
      const cases = [
        {
          isMetric: true,
          expectedCaption: 'metric (metric/metric)'
        },
        {
          isMetric: false,
          expectedCaption: 'imperial (imperial/imperial)'
        },
      ];
      cases.forEach((testData) => {
        it(`should configure the weight caption according to the isMetric value`, () => {
          TestBed.overrideProvider(StateService, {
            useValue: {
              userSettings$: of({
                measurementUnit: testData.isMetric ? 'MetricScale' : "USScale"
              }),
              region$: of('US')
            }
          });
          const transloco = TestBed.inject(TranslocoService);
          transloco.translate = () => {
            return testData.isMetric ? <any>'metric' : 'imperial';
          };
          const definitions = TestBed.inject(GaugesGridColumnDefinition);

          expect(definitions.weight.caption).toEqual(testData.expectedCaption);
        });
      });

      it(`should configure the weight caption `, () => {
        const definitions = TestBed.inject(GaugesGridColumnDefinition);

        spyOn(definitions, "updateInitialValue");
        definitions.weight.editorOptions.onInitialized();

        expect(definitions.updateInitialValue).toHaveBeenCalledTimes(1);
      });

    });

    describe('flat sheet price column', () => {
      const cases = [
        {
          isMetric: true,
          expectedCaption: 'metric ($/metric)',
          region: "US"
        },
        {
          isMetric: false,
          expectedCaption: 'imperial ($/imperial)',
          region: "US"
        },
        {
          isMetric: true,
          expectedCaption: 'metric (£/metric)',
          region: "UK"
        },
        {
          isMetric: false,
          expectedCaption: 'imperial (£/imperial)',
          region: "UK"
        },
      ];
      cases.forEach((testData) => {
        it(`should configure the flat sheet price caption according to the isMetric value`, () => {
          TestBed.overrideProvider(StateService, {
            useValue: {
              userSettings$: of({
                measurementUnit: testData.isMetric ? 'MetricScale' : "USScale"
              }),
              region$: of(testData.region)
            }
          });


          const transloco = TestBed.inject(TranslocoService);
          transloco.translate = () => {
            return testData.isMetric ? <any>'metric' : 'imperial';
          };

          const definitions = TestBed.inject(GaugesGridColumnDefinition);


          expect(definitions.flatSheetPrice.caption).toEqual(testData.expectedCaption);
        });
      });

      it(`should configure the weight caption `, () => {
        const definitions = TestBed.inject(GaugesGridColumnDefinition);
        spyOn(definitions, "updateInitialValue");
        definitions.flatSheetPrice.editorOptions.onInitialized();

        expect(definitions.updateInitialValue).toHaveBeenCalledTimes(1);
      });

    });
  });

  describe('truncateValue', () => {
    let definitions;
    let event;

    beforeEach(() => {
      definitions = TestBed.inject(GaugesGridColumnDefinition);
      event = { event: { target: { value: undefined } } };
    });

    [
      { input: '1234567', output: '123456' },
      { input: '123', output: '123' },
      { input: '1234567.1234', output: '123456.1234' },
      { input: '123,456.789', output: '123456.789' },
      { input: '123,123,123.123', output: '123123.123' },
    ].forEach((testCase) => {
      it(`should return ${testCase.output} given ${testCase.input}`, () => {
        event.event.target.value = testCase.input;

        definitions.truncateValue(event);

        expect(event.event.target.value).toEqual(testCase.output);
      });
    });
  });

  describe('updateInitialWeight', () => {
    let definitions;
    let event;

    beforeEach(() => {
      definitions = TestBed.inject(GaugesGridColumnDefinition);

    });
    it(`should return '3.12358' given 3.123576666686`, () => {
      const inputValue = '3.123576666686';
      const expectedValue = '3.12358';
      event = {
        component: {
          option(value: string, value2?: number): string {
            return inputValue;
          }
        }
      };

      spyOn(event.component, "option").and.callThrough();
      spyOn(MaterialDetailsUtils, "convertMetricToImperial").and.returnValue(expectedValue);
      definitions.updateInitialValue(event, MaterialDetailsUtils.kgPerSqMeterToLbPerSqFootFactor);

      expect(event.component.option).toHaveBeenCalledWith('value')
      expect(event.component.option).toHaveBeenCalledWith('value', expectedValue)
    });
  });
});
