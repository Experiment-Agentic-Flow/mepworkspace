import { TestBed } from '@angular/core/testing';
import {
  DiscoveryNAContentProvider,
  DiscoveryUKContentProvider,
} from '@hcworkspace/ctui/content-providers/feature';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EMPTY, of } from 'rxjs';
import { ContentProviderFactory } from './content-provider.factory';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';
import { MockService } from 'ng-mocks';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('ContentProviderFactory', () => {
  let featureFlagsFacade: FeatureFlagsFacade;

  beforeEach(() => {
    const dummyProvider = {};
    const dummyFeatureFlagsData = {} as FeatureToggleData;

    featureFlagsFacade = MockService(FeatureFlagsFacade);
    featureFlagsFacade.featureFlagData$ = of(dummyFeatureFlagsData);
    featureFlagsFacade.isUkLicenseFlag$ = EMPTY;

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: FeatureFlagsFacade, useValue: featureFlagsFacade },
        { provide: DiscoveryNAContentProvider, useValue: dummyProvider },
        { provide: DiscoveryUKContentProvider, useValue: dummyProvider },
        { provide: ItemLibraryContentProvider, useValue: dummyProvider },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the UK Discovery provider when UK license is used', (done) => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryUKContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazUK;

    featureFlagsFacade.isUkLicenseFlag$ = of(true);

    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should return the NA Discovery provider when UK license is not used', (done) => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryNAContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazNaElectrical;

    featureFlagsFacade.isUkLicenseFlag$ = of(false);

    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });
  
  it('should return the NA Discovery provider when UK license is not used and Item library provider when CT_TrimbleCreatorReplacement is true ', (done) => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryNAContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazNaElectrical;
    const expectedItemLibraryContentProvider = TestBed.inject(ItemLibraryContentProvider);
    expectedItemLibraryContentProvider.providerKey = Catalog.ItemLibrary;

    const featureFlagsDataMock = {
      CT_TrimbleCreatorReplacement: true,
    } as FeatureToggleData;

    featureFlagsFacade.featureFlagData$ = of(featureFlagsDataMock)
    featureFlagsFacade.isUkLicenseFlag$ = of(false);
    const subject = TestBed.inject(ContentProviderFactory);

    let providers;
    subject.contentProviders$.subscribe((p) => {
      providers = p;
      done();
    });

    expect(providers).toEqual([expectedDiscoveryContentProvider, expectedItemLibraryContentProvider]);
  });
});
