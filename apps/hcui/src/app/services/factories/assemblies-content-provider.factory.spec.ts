import { TestBed } from '@angular/core/testing';
import {
  DiscoveryNAContentProvider,
  DiscoveryUKContentProvider,
} from '@hcworkspace/ctui/content-providers/feature';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EMPTY, of } from 'rxjs';
import { AssembliesContentProviderFactory } from './assemblies-content-provider.factory';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('AssembliesContentProviderFactory', () => {
  let featureFlagsApi;

  beforeEach(() => {
    const discoveryNAContentProviderStub = {};
    const discoveryUKContentProviderStub = {};

    featureFlagsApi = {
      isUkLicenseFlag$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        AssembliesContentProviderFactory,
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: DiscoveryNAContentProvider, useValue: discoveryNAContentProviderStub },
        { provide: DiscoveryUKContentProvider, useValue: discoveryUKContentProviderStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the UK Discovery provider when UK license is used', (done) => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryUKContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazUK;

    featureFlagsApi.isUkLicenseFlag$ = of(true);

    const subject = TestBed.inject(AssembliesContentProviderFactory);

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

    featureFlagsApi.isUkLicenseFlag$ = of(false);

    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });
});
