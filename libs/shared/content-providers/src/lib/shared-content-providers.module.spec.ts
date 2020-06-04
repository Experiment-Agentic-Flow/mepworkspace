import { async, TestBed } from '@angular/core/testing';
import { SharedContentProvidersModule } from './shared-content-providers.module';
import { MockProviderAdapter } from './mock-provider/adapters/mock-provider.adapter';

describe('ShareContentProvidersModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersModule],
      providers: [MockProviderAdapter]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersModule).toBeDefined();
  });
});
