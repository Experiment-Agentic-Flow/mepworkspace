import { TestBed } from '@angular/core/testing';
import { LuckinsIghSearchProvider } from './luckins-igh-search-provider.adapter';
import { LuckinsSearchService, LuckinsDataFilter } from '@hcworkspace/shared/content-providers/luckins/data-access';

describe('LuckinsSearchProvider', () => {
  const luckinsSearchServiceStub = <LuckinsSearchService>{
    search(searchTerm: LuckinsDataFilter) {}
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LuckinsIghSearchProvider,
        { provide: LuckinsSearchService, useFactory: () => luckinsSearchServiceStub }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(LuckinsIghSearchProvider);
    expect(subject).toBeDefined();
  });

  it('should disable drilldown filter support', () => {
    const subject = TestBed.inject(LuckinsIghSearchProvider) as LuckinsIghSearchProvider;
    expect(subject.filterCategoriesSupported).toBeFalsy();
  });
});
