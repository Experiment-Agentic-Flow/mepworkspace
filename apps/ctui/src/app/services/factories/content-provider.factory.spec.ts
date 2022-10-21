import { TestBed } from '@angular/core/testing';
import { DiscoveryElectricalContentProvider } from '@hcworkspace/ctui/content-providers/feature';
import { ContentProviderFactory } from './content-provider.factory';

describe('ContentProviderFactory', () => {
  beforeEach(() => {
    const discoveryElectricalContentProviderStub = {};

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: DiscoveryElectricalContentProvider, useFactory: () => discoveryElectricalContentProviderStub },
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the Discovery Electrical provider', () => {

    const discoveryContentProvider = TestBed.inject(DiscoveryElectricalContentProvider);
    discoveryContentProvider.providerKey = 'discovery-electrical';

    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => (provider = p));

    expect(provider).toEqual([discoveryContentProvider]);
  });
});
