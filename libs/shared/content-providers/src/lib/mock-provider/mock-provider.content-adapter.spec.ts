import { async, TestBed } from '@angular/core/testing';
import { MockProviderContentAdapter } from './mock-provider.content-adapter';
import { MockProviderService } from './mock-provider.service';
import { of } from 'rxjs';

describe('MockProviderContentAdapter', () => {

  beforeEach(() => {
    const mockProviderService = {};
    TestBed.configureTestingModule({
      imports: [
      ],
      providers: [ 
        { provide: MockProviderService, useFactory: () => mockProviderService }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.get(MockProviderContentAdapter);
    expect(subject).toBeDefined();
  });

  it('should provide search results for the specified search term', () => {
    const providerApiService = TestBed.get(MockProviderService) as MockProviderService;
    providerApiService.searchProducts = jasmine.createSpy('searchProducts').withArgs('search-term').and.returnValue(of(<any>[{ name: 'product-1'}]));
    const subject = TestBed.get(MockProviderContentAdapter) as MockProviderContentAdapter;
    const emits = [];
    subject.runSearchQuery({ searchTerm: 'search-term'}).subscribe(results => emits.push(results));

    expect(emits[0]).toEqual([{ name: 'product-1'}]);

  });
});
