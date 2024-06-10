import { TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  DiscoveryNAContentProvider,
  DiscoveryUKContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EMPTY, of } from 'rxjs';
import { TrimbleLibraryContentProviderFactory } from './trimble-item-library-content-provider.factory';

describe('TrimbleLibraryContentProviderFactory', () => {
  let licenseFacade;

  beforeEach(() => {
    const discoveryNAContentProviderStub = {};
    const discoveryUKContentProviderStub = {};

    licenseFacade = {
      isUkLicenseFlag$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        TrimbleLibraryContentProviderFactory,
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: DiscoveryNAContentProvider, useValue: discoveryNAContentProviderStub },
        { provide: DiscoveryUKContentProvider, useValue: discoveryUKContentProviderStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TrimbleLibraryContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the UK Discovery provider when UK license is used', (done) => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryUKContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazUK;

    licenseFacade.isUkLicenseFlag$ = of(true);

    const subject = TestBed.inject(TrimbleLibraryContentProviderFactory);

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

    licenseFacade.isUkLicenseFlag$ = of(false);

    const subject = TestBed.inject(TrimbleLibraryContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });
});
