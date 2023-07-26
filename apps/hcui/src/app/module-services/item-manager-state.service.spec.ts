import { TestBed } from '@angular/core/testing';
import { hot } from 'jasmine-marbles';
import { ItemManagerStateService } from './item-manager-state.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { of, EMPTY } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { AssembliesHelper } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { MockService } from 'ng-mocks';
import { ContentViewTypeService } from '../services/content-view-type.service';

describe('ItemManagerStateService', () => {
  let assembliesHelper: AssembliesHelper;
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

  const contentViewTypeService = MockService(ContentViewTypeService, {
    viewType$: EMPTY,
  });

  beforeEach(() => {
    assembliesHelper = MockService(AssembliesHelper);
    spyOnAllFunctions(assembliesHelper);

    TestBed.configureTestingModule({
      providers: [
        ItemManagerStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: ContentProviderFactory, useValue: {} },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: CustomerFacade, useFactory: () => customerFacade },
        { provide: AssembliesHelper, useValue: assembliesHelper },
        { provide: ContentViewTypeService, useFactory: () => contentViewTypeService },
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

  describe('improveFavoritesFeatureEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_ImproveFavorites: value } });
        const subject = TestBed.inject(ItemManagerStateService);
        expect(subject.improveFavoritesFeatureEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('hvacFeatureEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_HVAC: value } });
        const subject = TestBed.inject(ItemManagerStateService);
        expect(subject.hvacFeatureEnabled$).toBeObservable(hot('a', { a: value }));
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
      {
        featureFlag: true,
        feature: 'FEA-MEP-CRAFTTABLE',
        checkRegionWithIndustries: true,
        accessCraftTableEnabled: true,
      },
      {
        featureFlag: true,
        feature: 'FEA-MEP-CRAFTTABLE',
        checkRegionWithIndustries: false,
        accessCraftTableEnabled: false,
      },
      {
        featureFlag: false,
        feature: 'FEA-MEP-CRAFTTABLE',
        checkRegionWithIndustries: true,
        accessCraftTableEnabled: false,
      },
      {
        featureFlag: false,
        feature: 'FEA-MEP-CRAFTTABLE',
        checkRegionWithIndustries: false,
        accessCraftTableEnabled: false,
      },
      { featureFlag: true, feature: 'FEA-MEP-OTHER', checkRegionWithIndustries: true, accessCraftTableEnabled: false },
      { featureFlag: true, feature: 'FEA-MEP-OTHER', checkRegionWithIndustries: false, accessCraftTableEnabled: false },
      { featureFlag: false, feature: 'FEA-MEP-OTHER', checkRegionWithIndustries: true, accessCraftTableEnabled: false },
      {
        featureFlag: false,
        feature: 'FEA-MEP-OTHER',
        checkRegionWithIndustries: false,
        accessCraftTableEnabled: false,
      },
    ].forEach((testCase) =>
      it(`should provide value ${testCase.accessCraftTableEnabled} for accessCraftTable when
        feature flag is ${testCase.featureFlag},
        feature is ${testCase.feature} and
        checkIfSelectedRegionAndIndustriesAreSupported is ${testCase.checkRegionWithIndustries}`, (done) => {
        const trimbleLicense = {
          features: [testCase.feature],
        } as TrimbleLicense;

        licenseFacade.featureFlagData$ = of({ TruEst_AccessCraftTable: testCase.featureFlag } as FeatureToggleData);
        licenseFacade.license$ = of(trimbleLicense);

        (assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(
          testCase.checkRegionWithIndustries
        );

        const subject = TestBed.inject(ItemManagerStateService);
        subject.accessCraftTableEnabled$.subscribe((result) => {
          expect(result).toBe(testCase.accessCraftTableEnabled);
          done();
        });
      })
    );
  });
});
