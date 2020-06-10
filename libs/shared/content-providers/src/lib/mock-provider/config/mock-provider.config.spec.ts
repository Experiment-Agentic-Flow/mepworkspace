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

  it('should configure the content name', () => {
    const subject = TestBed.get(MockProviderConfig) as MockProviderConfig;
    expect(subject.providerName).toBeDefined();
  });

  it('should configure the content search provider', () => {
    const mockAdapter = TestBed.get(MockProviderAdapter);
    const subject = TestBed.get(MockProviderConfig) as MockProviderConfig;
    expect(subject.searchProvider).toBe(mockAdapter);
  });

  it('should configure the search results component with the columns that are to be displayed', () => {
    const mockAdapter = TestBed.get(MockProviderAdapter);
    const subject = TestBed.get(MockProviderConfig) as MockProviderConfig;
    expect(subject.components.resultsComponent.componentConfig.columnDefinitions.length).toBeGreaterThan(1);
  });
});
