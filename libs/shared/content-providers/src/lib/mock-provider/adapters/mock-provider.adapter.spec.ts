import { TestBed } from '@angular/core/testing';
import { MockProviderAdapter } from './mock-provider.adapter';
import { of } from 'rxjs';
import { MockProviderService } from '../services/mock-provider.service';

describe('MockProviderContentAdapter', () => {

  beforeEach(() => {
    const mockProviderService = {};
    TestBed.configureTestingModule({
      imports: [
      ],
      providers: [
        MockProviderAdapter, 
        { provide: MockProviderService, useFactory: () => mockProviderService }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.get(MockProviderAdapter);
    expect(subject).toBeDefined();
  });

  describe('Search Provider', () => {
    it('should provide search results for the specified search term', () => {
      const providerApiService = TestBed.get(MockProviderService) as MockProviderService;
      providerApiService.searchProducts = jasmine.createSpy('searchProducts').withArgs('search-term').and.returnValue(of(<any>[{ name: 'product-1'}]));
      const subject = TestBed.get(MockProviderAdapter) as MockProviderAdapter;
      const emits = [];
      subject.runSearchQuery({ searchTerm: 'search-term'}).subscribe(results => emits.push(results));
  
      expect(emits[0]).toEqual([{ name: 'product-1'}]);
  
    });
  });
  
});
