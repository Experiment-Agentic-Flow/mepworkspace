import { TestBed } from '@angular/core/testing';
import { MockContentProviderConfig } from './mock-content-provider.config';
import { MockContentSearchAdapter } from '../adapters/mock-content-search.adapter';

describe('MockContentProviderConfig', () => {

  beforeEach(() => {
    const mockContentSearchAdapter = {};
    TestBed.configureTestingModule({
      imports: [
      ],
      providers: [
        MockContentProviderConfig,
        { provide: MockContentSearchAdapter, useFactory: () => mockContentSearchAdapter }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.get(MockContentProviderConfig);
   
    expect(subject).toBeDefined();
  });

  it('should configure the content name', () => {
    const subject = TestBed.get(MockContentProviderConfig) as MockContentProviderConfig;
    
    expect(subject.providerName).toBeDefined();
  });

  it('should configure the content search provider', () => {
    const mockAdapter = TestBed.get(MockContentSearchAdapter);
    const subject = TestBed.get(MockContentProviderConfig) as MockContentProviderConfig;
    
    expect(subject.searchProvider).toBe(mockAdapter);
  });

  it('should configure the search results component with the columns that are to be displayed', () => {
    const subject = TestBed.get(MockContentProviderConfig) as MockContentProviderConfig;
    
    expect(subject.components.resultsComponent.componentConfig.columnDefinitions.length).toBeGreaterThan(1);
  });
});
