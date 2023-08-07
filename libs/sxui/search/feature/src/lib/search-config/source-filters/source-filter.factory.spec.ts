import { TestBed } from '@angular/core/testing';
import { ContinentCode, TradeDiscipline } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { SxuiSourceFilterFactory } from './source-filter.factory';

describe('SxuiSourceFilterFactory', () => {
  beforeEach(() => {
    const scopes = [];
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        SxuiSourceFilterFactory,
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });


    it(`should return the filter properties `, () => {
      const subject = TestBed.inject(SxuiSourceFilterFactory);
      const testCase = {
        provider: TopazComponentProvider.ElectricalNA,
        expectedFilters: [
          { property: 'ContinentCode', values: [ContinentCode.NA] },
          { property: 'TradeDisciplines', values: [TradeDiscipline.Electrical] },
        ],
      }

      const actualFilters = subject.getFilters();
      expect(actualFilters).toEqual(testCase.expectedFilters);
    });
});
