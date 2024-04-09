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

describe('ContentProviderFactory', () => {
  let licenseFacade;

  beforeEach(() => {
    const discoveryNAContentProviderStub = {};
    const discoveryUKContentProviderStub = {};
    
    const itemLibraryContentProviderStub = {};

    licenseFacade = {
      isUkLicenseFlag$: EMPTY,
      featureFlagData$: of({
        CT_TrimbleCreatorReplacement: false,
      })
    };

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: DiscoveryNAContentProvider, useValue: discoveryNAContentProviderStub },
        { provide: DiscoveryUKContentProvider, useValue: discoveryUKContentProviderStub },
        { provide: ItemLibraryContentProvider, useValue: itemLibraryContentProviderStub },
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

    licenseFacade.isUkLicenseFlag$ = of(true);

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

    licenseFacade.isUkLicenseFlag$ = of(false);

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

    licenseFacade.featureFlagData$ = of({
      CT_TrimbleCreatorReplacement: true,
    })
    licenseFacade.isUkLicenseFlag$ = of(false);
    const subject = TestBed.inject(ContentProviderFactory);

    let providers;
    subject.contentProviders$.subscribe((p) => {
      providers = p;
      done();
    });

    expect(providers).toEqual([expectedDiscoveryContentProvider, expectedItemLibraryContentProvider]);
  });
});
