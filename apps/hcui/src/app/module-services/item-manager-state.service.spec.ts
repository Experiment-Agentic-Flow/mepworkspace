import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { hot } from 'jasmine-marbles';
import { ItemManagerStateService } from './item-manager-state.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { of, EMPTY } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';

describe('ItemManagerStateService', () => {
  const mepAuthenticateFacadeStub = <any>{ token$: EMPTY };

  const licenseFacade = {
    featureFlagData$: of(),
    license$: of(),
  };

  const appSettingsFacadeStub = {
    region$: EMPTY,
    get applicationSettings$() {
      return of(<any>{ region: null });
    },
  };

  const estimateFacadeStub = {
    clearSelectedEstimate() {},
  };

  const customerFacade = <any>{
    selectedCustomer$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ItemManagerStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: ContentProviderFactory, useValue: {} },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: CustomerFacade, useFactory: () => customerFacade },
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

  describe('priceAndLaborUnitFeatureEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_DEV_PriceLabourUnit: value } });
        const subject = TestBed.inject(ItemManagerStateService);
        expect(subject.priceAndLaborUnitFeatureEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('improveFavoritesFeatureEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_ImproveFavorites: value } });
        const subject = TestBed.inject(ItemManagerStateService);
        expect(subject.improveFavoritesFeatureEnabled$).toBeObservable(hot('a', { a: value }));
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

  it('ngOnDestroy: should set alive to false ', () => {
    const service: ItemManagerStateService = TestBed.inject(ItemManagerStateService);
    service.alive = true;

    service.ngOnDestroy();

    expect(service.alive).toEqual(false);
  });

  describe('accessCraftTableEnabled$', () => {
    [
      { featureFlag: true, feature: 'FEA-MEP-CRAFTTABLE', expected: true },
      { featureFlag: false, feature: 'FEA-MEP-CRAFTTABLE', expected: false },
      { featureFlag: true, feature: 'FEA-MEP-CORE', expected: false },
      { featureFlag: false, feature: 'FEA-MEP-CORE', expected: false },
    ].forEach((testCase) =>
      it(`should be ${testCase.expected} based on feature flag ${testCase.featureFlag} and feature ${testCase.feature}`, (done) => {
        const trimbleLicense = {
          features: [testCase.feature],
        } as TrimbleLicense;

        licenseFacade.featureFlagData$ = of({ TruEst_AccessCraftTable: testCase.featureFlag } as FeatureToggleData);
        licenseFacade.license$ = of(trimbleLicense);

        const subject = TestBed.inject(ItemManagerStateService);
        subject.accessCraftTableEnabled$.subscribe((result) => {
          expect(result).toBe(testCase.expected);
          done();
        });
      })
    );
  });
});
