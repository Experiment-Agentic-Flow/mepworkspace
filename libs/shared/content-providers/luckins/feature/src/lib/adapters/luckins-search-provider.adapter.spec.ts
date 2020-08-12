import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { LuckinsSearchProvider } from './luckins-search-provider.adapter';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { ContentSearchFacade } from '@hcworkspace/shared/content-search/data-access';

describe('LuckinsSearchProvider', () => {
  const luckinsSearchServiceStub = <any>{
    getContentData() { }
  };
  beforeEach(() => {
    const contentSearchFacadeStub = <any>{
      searchResults$: of([])
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LuckinsSearchProvider,
        { provide: LuckinsSearchService, useFactory: () => luckinsSearchServiceStub },
        { provide: ContentSearchFacade, useFactory: () => contentSearchFacadeStub }
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.get(LuckinsSearchProvider);
    expect(subject).toBeDefined();
  });

  describe('First paged search', () => {
    it('should perform a keyword search using the specified page size', () => {
      const subject = TestBed.get(LuckinsSearchProvider) as LuckinsSearchProvider;
      const mockLuckinsSearchService = TestBed.get(LuckinsSearchService) as LuckinsSearchService;
      mockLuckinsSearchService.search = jasmine
        .createSpy('search')
        .withArgs({ searchWords: 'search-term', pageSize: 1 })
        .and.returnValue(of([{ tsiItemCode: '1' }]));

      // Act
      const emits = [];
      subject.runPagedSearchQuery({ searchTerm: 'search-term', pageNumber: 1, pageSize: 1 }).subscribe(results => emits.push(results));

      // Assert
      expect(emits[0]).toEqual({ data: [{ id: '1', tsiItemCode: '1' }], totalCount: 1 });
    });

    it('should transform the keyword search results into the expected paged results format', () => {
      const subject = TestBed.get(LuckinsSearchProvider) as LuckinsSearchProvider;
      const mockLuckinsSearchService = TestBed.get(LuckinsSearchService) as LuckinsSearchService;
      mockLuckinsSearchService.search = jasmine
        .createSpy('search')
        .withArgs({ searchWords: 'search-term', pageSize: 1 })
        .and.returnValue(of([
          { tsiItemCode: '1', catalogueNumber: 'cat-1' },
          { tsiItemCode: '2' },
          { tsiItemCode: '3' }
        ]));

      // Act
      const emits = [];
      subject.runPagedSearchQuery({ searchTerm: 'search-term', pageNumber: 1, pageSize: 1 }).subscribe(results => emits.push(results));

      // Assert
      expect(emits[0]).toEqual({
        data: [{ id: '1', tsiItemCode: '1', catalogueNumber: 'cat-1' }],
        totalCount: 3
      });
    });
  });

  describe('Subsequent paged search', () => {
    it('should perform a lookup for the correct number of items based on the specified page size', () => {
      const subject = TestBed.get(LuckinsSearchProvider) as LuckinsSearchProvider;
      const mockLuckinsSearchService = TestBed.get(LuckinsSearchService) as LuckinsSearchService;
      mockLuckinsSearchService.search = () => of(<any>[
        { tsiItemCode: '1', catalogueNumber: 'cat-1' },
        { tsiItemCode: '2' },
        { tsiItemCode: '3' }
      ]);
      subject.runPagedSearchQuery({ searchTerm: 'first-page-search', pageNumber: 1, pageSize: 1 }).subscribe();
      mockLuckinsSearchService.lookupItems = jasmine.createSpy('lookupItems').and.returnValue(of());

      // Act
      subject.runPagedSearchQuery({ searchTerm: 'second-page-search', pageNumber: 2, pageSize: 1 }).subscribe();

      // Assert
      expect(mockLuckinsSearchService.lookupItems).toHaveBeenCalledWith([{ tsiItemCode: '2' }]);
    });

    it('should transform the lookup results into the expected paged results format', () => {
      const subject = TestBed.get(LuckinsSearchProvider) as LuckinsSearchProvider;
      const mockLuckinsSearchService = TestBed.get(LuckinsSearchService) as LuckinsSearchService;
      mockLuckinsSearchService.search = () => of(<any>[
        { tsiItemCode: '1', catalogueNumber: 'cat-1' },
        { tsiItemCode: '2' },
        { tsiItemCode: '3' }
      ]);
      subject.runPagedSearchQuery({ searchTerm: 'first-page-search', pageNumber: 1, pageSize: 1 }).subscribe();
      mockLuckinsSearchService.lookupItems = jasmine.createSpy('lookupItems').and.returnValue(of([
        { tsiItemCode: '2', catalogueNumber: 'cat-2' }
      ]));

      // Act
      const emits = [];
      subject.runPagedSearchQuery({ searchTerm: 'second-page-search', pageNumber: 2, pageSize: 1 }).subscribe(results => emits.push(results));

      // Assert
      expect(emits[0]).toEqual({ data: [{ id: '2', tsiItemCode: '2', catalogueNumber: 'cat-2' }], totalCount: 3 })
    });
  });

  describe('loadFilterCategories', () => {
    it('should return filter categories', () => {
      const subject = TestBed.get(LuckinsSearchProvider) as LuckinsSearchProvider;

      // Act
      const emits = [];
      subject.loadFilterCategories().subscribe(fc => emits.push(fc));

      // Assert
      const filterCats = emits[0];
      expect(filterCats[0].id).toEqual('manufacturers');
      expect(filterCats[1].id).toEqual('ranges');
      expect(filterCats[2].id).toEqual('commodities');
    });
  });
});
