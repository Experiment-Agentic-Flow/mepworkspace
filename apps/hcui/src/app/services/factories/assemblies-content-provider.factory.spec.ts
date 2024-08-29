import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DiscoveryNAContentProvider, DiscoveryUKContentProvider } from '@hcworkspace/ctui/content-providers/feature';
import { Catalog, Region } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { DiscoverySearchAdapter } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import {
  ComponentSearchConfigFactory,
  TopazComponentSearchConfig,
} from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { TrimbleLibrarySearchAdapter } from '@hcworkspace/shared/estimating/content-provider/trimble-library/data-access';
import {
  TrimbleLibrarySearchConfig,
  TrimbleLibrarySearchConfigFactory,
} from '@hcworkspace/shared/estimating/content-provider/trimble-library/feature';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AssembliesContentProviderFactory } from './assemblies-content-provider.factory';

describe('AssembliesContentProviderFactory', () => {
  let featureFlagsApi;
  let applicationSettingsApi: ApplicationSettingsApi;
  let discoveryUKContentProviderStub: DiscoveryUKContentProvider;
  let discoveryNAContentProviderStub: DiscoveryNAContentProvider;
  const trimbleLibrarySearchConfig = {
    providerKey: 'TopazComponent',
    searchAdapter: {} as TrimbleLibrarySearchAdapter,
  } as TrimbleLibrarySearchConfig;
  const topazSearchConfig = {
    providerKey: 'TopazComponent',
    searchAdapter: {} as DiscoverySearchAdapter,
  } as TopazComponentSearchConfig;
  let topazComponentSearchConfigFactory: ComponentSearchConfigFactory;
  let trimbleLibraryComponentSearchConfigFactory: TrimbleLibrarySearchConfigFactory;

  beforeEach(() => {
    discoveryNAContentProviderStub = MockService(DiscoveryNAContentProvider, {
      initializeContentSearchProviderConfig: () => {},
    });
    discoveryUKContentProviderStub = MockService(DiscoveryUKContentProvider, {
      initializeContentSearchProviderConfig: () => {},
    });

    featureFlagsApi = {
      isUkLicenseFlag$: EMPTY,
      featureTopazUserPricing$: EMPTY,
    };
    topazComponentSearchConfigFactory = MockService(ComponentSearchConfigFactory);
    trimbleLibraryComponentSearchConfigFactory = MockService(TrimbleLibrarySearchConfigFactory, {
      getSearchConfig: () => of(trimbleLibrarySearchConfig),
    });
    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      region: signal('US' as Region),
    });
    TestBed.configureTestingModule({
      providers: [
        AssembliesContentProviderFactory,
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: DiscoveryNAContentProvider, useValue: discoveryNAContentProviderStub },
        { provide: DiscoveryUKContentProvider, useValue: discoveryUKContentProviderStub },
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
        { provide: ComponentSearchConfigFactory, useValue: topazComponentSearchConfigFactory },
        { provide: TrimbleLibrarySearchConfigFactory, useValue: trimbleLibraryComponentSearchConfigFactory },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the UK Discovery provider when UK license is used and use trimble library search config factory when featureTopazUserPricing is true', (done) => {
    discoveryUKContentProviderStub.providerKey = Catalog.TopazUK;
    const initializeContentSearchProviderConfigSpy = spyOn(
      discoveryUKContentProviderStub,
      'initializeContentSearchProviderConfig'
    );
    const expectedTrimbleLibrarySearchConfig$ = of(trimbleLibrarySearchConfig);

    featureFlagsApi.isUkLicenseFlag$ = of(true);
    featureFlagsApi.featureTopazUserPricing$ = of(true);
    spyOn(applicationSettingsApi, 'region').and.returnValue('UK' as Region);
    spyOn(trimbleLibraryComponentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.UK, LaborUnits.TrimbleLabor, 'UK')
      .and.returnValue(expectedTrimbleLibrarySearchConfig$);
    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([discoveryUKContentProviderStub]);
    expect(trimbleLibraryComponentSearchConfigFactory.getSearchConfig).toHaveBeenCalledWith(
      TopazComponentProvider.UK,
      LaborUnits.TrimbleLabor,
      'UK'
    );
    expect(initializeContentSearchProviderConfigSpy).toHaveBeenCalledWith(expectedTrimbleLibrarySearchConfig$);
  });

  it('should return the UK Discovery provider when UK license is used and use topaz search config factory when featureTopazUserPricing is false', (done) => {
    discoveryUKContentProviderStub.providerKey = Catalog.TopazUK;
    const initializeContentSearchProviderConfigSpy = spyOn(
      discoveryUKContentProviderStub,
      'initializeContentSearchProviderConfig'
    );
    const expectedSearchConfig$ = of(topazSearchConfig);

    featureFlagsApi.isUkLicenseFlag$ = of(true);
    featureFlagsApi.featureTopazUserPricing$ = of(false);
    spyOn(applicationSettingsApi, 'region').and.returnValue('UK' as Region);
    spyOn(topazComponentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.UK, LaborUnits.TrimbleLabor, 'UK')
      .and.returnValue(expectedSearchConfig$);
    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([discoveryUKContentProviderStub]);
    expect(topazComponentSearchConfigFactory.getSearchConfig).toHaveBeenCalledWith(
      TopazComponentProvider.UK,
      LaborUnits.TrimbleLabor,
      'UK'
    );
    expect(initializeContentSearchProviderConfigSpy).toHaveBeenCalledWith(expectedSearchConfig$);
  });

  it('should return the NA Discovery provider when UK license is not used and use trimble library search config factory when featureTopazUserPricing is true', (done) => {
    discoveryNAContentProviderStub.providerKey = Catalog.TopazNaElectrical;
    const initializeContentSearchProviderConfigSpy = spyOn(
      discoveryNAContentProviderStub,
      'initializeContentSearchProviderConfig'
    );
    const expectedTrimbleLibrarySearchConfig$ = of(trimbleLibrarySearchConfig);

    featureFlagsApi.isUkLicenseFlag$ = of(false);
    featureFlagsApi.featureTopazUserPricing$ = of(true);
    spyOn(applicationSettingsApi, 'region').and.returnValue('US' as Region);
    spyOn(trimbleLibraryComponentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.NA, LaborUnits.TrimbleLabor, 'US')
      .and.returnValue(expectedTrimbleLibrarySearchConfig$);
    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([discoveryNAContentProviderStub]);
    expect(trimbleLibraryComponentSearchConfigFactory.getSearchConfig).toHaveBeenCalledWith(
      TopazComponentProvider.NA,
      LaborUnits.TrimbleLabor,
      'US'
    );
    expect(initializeContentSearchProviderConfigSpy).toHaveBeenCalledWith(expectedTrimbleLibrarySearchConfig$);
  });

  it('should return the UK Discovery provider when UK license is used and use topaz search config factory when featureTopazUserPricing is false', (done) => {
    discoveryNAContentProviderStub.providerKey = Catalog.TopazNaElectrical;
    const initializeContentSearchProviderConfigSpy = spyOn(
      discoveryNAContentProviderStub,
      'initializeContentSearchProviderConfig'
    );
    const expectedSearchConfig$ = of(topazSearchConfig);

    featureFlagsApi.isUkLicenseFlag$ = of(false);
    featureFlagsApi.featureTopazUserPricing$ = of(false);
    spyOn(applicationSettingsApi, 'region').and.returnValue('US' as Region);
    spyOn(topazComponentSearchConfigFactory, 'getSearchConfig')
      .withArgs(TopazComponentProvider.NA, LaborUnits.TrimbleLabor, 'US')
      .and.returnValue(expectedSearchConfig$);
    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([discoveryNAContentProviderStub]);
    expect(topazComponentSearchConfigFactory.getSearchConfig).toHaveBeenCalledWith(
      TopazComponentProvider.NA,
      LaborUnits.TrimbleLabor,
      'US'
    );
    expect(initializeContentSearchProviderConfigSpy).toHaveBeenCalledWith(expectedSearchConfig$);
  });
});
