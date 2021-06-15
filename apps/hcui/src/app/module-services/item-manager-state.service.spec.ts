import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { ItemManagerStateService } from './item-manager-state.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { of, EMPTY } from 'rxjs';

describe('ItemManagerStateService', () => {
  let licenseFacade: Partial<LicenseFacade>;

  const appSettingsFacadeStub = {
    region$: EMPTY,
    get companySettings$() {
      return of(<any>{ region: null });
    }
  };

  beforeEach(() => {
    licenseFacade = {};

    TestBed.configureTestingModule({
      providers: [ItemManagerStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: ContentProviderFactory, useValue: {} },
        { provide: ApplicationSettingsFacade, useFactory: () =>  appSettingsFacadeStub },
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
});
