import { TestBed } from '@angular/core/testing';
import {
  DiscoveryNAElectricalContentProvider,
  DiscoveryNAMechanicalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
} from '@hcworkspace/ctui/content-providers/feature';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { AssembliesFacade as AssembliesFacadeOld } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EMPTY, of } from 'rxjs';
import { ContentProviderFactoryOld } from './content-provider.factory';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';
import { MockService } from 'ng-mocks';

describe('ContentProviderFactoryOld', () => {
  let featureFlagsFacade: FeatureFlagsFacade;
  let applicationSettingsFacade: ApplicationSettingsFacade;
  let assembliesFacade: AssembliesFacadeOld;

  beforeEach(() => {
    const discoveryNAElectricalContentProviderStub = {};
    const discoveryNAMechanicalContentProviderStub = {};
    const discoveryUKElectricalContentProviderStub = {};
    const discoveryUKMechanicalContentProviderStub = {};

    featureFlagsFacade = MockService(FeatureFlagsFacade);
    featureFlagsFacade.isUkLicenseFlag$ = EMPTY;

    applicationSettingsFacade = {
      selectedIndustries$: of({}),
    } as ApplicationSettingsFacade;

    assembliesFacade = {
      selectedRootFolderName$: of({}),
    } as AssembliesFacadeOld;

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactoryOld,
        { provide: FeatureFlagsFacade, useValue: featureFlagsFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
        { provide: DiscoveryNAElectricalContentProvider, useValue: discoveryNAElectricalContentProviderStub },
        { provide: DiscoveryNAMechanicalContentProvider, useValue: discoveryNAMechanicalContentProviderStub },
        { provide: DiscoveryUKElectricalContentProvider, useValue: discoveryUKElectricalContentProviderStub },
        { provide: DiscoveryUKMechanicalContentProvider, useValue: discoveryUKMechanicalContentProviderStub },
        { provide: AssembliesFacadeOld, useFactory: () => assembliesFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProviderFactoryOld);
    expect(subject).toBeTruthy();
  });

  it('should return the UK Discovery Electrical provider when UK license, selected industries contains Electrical and selected root folder name is Electrical', (done) => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazUK;

    featureFlagsFacade.isUkLicenseFlag$ = of(true);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);
    assembliesFacade.selectedRootFolderName$ = of(DiscriminatorIndustry.Electrical);

    const subject = TestBed.inject(ContentProviderFactoryOld);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should not return the UK Discovery Electrical provider when UK license, selected industries contains Electrical and selected root folder name is not Electrical', (done) => {
    featureFlagsFacade.isUkLicenseFlag$ = of(true);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);
    assembliesFacade.selectedRootFolderName$ = of(DiscriminatorIndustry.Mechanical);

    const subject = TestBed.inject(ContentProviderFactoryOld);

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

    featureFlagsFacade.isUkLicenseFlag$ = of(true);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Mechanical]);
    assembliesFacade.selectedRootFolderName$ = of(DiscriminatorIndustry.Mechanical);

    const subject = TestBed.inject(ContentProviderFactoryOld);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should not return the UK Discovery Mechanical provider when UK license, selected industries contains Mechanical and selected root folder name is not Mechanical', (done) => {
    featureFlagsFacade.isUkLicenseFlag$ = of(true);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Mechanical]);
    assembliesFacade.selectedRootFolderName$ = of(DiscriminatorIndustry.Electrical);

    const subject = TestBed.inject(ContentProviderFactoryOld);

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

    featureFlagsFacade.isUkLicenseFlag$ = of(false);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);
    assembliesFacade.selectedRootFolderName$ = of(DiscriminatorIndustry.Electrical);

    const subject = TestBed.inject(ContentProviderFactoryOld);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should not return the NA Discovery Electrical provider when license is not UK and Electrical industry is selected and root folder industry is not Electrical', (done) => {
    featureFlagsFacade.isUkLicenseFlag$ = of(false);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);
    assembliesFacade.selectedRootFolderName$ = of(DiscriminatorIndustry.Mechanical);

    const subject = TestBed.inject(ContentProviderFactoryOld);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([]);
  });

  it('should return the NA Discovery Mechanical provider when license is not UK and Mechanical industry is selected and root folder industry is Mechanical', (done) => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryNAMechanicalContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazComponent;

    featureFlagsFacade.isUkLicenseFlag$ = of(false);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Mechanical]);
    assembliesFacade.selectedRootFolderName$ = of(DiscriminatorIndustry.Mechanical);

    const subject = TestBed.inject(ContentProviderFactoryOld);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should not return the NA Discovery Mechanical provider when license is not UK and Mechanical industry is selected and root folder industry is not Mechanical', (done) => {
    featureFlagsFacade.isUkLicenseFlag$ = of(false);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Mechanical]);
    assembliesFacade.selectedRootFolderName$ = of(DiscriminatorIndustry.Electrical);

    const subject = TestBed.inject(ContentProviderFactoryOld);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([]);
  });
});
