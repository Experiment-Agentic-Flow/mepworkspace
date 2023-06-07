import { TestBed } from '@angular/core/testing';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { Mock, MockService } from 'ng-mocks';
import { TakeoffAssembliesFeatureStateService } from './assembly-takeoff-feature-state.service';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { of } from 'rxjs';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { AssembliesTakeoffSearchConfigFactory } from '../services/factories/assemblies-takeoff-search-config.factory';

describe('AssembliesDataAccessStateService', () => {
  let estimateFacade: HcuiEstimatesFacade;
  let searchConfig: AssembliesTakeoffSearchConfigFactory;

  beforeEach(() => {
    estimateFacade = MockService(HcuiEstimatesFacade);
    estimateFacade.currency$ = of(Currency.CHF);

    searchConfig = MockService(AssembliesTakeoffSearchConfigFactory);
    spyOnAllFunctions(searchConfig);

    TestBed.configureTestingModule({
      providers: [
        TakeoffAssembliesFeatureStateService,
        {
          provide: HcuiEstimatesFacade,
          useValue: estimateFacade,
        },
        {
            provide: AssembliesTakeoffSearchConfigFactory,
            useValue: searchConfig,
          },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('currency$', () => {
    it('should call currency of estimateFacade', () => {
      const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);
      const emits = [];
      subject.currency$.subscribe(x => emits.push(x));
      expect(emits[0]).toEqual(Currency.CHF);
    });
  });

  describe('searchProviderConfigs$', () => {
    it('should call assembliesTakeoffSearchConfigFactory.getSearchConfigs', () => {
      const subject = TestBed.inject(TakeoffAssembliesFeatureStateService);
      const emits = [];
      subject.currency$.subscribe(x => emits.push(x));
      expect(searchConfig.getSearchConfigs).toHaveBeenCalled();
    });
  });
});
