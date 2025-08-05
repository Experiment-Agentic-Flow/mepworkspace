import { TestBed } from '@angular/core/testing';
import { ContinentCode, TradeDiscipline } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { SourceFilterFactory } from './source-filter.factory';

describe('SourceFilterFactory', () => {
  beforeEach(() => {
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
      providers: [SourceFilterFactory, { provide: TRANSLOCO_SCOPE, useFactory: () => scopes }],
    });
  });

  [
    {
      provider: TopazComponentProvider.ElectricalNA,
      expectedFilters: [
        { property: 'ContinentCode', values: [ContinentCode.NA] },
        { property: 'TradeDisciplines', values: [TradeDiscipline.Electrical] },
      ],
    },
    {
      provider: TopazComponentProvider.ElectricalUK,
      expectedFilters: [
        { property: 'ContinentCode', values: [ContinentCode.EU] },
        { property: 'CountryCode', values: ['GB'] },
        { property: 'TradeDisciplines', values: [TradeDiscipline.Electrical, TradeDiscipline.LowVoltage] },
      ],
    },
    {
      provider: TopazComponentProvider.MechanicalNA,
      expectedFilters: [
        { property: 'ContinentCode', values: [ContinentCode.NA] },
        { property: 'TradeDisciplines', values: [TradeDiscipline.Piping, TradeDiscipline.Plumbing] },
      ],
    },
    {
      provider: TopazComponentProvider.MechanicalUK,
      expectedFilters: [
        { property: 'ContinentCode', values: [ContinentCode.EU] },
        { property: 'CountryCode', values: ['GB'] },
        { property: 'TradeDisciplines', values: [TradeDiscipline.Piping, TradeDiscipline.Plumbing] },
      ],
    },
    {
      provider: TopazComponentProvider.UK,
      expectedFilters: [
        { property: 'ContinentCode', values: [ContinentCode.EU] },
        { property: 'CountryCode', values: ['GB'] },
        {
          property: 'TradeDisciplines',
          values: [
            TradeDiscipline.Electrical,
            TradeDiscipline.LowVoltage,
            TradeDiscipline.Piping,
            TradeDiscipline.Plumbing,
          ],
        },
      ],
    },
    {
      provider: TopazComponentProvider.NA,
      expectedFilters: [
        { property: 'ContinentCode', values: [ContinentCode.NA] },
        {
          property: 'TradeDisciplines',
          values: [TradeDiscipline.Electrical, TradeDiscipline.Piping, TradeDiscipline.Plumbing],
        },
      ],
    },
  ].forEach((testCase) => {
    it(`should return the filter properties for provider: ${testCase.provider} `, () => {
      const subject = TestBed.inject(SourceFilterFactory);

      const actualFilters = subject.getFilters(testCase.provider);
      expect(actualFilters).toEqual(testCase.expectedFilters);
    });
  });

  it(`should throw an error when no filters have been configured for the given provider`, () => {
    const subject = TestBed.inject(SourceFilterFactory);
    const getFiltersWithError = () => subject.getFilters('unconfigured' as TopazComponentProvider);

    expect(getFiltersWithError).toThrowError();
  });
});
