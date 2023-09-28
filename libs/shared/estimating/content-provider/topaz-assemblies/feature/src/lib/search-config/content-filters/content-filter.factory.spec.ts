import { TestBed } from '@angular/core/testing';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { ContentFilterFactory } from './content-filter.factory';

describe('ContentFilterFactory', () => {
  beforeEach(() => {
    const scopes = [];
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ContentFilterFactory,
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  [
    {
      provider: TopazComponentProvider.ElectricalNA,
      expectedFilters: [
        {
          property: 'Continent',
          values: ['NA'],
        },
        {
          property: 'TradeDiscipline',
          values: ['Electrical'],
        },
  ]},
    {
      provider: TopazComponentProvider.ElectricalUK,
      expectedFilters: [
        {
          property: 'Continent',
          values: ['UK'],
        },
        {
          property: 'TradeDiscipline',
          values: ['Electrical'],
        },
      ],
    },
    {
      provider: TopazComponentProvider.MechanicalUK,
      expectedFilters: [
        {
          property: 'Continent',
          values: ['UK'],
        },
        {
          property: 'TradeDiscipline',
          values: ['Mechanical'],
        },
      ],
    },
  ].forEach((testCase) => {
    it(`should return the filter properties for provider: ${testCase.provider} `, () => {
      const subject = TestBed.inject(ContentFilterFactory);

      const actualFilters = subject.getFilters(testCase.provider);
      expect(actualFilters).toEqual(testCase.expectedFilters);
    });
  });

  it(`should throw an error when no filters have been configured for the given provider`, () => {
    const subject = TestBed.inject(ContentFilterFactory);
    const getFiltersWithError = () => subject.getFilters("unconfigured" as TopazComponentProvider);

    expect(getFiltersWithError).toThrowError();
  });
});
