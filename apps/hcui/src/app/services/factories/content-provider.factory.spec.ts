import { TestBed } from '@angular/core/testing';
import { ContentProviderFactory } from './content-provider.factory';
import { LuckinsProviderConfig, LuckinsIghProviderConfig } from '@hcworkspace/shared/content-providers/luckins/feature';
import { of } from 'rxjs';
import {
  TopazUsElectricalProviderConfig,
  TopazCaElectricalProviderConfig
} from '@hcworkspace/shared/content-providers/topaz/feature';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/persist';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { BuildingDataProviderConfig } from '@hcworkspace/shared/content-providers/building-data/feature';

describe('ContentProviderFactory', () => {
  beforeEach(() => {
    const licenseFacadeStub = {};
    const appSettingsFacadeStub = {
      companySettings$: of(<any>{})
    };
    const luckinsProviderConfig = {};
    const luckinsIghProviderConfig = {};
    const buildingDataProviderConfig = {};
    const topazUsEleProviderConfig = {};
    const topazCaEleProviderConfig = {};
    const estimateFacade = {
      selectedEstimates$: of(<any>{})
    };

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: EstimatesFacade, useFactory: () => estimateFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: LuckinsProviderConfig, useFactory: () => luckinsProviderConfig },
        { provide: LuckinsIghProviderConfig, useFactory: () => luckinsIghProviderConfig },
        { provide: BuildingDataProviderConfig, useFactory: () => buildingDataProviderConfig },
        { provide: TopazUsElectricalProviderConfig, useFactory: () => topazUsEleProviderConfig },
        { provide: TopazCaElectricalProviderConfig, useFactory: () => topazCaEleProviderConfig }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should ALWAYS return the Luckins provider when the license is UK', () => {
    const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.isCHLicenseFlag$ = of(false);
    const luckinsProviderConfig = TestBed.inject(LuckinsProviderConfig) as LuckinsProviderConfig;
    luckinsProviderConfig.providerName = 'Luckins';

    const estimateFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;
    estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

    const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

    // Act
    let provider;
    subject.contentProvider$.subscribe(p => (provider = p));

    // Assert
    expect(provider).toEqual(luckinsProviderConfig);
  });

  it('should ALWAYS return the Luckins IGH provider when the license is Swiss', () => {
    const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.isCHLicenseFlag$ = of(true);
    const luckinsIghProviderConfig = TestBed.inject(LuckinsIghProviderConfig) as LuckinsIghProviderConfig;
    luckinsIghProviderConfig.providerName = 'LuckinsIgh';

    const estimateFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;
    estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

    const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

    // Act
    let provider;
    subject.contentProvider$.subscribe(p => (provider = p));

    // Assert
    expect(provider).toEqual(luckinsIghProviderConfig);
  });

  it('should return the Topaz Electrical (CA) provider when the when the license is non-eu and the estimate industry is Electrical', () => {
    const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.isCHLicenseFlag$ = of(false);

    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacade.companySettings$ = of(<any>{ region: Discriminator.CA });

    const estimateFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;
    estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

    const topazElecProviderConfig = TestBed.inject(TopazCaElectricalProviderConfig) as TopazCaElectricalProviderConfig;
    topazElecProviderConfig.providerName = 'Topaz Electrical (CA)';

    const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

    // Act
    let provider;
    subject.contentProvider$.subscribe(p => (provider = p));

    // Assert
    expect(provider).toEqual(topazElecProviderConfig);
  });

  it('should return the Topaz Electrical (US) provider when the when the license is non-eu and the estimate industry is Electrical', () => {
    const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.isCHLicenseFlag$ = of(false);

    const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacade.companySettings$ = of(<any>{ region: Discriminator.US });

    const estimateFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;
    estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical });

    const topazElecProviderConfig = TestBed.inject(TopazUsElectricalProviderConfig) as TopazUsElectricalProviderConfig;
    topazElecProviderConfig.providerName = 'Topaz Electrical (US)';

    const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

    // Act
    let provider;
    subject.contentProvider$.subscribe(p => (provider = p));

    // Assert
    expect(provider).toEqual(topazElecProviderConfig);
  });

  it('should return the building data provider when the license is non-eu and the estimate industry is Mechnical', () => {
    const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.isCHLicenseFlag$ = of(false);
    const buildingDataProviderConfig = TestBed.inject(BuildingDataProviderConfig) as BuildingDataProviderConfig;
    buildingDataProviderConfig.providerName = 'Building Data';
    const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

    // Act
    let provider;
    subject.contentProvider$.subscribe(p => (provider = p));

    // Assert
    expect(provider).toEqual(buildingDataProviderConfig);
  });
});
