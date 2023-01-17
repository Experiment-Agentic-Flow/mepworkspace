import { TestBed } from '@angular/core/testing';
import {
  DiscoveryNAElectricalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
} from '@hcworkspace/ctui/content-providers/feature';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { of } from 'rxjs';
import { AssembliesContentProviderFactory } from './assemblies-content-provider.factory';

describe('AssembliesContentProviderFactory', () => {
  let licenseFacade: LicenseFacade;
  let applicationSettingsFacade: ApplicationSettingsFacade;

  beforeEach(() => {
    const discoveryNAElectricalContentProviderStub = {};
    const discoveryUKElectricalContentProviderStub = {};
    const discoveryUKMechanicalContentProviderStub = {};

    licenseFacade = {
      isUkLicenseFlag$: of(true),
      featureTopazDiscoveryUK$: of(false),
      featureTopazDiscovery$: of(false),
    } as LicenseFacade;

    applicationSettingsFacade = {
      selectedIndustries$: of({}),
    } as ApplicationSettingsFacade;

    TestBed.configureTestingModule({
      providers: [
        AssembliesContentProviderFactory,
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
        { provide: DiscoveryNAElectricalContentProvider, useFactory: () => discoveryNAElectricalContentProviderStub },
        { provide: DiscoveryUKElectricalContentProvider, useValue: discoveryUKElectricalContentProviderStub },
        { provide: DiscoveryUKMechanicalContentProvider, useValue: discoveryUKMechanicalContentProviderStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the UK Discovery Electrical provider for UK license and Electrical industry when selected industries contain Electrical', () => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazUK;

    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.featureTopazDiscoveryUK$ = of(true);
    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);

    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => (provider = p));

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should return the UK Discovery Mechanical provider for UK license and Mechanical industry when selected industries contain Mechanical', () => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryUKMechanicalContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazUK;

    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.featureTopazDiscoveryUK$ = of(true);
    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Mechanical]);

    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => (provider = p));

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should return the UK Discovery Mechanical and UK Discovery Electrical provider for UK license and both Electrical and Mechanical selected industries', () => {
    const expectedDiscoveryElectricalContentProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
    expectedDiscoveryElectricalContentProvider.providerKey = Catalog.TopazUK;
    const expectedDiscoveryMechanicalContentProvider = TestBed.inject(DiscoveryUKMechanicalContentProvider);
    expectedDiscoveryMechanicalContentProvider.providerKey = Catalog.TopazUK;

    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.featureTopazDiscoveryUK$ = of(true);
    applicationSettingsFacade.selectedIndustries$ = of([
      DiscriminatorIndustry.Electrical,
      DiscriminatorIndustry.Mechanical,
    ]);

    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => (provider = p));

    expect(provider).toEqual([expectedDiscoveryElectricalContentProvider, expectedDiscoveryMechanicalContentProvider]);
  });

  it('should return the NA Discovery Electrical provider when license is not UK and featureTopazDiscovery=true ', () => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazNaElectrical;

    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.featureTopazDiscovery$ = of(true);

    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => (provider = p));

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should unsubscribe', () => {
    const subject = TestBed.inject(AssembliesContentProviderFactory);
    const unsubscribeSpy = spyOn(subject.unsubscribe$, 'next');

    subject.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
