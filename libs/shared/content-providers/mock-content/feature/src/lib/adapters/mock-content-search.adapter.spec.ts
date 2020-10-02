import { TestBed, tick, fakeAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { MockContentService } from '@hcworkspace/shared/content-providers/mock-content/data-access';
import { MockContentSearchAdapter } from './mock-content-search.adapter';

describe('MockContentSearchAdapter', () => {

  beforeEach(() => {
    const mockContentService = {};
    TestBed.configureTestingModule({
      imports: [
      ],
      providers: [
        MockContentSearchAdapter,
        { provide: MockContentService, useFactory: () => mockContentService }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(MockContentSearchAdapter);
    expect(subject).toBeDefined();
  });

  describe('Search Provider', () => {
    it('should provide search results for the specified search term', fakeAsync(() => {
      const contentApiService = TestBed.inject(MockContentService) as MockContentService;
      contentApiService.searchProducts = jasmine.createSpy('searchProducts').withArgs('search-term').and.returnValue(of(<any>[{ id: 1, name: 'product-1' }]));
      const subject = TestBed.inject(MockContentSearchAdapter) as MockContentSearchAdapter;
      const emits = [];
      subject.runSearchQuery({ searchTerm: 'search-term' }).subscribe(results => emits.push(results));
      tick(2000);

      expect(emits[0]).toEqual({ data: [{ id: 1, name: 'product-1' }] });
    }));
  });
});
