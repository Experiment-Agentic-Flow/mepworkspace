import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { ItemManagerStateService } from './item-manager-state.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { of, EMPTY } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

describe('ItemManagerStateService', () => {
  let licenseFacade: Partial<LicenseFacade>;

  const appSettingsFacadeStub = {
    region$: EMPTY,
    get companySettings$() {
      return of(<any>{ region: null });
    }
  };

  const estimateFacadeSub = {
    clearSelectedEstimate(){}
  }

  beforeEach(() => {
    licenseFacade = {};

    TestBed.configureTestingModule({
      providers: [ItemManagerStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: ContentProviderFactory, useValue: {} },
        { provide: ApplicationSettingsFacade, useFactory: () =>  appSettingsFacadeStub },
        { provide: EstimatesFacade, useFactory: () =>  estimateFacadeSub },
      ],
    });
  });

  describe('importLists$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_ImportFavourites: value } });
        const subject = TestBed.inject(ItemManagerStateService);
        expect(subject.importFavourites$).toBeObservable(hot('a', { a: value }));
      })
    );
  }); 
  
  describe('clearSelectedEstimate', () => {    
      it(`should call clearSelectedEstimate on the estimate facade`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_ImportFavourites: true } });
        const subject = TestBed.inject(ItemManagerStateService);
        const estimatesSub = TestBed.inject(EstimatesFacade);

        const facadeSpy = spyOn(estimatesSub, 'clearSelectedEstimate');

        subject.clearSelectedEstimate();
        
        expect(facadeSpy).toHaveBeenCalled();
      });
    });
  });  
