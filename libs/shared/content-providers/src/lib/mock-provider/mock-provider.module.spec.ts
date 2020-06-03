import { async, TestBed } from '@angular/core/testing';
import { MockProviderAdapter } from './mock-provider.adapter';
import { MockProviderConfig } from './mock-provider.config';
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
