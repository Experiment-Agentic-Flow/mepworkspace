import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { ContentFilterFactory } from './content-filter.factory';
import { TopazAssembliesProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';

describe('ContentFilterFactory', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const scopes = [];
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [ContentFilterFactory, { provide: TRANSLOCO_SCOPE, useFactory: () => scopes }],
    });
  });

  [
    {
      provider: TopazAssembliesProvider.ElectricalNA,
      expectedFilters: [
        {
          property: 'Continent',
          values: ['NA'],
        },
        {
          property: 'TradeDiscipline',
          values: ['Electrical'],
        },
      ],
    },
    {
      provider: TopazAssembliesProvider.ElectricalUK,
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
      provider: TopazAssembliesProvider.MechanicalUK,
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
    {
      provider: TopazAssembliesProvider.NA,
      expectedFilters: [
        {
          property: 'Continent',
          values: ['NA'],
        },
        {
          property: 'TradeDiscipline',
          values: ['Electrical'],
        },
      ],
    },
    {
      provider: TopazAssembliesProvider.UK,
      expectedFilters: [
        {
          property: 'Continent',
          values: ['UK'],
        },
        {
          property: 'TradeDiscipline',
          values: ['Electrical', 'Mechanical'],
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
    const getFiltersWithError = () => subject.getFilters('unconfigured' as TopazAssembliesProvider);

    expect(getFiltersWithError).toThrowError();
  });
});
