import { TestBed } from '@angular/core/testing';
import { DiscoveryElectricalContentProvider } from '@hcworkspace/ctui/content-providers/feature';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { AssembliesContentProviderFactory } from './assemblies-content-provider.factory';

describe('AssembliesContentProviderFactory', () => {
  beforeEach(() => {
    const discoveryElectricalContentProviderStub = {};

    TestBed.configureTestingModule({
      providers: [
        AssembliesContentProviderFactory,
        { provide: DiscoveryElectricalContentProvider, useFactory: () => discoveryElectricalContentProviderStub },
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the Discovery Electrical provider', () => {

    const discoveryContentProvider = TestBed.inject(DiscoveryElectricalContentProvider);
    discoveryContentProvider.providerKey = Catalog.TopazNaElectrical;

    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => (provider = p));

    expect(provider).toEqual([discoveryContentProvider]);
  });
});
