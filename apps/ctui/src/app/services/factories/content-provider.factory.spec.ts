import { TestBed } from '@angular/core/testing';
import {
  DiscoveryNAElectricalContentProvider,
  DiscoveryNAMechanicalContentProvider,
  DiscoveryUKElectricalContentProvider,
  DiscoveryUKMechanicalContentProvider,
} from '@hcworkspace/ctui/content-providers/feature';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EMPTY, of } from 'rxjs';
import { ContentProviderFactory } from './content-provider.factory';
import { ListCategories } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

describe('ContentProviderFactory', () => {
  let licenseFacade;
  let applicationSettingsFacade: ApplicationSettingsFacade;
  let assembliesFacade: AssembliesFacade;

  beforeEach(() => {
    const discoveryNAElectricalContentProviderStub = {};
    const discoveryNAMechanicalContentProviderStub = {};
    const discoveryUKElectricalContentProviderStub = {};
    const discoveryUKMechanicalContentProviderStub = {};

    licenseFacade = {
      isUkLicenseFlag$: EMPTY,
    };

    applicationSettingsFacade = {
      selectedIndustries$: of({}),
    } as ApplicationSettingsFacade;

    assembliesFacade = {
      selectedCategories$: of({}),
    } as AssembliesFacade;

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
        { provide: DiscoveryNAElectricalContentProvider, useValue: discoveryNAElectricalContentProviderStub },
        { provide: DiscoveryNAMechanicalContentProvider, useValue: discoveryNAMechanicalContentProviderStub },
        { provide: DiscoveryUKElectricalContentProvider, useValue: discoveryUKElectricalContentProviderStub },
        { provide: DiscoveryUKMechanicalContentProvider, useValue: discoveryUKMechanicalContentProviderStub },
        { provide: AssembliesFacade, useFactory: () => assembliesFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the UK Discovery Electrical provider when UK license, selected industries contains Electrical and selected root folder name is Electrical', (done) => {
    const expectedDiscoveryContentProvider = TestBed.inject(DiscoveryUKElectricalContentProvider);
    expectedDiscoveryContentProvider.providerKey = Catalog.TopazUK;

    licenseFacade.isUkLicenseFlag$ = of(true);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);
    assembliesFacade.selectedCategories$ = of({
      industry: DiscriminatorIndustry.Electrical,
      region: 'region',
      rootIdentifier: 'rootIdentifier',
    } as ListCategories);

    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should not return the UK Discovery Electrical provider when UK license, selected industries contains Electrical and selected root folder name is not Electrical', (done) => {
    licenseFacade.isUkLicenseFlag$ = of(true);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);
    assembliesFacade.selectedCategories$ = of({
      industry: DiscriminatorIndustry.Mechanical,
      region: 'region',
      rootIdentifier: 'rootIdentifier',
    } as ListCategories);

    const subject = TestBed.inject(ContentProviderFactory);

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

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Mechanical]);
    assembliesFacade.selectedCategories$ = of({
      industry: DiscriminatorIndustry.Mechanical,
      region: 'region',
      rootIdentifier: 'rootIdentifier',
    } as ListCategories);

    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should not return the UK Discovery Mechanical provider when UK license, selected industries contains Mechanical and selected root folder name is not Mechanical', (done) => {
    licenseFacade.isUkLicenseFlag$ = of(true);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Mechanical]);
    assembliesFacade.selectedCategories$ = of({
      industry: DiscriminatorIndustry.Electrical,
      region: 'region',
      rootIdentifier: 'rootIdentifier',
    } as ListCategories);

    const subject = TestBed.inject(ContentProviderFactory);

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

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);
    assembliesFacade.selectedCategories$ = of({
      industry: DiscriminatorIndustry.Electrical,
      region: 'region',
      rootIdentifier: 'rootIdentifier',
    } as ListCategories);

    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should not return the NA Discovery Electrical provider when license is not UK and Electrical industry is selected and root folder industry is not Electrical', (done) => {
    licenseFacade.isUkLicenseFlag$ = of(false);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Electrical]);
    assembliesFacade.selectedCategories$ = of({
      industry: DiscriminatorIndustry.Mechanical,
      region: 'region',
      rootIdentifier: 'rootIdentifier',
    } as ListCategories);

    const subject = TestBed.inject(ContentProviderFactory);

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

    licenseFacade.isUkLicenseFlag$ = of(false);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Mechanical]);
    assembliesFacade.selectedCategories$ = of({
      industry: DiscriminatorIndustry.Mechanical,
      region: 'region',
      rootIdentifier: 'rootIdentifier',
    } as ListCategories);

    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([expectedDiscoveryContentProvider]);
  });

  it('should not return the NA Discovery Mechanical provider when license is not UK and Mechanical industry is selected and root folder industry is not Mechanical', (done) => {
    licenseFacade.isUkLicenseFlag$ = of(false);

    applicationSettingsFacade.selectedIndustries$ = of([DiscriminatorIndustry.Mechanical]);
    assembliesFacade.selectedCategories$ = of({
      industry: DiscriminatorIndustry.Electrical,
      region: 'region',
      rootIdentifier: 'rootIdentifier',
    } as ListCategories);

    const subject = TestBed.inject(ContentProviderFactory);

    let provider;
    subject.contentProviders$.subscribe((p) => {
      provider = p;
      done();
    });

    expect(provider).toEqual([]);
  });
});
