import { TestBed } from '@angular/core/testing';
import { MockProviderConfig } from './mock-provider.config';
import { MockProviderAdapter } from '../adapters/mock-provider.adapter';

describe('MockProviderConfig', () => {

  beforeEach(() => {
    const mockProviderAdapter = {};
    TestBed.configureTestingModule({
      imports: [
      ],
      providers: [
        MockProviderConfig,
        { provide: MockProviderAdapter, useFactory: () => mockProviderAdapter }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.get(MockProviderConfig);
    expect(subject).toBeDefined();
  });

  it('should confiure the content name', () => {
    const subject = TestBed.get(MockProviderConfig) as MockProviderConfig;
    expect(subject.providerName).toBeDefined();
  });

  it('should configure the content search provider', () => {
    const mockAdapter = TestBed.get(MockProviderAdapter);
    const subject = TestBed.get(MockProviderConfig) as MockProviderConfig;
    expect(subject.searchProvider).toBe(mockAdapter);
  });
});
