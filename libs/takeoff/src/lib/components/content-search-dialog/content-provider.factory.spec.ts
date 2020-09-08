import { TestBed } from '@angular/core/testing';
import { ContentProviderFactory } from './content-provider.factory';
import { StateService } from '../../application-services/state.service';
import { LuckinsProviderConfig, LuckinsIghProviderConfig } from '@hcworkspace/shared/content-providers/luckins/feature';
import { MockContentProviderConfig } from '@hcworkspace/shared/content-providers/mock-content/feature';
import { of } from 'rxjs';

describe('ContentProviderFactory', () => {
  beforeEach(() => {
    const takeoffStateService = {};
    const luckinsProviderConfig = {};
    const luckinsIghProviderConfig = {};
    const mockProviderConfig = {};

    TestBed.configureTestingModule({
      providers: [
        ContentProviderFactory,
        { provide: StateService, useFactory: () => takeoffStateService },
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
    const stateService = TestBed.get(StateService) as StateService;
    stateService.isUkLicense$ = of(false);
    stateService.isCHLicense$ = of(false);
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
    const stateService = TestBed.get(StateService) as StateService;
    stateService.isUkLicense$ = of(true);
    stateService.isCHLicense$ = of(false);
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
    const stateService = TestBed.get(StateService) as StateService;
    stateService.isUkLicense$ = of(false);
    stateService.isCHLicense$ = of(true);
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
