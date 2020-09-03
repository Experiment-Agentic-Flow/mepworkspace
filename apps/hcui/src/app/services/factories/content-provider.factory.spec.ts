import { TestBed } from '@angular/core/testing';
import { ContentProviderFactory } from './content-provider.factory';
import { LuckinsProviderConfig, LuckinsIghProviderConfig } from '@hcworkspace/shared/content-providers/luckins/feature';
import { MockContentProviderConfig } from '@hcworkspace/shared/content-providers/mock-content/feature';
import { of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/persist';

describe('ContentProviderFactory', () => {
  beforeEach(() => {
    const licenseFacadeStub = {};
    const luckinsProviderConfig = {};
    const luckinsIghProviderConfig = {};
    const mockProviderConfig = {};

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: LuckinsProviderConfig, useFactory: () => luckinsProviderConfig },
        { provide: LuckinsIghProviderConfig, useFactory: () => luckinsIghProviderConfig },
        { provide: MockContentProviderConfig, useFactory: () => mockProviderConfig }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(ContentProviderFactory);
    expect(subject).toBeTruthy();
  });

  it('should return the Mock provider by default', () => {
    const licenseFacade = TestBed.get(LicenseFacade) as LicenseFacade;
    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.isCHLicenseFlag$ = of(false);
    const mockProviderConfig = TestBed.get(MockContentProviderConfig) as MockContentProviderConfig;
    mockProviderConfig.providerName = 'Mock';
    const subject = TestBed.get(ContentProviderFactory) as ContentProviderFactory;

    // Act
    let provider;
    subject.getContentProvider().subscribe(p => (provider = p));

    // Assert
    expect(provider).toEqual(mockProviderConfig);
  });

  it('should return the Luckins provider when the license is UK', () => {
    const licenseFacade = TestBed.get(LicenseFacade) as LicenseFacade;
    licenseFacade.isUkLicenseFlag$ = of(true);
    licenseFacade.isCHLicenseFlag$ = of(false);
    const luckinsProviderConfig = TestBed.get(LuckinsProviderConfig) as LuckinsProviderConfig;
    luckinsProviderConfig.providerName = 'Luckins';

    const subject = TestBed.get(ContentProviderFactory) as ContentProviderFactory;

    // Act
    let provider;
    subject.getContentProvider().subscribe(p => (provider = p));

    // Assert
    expect(provider).toEqual(luckinsProviderConfig);
  });

  it('should return the Luckins Igh provider when the license is Swiss', () => {
    const licenseFacade = TestBed.get(LicenseFacade) as LicenseFacade;
    licenseFacade.isUkLicenseFlag$ = of(false);
    licenseFacade.isCHLicenseFlag$ = of(true);
    const luckinsIghProviderConfig = TestBed.get(LuckinsIghProviderConfig) as LuckinsIghProviderConfig;
    luckinsIghProviderConfig.providerName = 'LuckinsIgh';

    const subject = TestBed.get(ContentProviderFactory) as ContentProviderFactory;

    // Act
    let provider;
    subject.getContentProvider().subscribe(p => (provider = p));

    // Assert
    expect(provider).toEqual(luckinsIghProviderConfig);
  });
});
