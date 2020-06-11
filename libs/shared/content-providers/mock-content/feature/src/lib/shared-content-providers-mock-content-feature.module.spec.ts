import { async, TestBed } from '@angular/core/testing';
import { SharedContentProvidersMockContentFeatureModule } from './shared-content-providers-mock-content-feature.module';
import { MockContentProviderConfig } from './config/mock-content-provider.config';
import { MockContentSearchAdapter } from './adapters/mock-content-search.adapter';

describe('SharedContentProvidersXMockContentFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersMockContentFeatureModule],
      providers: [MockContentProviderConfig, MockContentSearchAdapter]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersMockContentFeatureModule).toBeDefined();
  });
});
