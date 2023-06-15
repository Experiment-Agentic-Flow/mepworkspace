import { TestBed } from '@angular/core/testing';
import {
  DiscoveryNAElectricalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
} from '@hcworkspace/ctui/content-providers/feature';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { EMPTY, of } from 'rxjs';
import { AssembliesContentProviderFactory } from './assemblies-content-provider.factory';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';

describe('AssembliesContentProviderFactory', () => {
  let licenseFacade;
  let applicationSettingsFacade: ApplicationSettingsFacade;
  let assembliesFacade: AssembliesFacade;

  beforeEach(() => {
    const discoveryNAElectricalContentProviderStub = {};
    const discoveryUKElectricalContentProviderStub = {};
    const discoveryUKMechanicalContentProviderStub = {};

    licenseFacade = {
      isUkLicenseFlag$: EMPTY,
      featureTopazDiscoveryUK$: EMPTY,
    };

    applicationSettingsFacade = {
      selectedIndustries$: of({}),
    } as ApplicationSettingsFacade;

    assembliesFacade = {
      selectedRootFolderName$: of(),
    } as AssembliesFacade;

    TestBed.configureTestingModule({
      providers: [
        AssembliesContentProviderFactory,
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
        { provide: DiscoveryNAElectricalContentProvider, useFactory: () => discoveryNAElectricalContentProviderStub },
        { provide: DiscoveryUKElectricalContentProvider, useValue: discoveryUKElectricalContentProviderStub },
        { provide: DiscoveryUKMechanicalContentProvider, useValue: discoveryUKMechanicalContentProviderStub },
        { provide: AssembliesFacade, useFactory: () => assembliesFacade }
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AssembliesContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the UK Discovery Electrical provider when UK license, selected industries contains Electrical and selected root folder name is Electrical', (done) => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazUK;

    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.featureTopazDiscoveryUK$ = of(true);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);
    assembliesFacade.selectedRootFolderName$ = of(DiscriminatorIndustry.Electrical);

    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should not return the UK Discovery Electrical provider when UK license, selected industries contains Electrical and selected root folder name is not Electrical', (done) => {
    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.featureTopazDiscoveryUK$ = of(true);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);
    assembliesFacade.selectedRootFolderName$ = of(DiscriminatorIndustry.Mechanical);

    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([]);
  });

  it('should return the UK Discovery Mechanical provider when UK license, selected industries contains Mechanical and selected root folder name is Mechanical', (done) => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryUKMechanicalContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazUK;

    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.featureTopazDiscoveryUK$ = of(true);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Mechanical]);
    assembliesFacade.selectedRootFolderName$ = of(DiscriminatorIndustry.Mechanical);

    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should not return the UK Discovery Mechanical provider when UK license, selected industries contains Mechanical and selected root folder name is not Mechanical', (done) => {
    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.featureTopazDiscoveryUK$ = of(true);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Mechanical]);
    assembliesFacade.selectedRootFolderName$ = of(DiscriminatorIndustry.Electrical);

    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([]);
  });

  it('should return the NA Discovery Electrical provider when license is not UK and Electrical industry is selected and root folder industry is Electrical', (done) => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryNAElectricalContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazNaElectrical;

    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.featureTopazDiscoveryUK$ = of(false);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);
    assembliesFacade.selectedRootFolderName$ = of(DiscriminatorIndustry.Electrical);

    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should not return the NA Discovery Electrical provider when license is not UK and Electrical industry is selected and root folder industry is not Electrical', (done) => {
    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.featureTopazDiscoveryUK$ = of(false);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);
    assembliesFacade.selectedRootFolderName$ = of(DiscriminatorIndustry.Mechanical);

    const subject = TestBed.inject(AssembliesContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([]);
  });
});
