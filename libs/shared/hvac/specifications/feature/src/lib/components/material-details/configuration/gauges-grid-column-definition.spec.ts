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
  })
});
