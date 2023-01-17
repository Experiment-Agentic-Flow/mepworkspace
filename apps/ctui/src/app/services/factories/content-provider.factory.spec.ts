import { TestBed } from '@angular/core/testing';
import {
  DiscoveryNAElectricalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
} from '@hcworkspace/ctui/content-providers/feature';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { ContentProviderFactory } from './content-provider.factory';

describe('ContentProviderFactory', () => {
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
    //MockService(LicenseFacade);
    //spyOnAllFunctions(licenseFacade);

    applicationSettingsFacade = {
      industry$: of({}),
    } as ApplicationSettingsFacade;

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: DiscoveryNAElectricalContentProvider, useValue: discoveryNAElectricalContentProviderStub },
        { provide: DiscoveryUKElectricalContentProvider, useValue: discoveryUKElectricalContentProviderStub },
        { provide: DiscoveryUKMechanicalContentProvider, useValue: discoveryUKMechanicalContentProviderStub },
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the UK Discovery Electrical provider for UK license and Electrical industry', () => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazUK;

    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.featureTopazDiscoveryUK$ = of(true);
    applicationSettingsFacade.industry$ = of(DiscriminatorIndustry.Electrical);

    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => (provider = p));

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should return the UK Discovery Mechanical provider for UK license and Mechanical industry', () => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryUKMechanicalContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazUK;

    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.featureTopazDiscoveryUK$ = of(true);
    applicationSettingsFacade.industry$ = of(DiscriminatorIndustry.Mechanical);

    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => (provider = p));

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should return the NA Discovery Electrical provider when license is not UK and featureTopazDiscovery=true ', () => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazNaElectrical;

    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.featureTopazDiscovery$ = of(true);

    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => (provider = p));

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should unsubscribe', () => {
    const subject = TestBed.inject(ContentProviderFactory);
    const unsubscribeSpy = spyOn(subject.unsubscribe$, 'next');

    subject.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
