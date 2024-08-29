import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DiscoveryNAContentProvider, DiscoveryUKContentProvider } from '@hcworkspace/ctui/content-providers/feature';
import { Catalog, Region } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { ItemLibraryContentProvider } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import {
  ComponentSearchConfigFactory,
  TopazComponentSearchConfig,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ContentProviderFactory } from './content-provider.factory';

fdescribe('ContentProviderFactory', () => {
  let featureFlagsFacade: FeatureFlagsFacade;
  let discoveryUKContentProviderStub: DiscoveryUKContentProvider;
  let discoveryNAContentProviderStub: DiscoveryNAContentProvider;
  let itemLibraryContentProvider: ItemLibraryContentProvider;
  let applicationSettingsApi: ApplicationSettingsApi;
  let topazComponentSearchConfigFactory: ComponentSearchConfigFactory;
  const topazSearchConfig = {
    providerKey: 'TopazComponent',
    searchAdapter: {} as DiscoverySearchAdapter,
  } as TopazComponentSearchConfig;

  beforeEach(() => {
    discoveryNAContentProviderStub = MockService(DiscoveryNAContentProvider, {
      initializeContentSearchProviderConfig: () => {},
    });
    discoveryUKContentProviderStub = MockService(DiscoveryUKContentProvider, {
      initializeContentSearchProviderConfig: () => {},
    });
    itemLibraryContentProvider = MockService(ItemLibraryContentProvider, { providerKey: Catalog.ItemLibrary });
    const dummyFeatureFlagsData = {} as FeatureToggleData;

    featureFlagsFacade = MockService(FeatureFlagsFacade);
    featureFlagsFacade.featureFlagData$ = of(dummyFeatureFlagsData);
    featureFlagsFacade.isUkLicenseFlag$ = EMPTY;
    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal('US' as Region),
    });
    topazComponentSearchConfigFactory = MockService(ComponentSearchConfigFactory);

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: FeatureFlagsFacade, useValue: featureFlagsFacade },
        { provide: DiscoveryNAContentProvider, useValue: discoveryNAContentProviderStub },
        { provide: DiscoveryUKContentProvider, useValue: discoveryUKContentProviderStub },
        { provide: ItemLibraryContentProvider, useValue: itemLibraryContentProvider },
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
        { provide: ComponentSearchConfigFactory, useValue: topazComponentSearchConfigFactory },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the NA Discovery provider when UK license is not used and Item library provider', (done) => {
    discoveryNAContentProviderStub.providerKey = Catalog.TopazNaElectrical;
    const initializeContentSearchProviderConfigSpy = jest.spyOn(
      discoveryNAContentProviderStub,
      'initializeContentSearchProviderConfig'
    );
    const expectedSearchConfig$ = of(topazSearchConfig);
    featureFlagsFacade.isUkLicenseFlag$ = of(false);
    jest.spyOn(applicationSettingsApi, 'region').mockReturnValue('US' as Region);
    jest
      .spyOn(topazComponentSearchConfigFactory, 'getSearchConfig')
      .mockImplementation(
        (x, y, z) =>
          x === TopazComponentProvider.NA && y === LaborUnits.TrimbleLabor && z === 'US' && expectedSearchConfig$
      );

    const subject = TestBed.inject(ContentProviderFactory);

    let providers;
    subject.contentProviders$.subscribe((p) => {
      providers = p;
      done();
    });

    expect(providers).toEqual([discoveryNAContentProviderStub, itemLibraryContentProvider]);
    expect(initializeContentSearchProviderConfigSpy).toHaveBeenCalledWith(expectedSearchConfig$);
  });

  it('should return the UK Discovery provider when UK license is used and Item library provider', (done) => {
    discoveryUKContentProviderStub.providerKey = Catalog.TopazUK;
    const initializeContentSearchProviderConfigSpy = jest.spyOn(
      discoveryUKContentProviderStub,
      'initializeContentSearchProviderConfig'
    );
    const expectedSearchConfig$ = of(topazSearchConfig);
    featureFlagsFacade.isUkLicenseFlag$ = of(true);
    jest.spyOn(applicationSettingsApi, 'region').mockReturnValue('UK' as Region);
    jest
      .spyOn(topazComponentSearchConfigFactory, 'getSearchConfig')
      .mockImplementation(
        (x, y, z) =>
          x === TopazComponentProvider.UK && y === LaborUnits.TrimbleLabor && z === 'UK' && expectedSearchConfig$
      );

    const subject = TestBed.inject(ContentProviderFactory);

    let providers;
    subject.contentProviders$.subscribe((p) => {
      providers = p;
      done();
    });

    expect(providers).toEqual([discoveryUKContentProviderStub, itemLibraryContentProvider]);
    expect(initializeContentSearchProviderConfigSpy).toHaveBeenCalledWith(expectedSearchConfig$);
  });
});
