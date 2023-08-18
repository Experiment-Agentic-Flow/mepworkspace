import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { GaugesGridColumnDefinition } from './gauges-grid-column-definition';
import { StateService } from 'libs/shared/hvac/hvac-settings/feature/src/lib/application-services/state.service';
import { of } from 'rxjs';


describe('GaugesGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [GaugesGridColumnDefinition,
        
        {provide:StateService, useValue:{
          userSettings$: of({
            measurementUnit: "MetricScale"
          }),
          region$: of('US')
        }}],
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
    });

    describe('flat sheet price column', () => {
      const cases = [
        {
          isMetric: true,
          expectedCaption: 'metric ($/metric)'
        },
        {
          isMetric: false,
          expectedCaption: 'imperial ($/imperial)'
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
      

          expect(definitions.flatSheetPrice.caption).toEqual(testData.expectedCaption);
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
  })
});
