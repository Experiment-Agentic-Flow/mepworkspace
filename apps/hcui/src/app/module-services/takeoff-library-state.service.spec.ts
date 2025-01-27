import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { LibraryTakeoffSearchConfigFactory } from '../services/factories/library-takeoff-search-config.factory';
import { TakeoffLibraryStateService } from './takeoff-library-state.service';

describe('TakeoffLibraryStateService', () => {
  beforeEach(() => {
    const configFactory = MockService(LibraryTakeoffSearchConfigFactory, { getSearchConfigs: () => EMPTY });
    const estimatesFacade = MockService(EstimatesFacade, {
      currency$: of(Currency.GBP),
    });

    TestBed.configureTestingModule({
      providers: [
        TakeoffLibraryStateService,
        { provide: LibraryTakeoffSearchConfigFactory, useFactory: () => configFactory },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffLibraryStateService);
    expect(subject).toBeTruthy();
  });

  it('should provide searchProviderConfigs$', () => {
    const expectedConfigs = <any>[{ provider: 'A' }, { provider: 'B' }];
    const configFactory = TestBed.inject(LibraryTakeoffSearchConfigFactory);
    jest.spyOn(configFactory, 'getSearchConfigs').mockReturnValue(of(expectedConfigs));

    let actualConfigs: ContentSearchProviderConfig[];
    const subject = TestBed.inject(TakeoffLibraryStateService) as TakeoffLibraryStateService;
    subject.searchProviderConfigs$.subscribe((result) => (actualConfigs = result));
    expect(actualConfigs).toEqual(expectedConfigs);
  });

  describe('currency$', () => {
    it('should provide the estimates currency as a string', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.currency$ = of(Currency.USD);
      const subject = TestBed.inject(TakeoffLibraryStateService) as TakeoffLibraryStateService;

      let result;
      subject.currency$.subscribe((currency) => (result = currency));

      expect(result).toEqual('USD');
    });
  });
});
