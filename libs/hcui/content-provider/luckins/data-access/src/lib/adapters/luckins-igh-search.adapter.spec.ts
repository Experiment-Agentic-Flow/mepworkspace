import { TestBed } from '@angular/core/testing';
import { LuckinsDataFilter } from '../models/luckins-data-filter.model';
import { LuckinsSearchService } from '../services/luckins-search.service';
import { LuckinsIghSearchAdapter } from './luckins-igh-search.adapter';

describe('LuckinsIghSearchAdapter', () => {
  const luckinsSearchServiceStub = <LuckinsSearchService>{
    search(searchTerm: LuckinsDataFilter) {},
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LuckinsIghSearchAdapter,
        { provide: LuckinsSearchService, useFactory: () => luckinsSearchServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(LuckinsIghSearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should disable drilldown filter support', () => {
    const subject = TestBed.inject(LuckinsIghSearchAdapter);
    expect(subject.filterCategoriesSupported).toBeFalsy();
  });
});
