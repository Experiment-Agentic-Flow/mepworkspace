import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { ItemManagerStateService } from './item-manager-state.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { of, EMPTY } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

describe('ItemManagerStateService', () => {
  const contentViewStub = {
    viewType$: of()
  }

  const mepAuthenticateFacadeStub = <any>{token$: EMPTY};

  const licenseFacade = {
    featureFlagData$: of()
  }

  const appSettingsFacadeStub = {
    region$: EMPTY,
    get companySettings$() {
      return of(<any>{ region: null });
    }
  };

  const estimateFacadeStub = {
    clearSelectedEstimate(){},
    currency$: of('USD')
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ItemManagerStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub},
        { provide: ContentProviderFactory, useValue: {} },
        { provide: ApplicationSettingsFacade, useFactory: () =>  appSettingsFacadeStub },
        { provide: EstimatesFacade, useFactory: () =>  estimateFacadeStub },
        { provide: ContentViewTypeService, useFactory: () => contentViewStub},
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
        const subject = TestBed.inject(ItemManagerStateService);
        const estimatesStub = TestBed.inject(EstimatesFacade);

        const facadeSpy = spyOn(estimatesStub, 'clearSelectedEstimate');

        subject.clearSelectedEstimate();

        expect(facadeSpy).toHaveBeenCalled();
      });
    });

    it('should call getCurrencySymbol will estimatesFacade.currency$ and narrow', () => {
      const subject = TestBed.inject(ItemManagerStateService);

      const result = [];
      subject.currencySymbol$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual('$');
    });

    it('ngOnDestroy: should set alive to false ', () => {
      const service: ItemManagerStateService = TestBed.inject(ItemManagerStateService);
      service.alive = true;

      service.ngOnDestroy();

      expect(service.alive).toEqual(false);
    });
  });
