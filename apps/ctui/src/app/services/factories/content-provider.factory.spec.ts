import { TestBed } from '@angular/core/testing';
import {
  DiscoveryNAElectricalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
  DiscoveryNAMechanicalContentProvider
} from '@hcworkspace/ctui/content-providers/feature';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EMPTY, of } from 'rxjs';
import { ContentProviderFactory } from './content-provider.factory';
import { TOPAZ_COMPONENT_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';

describe('ContentProviderFactory', () => {
  let licenseFacade;
  let applicationSettingsFacade: ApplicationSettingsFacade;

  beforeEach(() => {
    const discoveryNAElectricalContentProviderStub = {};
    const discoveryNAMechanicalContentProviderStub = {};
    const discoveryUKElectricalContentProviderStub = {};
    const discoveryUKMechanicalContentProviderStub = {};

    licenseFacade = {
      isUkLicenseFlag$: EMPTY,
      featureTopazDiscoveryUK$: EMPTY,
    };

    applicationSettingsFacade = {
      selectedIndustries$: of({}),
    } as ApplicationSettingsFacade;

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
        { provide: DiscoveryNAElectricalContentProvider, useValue: discoveryNAElectricalContentProviderStub },
        { provide: DiscoveryNAMechanicalContentProvider, useValue: discoveryNAMechanicalContentProviderStub },
        { provide: DiscoveryUKElectricalContentProvider, useValue: discoveryUKElectricalContentProviderStub },
        { provide: DiscoveryUKMechanicalContentProvider, useValue: discoveryUKMechanicalContentProviderStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the UK Discovery Electrical provider for UK license and Electrical industry when selected industries contain Electrical', () => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazUK;

    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.featureTopazDiscoveryUK$ = of(true);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);

    const subject = TestBed.inject(ContentProviderFactory);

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

    const subject = TestBed.inject(ContentProviderFactory);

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

    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => (provider = p));

    expect(provider).toEqual([expectedDiscoveryElectricalContentProvider, expectedDiscoveryMechanicalContentProvider]);
  });

  it('should return the NA Discovery Electrical provider when license is not UK and Electrical industry when selected industries contain Electrical', () => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazNaElectrical;

    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.featureTopazDiscoveryUK$ = of(false);
    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);
    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => (provider = p));

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should return the NA Discovery Mechanical provider when license is not UK and Mechanical industry when selected industries contain Mechanical', () => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryNAMechanicalContentProvider);
    expectedDiscoveryContentProvider.providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;

    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.featureTopazDiscoveryUK$ = of(false);
    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Mechanical]);
    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => (provider = p));

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should return the NA Discovery Mechanical and NA Discovery Electrical provider for not UK license and both Electrical and Mechanical selected industries', () => {
    const expectedDiscoveryElectricalContentProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
    expectedDiscoveryElectricalContentProvider.providerKey = Catalog.TopazNaElectrical;
    const expectedDiscoveryMechanicalContentProvider = TestBed.inject(DiscoveryNAMechanicalContentProvider);
    expectedDiscoveryMechanicalContentProvider.providerKey = TOPAZ_COMPONENT_PROVIDER_KEY;

    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.featureTopazDiscoveryUK$ = of(false);
    applicationSettingsFacade.selectedIndustries$ = of([
      DiscriminatorIndustry.Electrical,
      DiscriminatorIndustry.Mechanical,
    ]);

    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => (provider = p));

    expect(provider).toEqual([expectedDiscoveryElectricalContentProvider, expectedDiscoveryMechanicalContentProvider]);
  });
});
