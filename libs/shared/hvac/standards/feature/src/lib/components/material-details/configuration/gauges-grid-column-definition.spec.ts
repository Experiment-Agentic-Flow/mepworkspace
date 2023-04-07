import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { GaugesGridColumnDefinition } from './gauges-grid-column-definition';

describe('GaugesGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [GaugesGridColumnDefinition],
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
          const transloco = TestBed.inject(TranslocoService);
          transloco.translate = () => {
            return testData.isMetric ? <any>'metric' : 'imperial';
          };

          const definitions = TestBed.inject(GaugesGridColumnDefinition);
          definitions.isMetric = testData.isMetric;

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
          const transloco = TestBed.inject(TranslocoService);
          transloco.translate = () => {
            return testData.isMetric ? <any>'metric' : 'imperial';
          };

          const definitions = TestBed.inject(GaugesGridColumnDefinition);
          definitions.isMetric = testData.isMetric;

          expect(definitions.flatSheetPrice.caption).toEqual(testData.expectedCaption);
        });
      });
    });

    describe('truncateValue', () => {
      let definitions;
      let event;

      beforeEach(() => {
        definitions = TestBed.inject(GaugesGridColumnDefinition);
        event = {event: {target: {value: undefined}}};
      });

      it('should truncate the whole number portion if it exceeds 6 digits', () => {
        event.event.target.value = '1234567';

        definitions.truncateValue(event);

        expect(event.event.target.value).toEqual('123456');
      });

      it('should not truncate the whole number portion if it does not exceed 6 digits', () => {
        event.event.target.value = '123';

        definitions.truncateValue(event);

        expect(event.event.target.value).toEqual('123');
      });

      it('should truncate only the whole number portion if it exceeds 6 digits and there is a fractional part', () => {
        event.event.target.value = '1234567.1234';

        definitions.truncateValue(event);

        expect(event.event.target.value).toEqual('123456.1234');
      });

    });
  })
});
