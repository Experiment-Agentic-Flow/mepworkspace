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
    const cases = [
      {
        isMetric: true,
        expectedCaption: 'Weight (kg/sqm)'
      },
      {
        isMetric: false,
        expectedCaption: 'Weight (lb/sqft)'
      },
    ];
    cases.forEach((testData) => {
      it(`should configure the weight caption according to the isMetric value`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption'; //TODO use translations
        };

        const definitions = TestBed.inject(GaugesGridColumnDefinition);
        definitions.isMetric = testData.isMetric;

        expect(definitions.weight.caption).toEqual(testData.expectedCaption);
      });
    });
  });
});
