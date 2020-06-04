import { async, TestBed } from '@angular/core/testing';
import { MockProviderAdapter } from './adapters/mock-provider.adapter';
import { MockProviderConfig } from './config/mock-provider.config';
import { MockProviderModule } from './mock-provider.module';

describe('MockProvidersModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [MockProviderModule],
      providers: [MockProviderAdapter, MockProviderConfig]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(MockProviderModule).toBeDefined();
  });
});
