import { TestBed } from '@angular/core/testing';
import { ContentProviderFactory } from './content-provider.factory';
import { LuckinsProviderConfig, LuckinsIghProviderConfig } from '@hcworkspace/shared/content-providers/luckins/feature';
import { MockContentProviderConfig } from '@hcworkspace/shared/content-providers/mock-content/feature';
import { of } from 'rxjs';
import { TopazElectricalProviderConfig } from '@hcworkspace/shared/content-providers/topaz/feature';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/persist';

describe('ContentProviderFactory', () => {
  beforeEach(() => {
    const licenseFacadeStub = {};
    const luckinsProviderConfig = {};
    const luckinsIghProviderConfig = {};
    const mockProviderConfig = {};
    const topazProviderConfig = {};
    const estimateFacade = {
      selectedEstimates$: of(<any>{})
    }

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: EstimatesFacade, useFactory: () => estimateFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: LuckinsProviderConfig, useFactory: () => luckinsProviderConfig },
        { provide: LuckinsIghProviderConfig, useFactory: () => luckinsIghProviderConfig },
        { provide: MockContentProviderConfig, useFactory: () => mockProviderConfig },
        { provide: TopazElectricalProviderConfig, useFactory: () => topazProviderConfig }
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
    estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical});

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
    estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical});

    const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

    // Act
    let provider;
    subject.contentProvider$.subscribe(p => (provider = p));

    // Assert
    expect(provider).toEqual(luckinsIghProviderConfig);
  });

  it('should return the Topaz Electrical provider when the when the license is non-eu and the estimate industry is Electrical', () => {
    const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.isCHLicenseFlag$ = of(false);

    const estimateFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;
    estimateFacade.selectedEstimates$ = of(<any>{ industry: DiscriminatorIndustry.Electrical});

    const topazElecProviderConfig = TestBed.inject(TopazElectricalProviderConfig) as TopazElectricalProviderConfig;
    topazElecProviderConfig.providerName = 'Topaz Electrical';

    const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

    // Act
    let provider;
    subject.contentProvider$.subscribe(p => provider = p);

    // Assert
    expect(provider).toEqual(topazElecProviderConfig);
  });

  it('should return the Mock provider when the license is non-eu and the estimate industry is Mechnical', () => {
    const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.isCHLicenseFlag$ = of(false);
    const mockProviderConfig = TestBed.inject(MockContentProviderConfig) as MockContentProviderConfig;
    mockProviderConfig.providerName = 'Mock';
    const subject = TestBed.inject(ContentProviderFactory) as ContentProviderFactory;

    // Act
    let provider;
    subject.contentProvider$.subscribe(p => (provider = p));

    // Assert
    expect(provider).toEqual(mockProviderConfig);
  });

});
