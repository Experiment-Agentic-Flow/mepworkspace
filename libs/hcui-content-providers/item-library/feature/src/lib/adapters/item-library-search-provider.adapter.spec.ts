import { TestBed } from "@angular/core/testing";
import { ItemLibrarySearchProvider } from "./item-library-search-provider.adapter";
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ItemLibraryDataAccessConfig, ItemLibrarySearchService } from "@hcworkspace/shared/content-providers/item-library/data-access";
import { of } from "rxjs";

describe('ItemLibrarySearchProvider', () => {
  const config: ItemLibraryDataAccessConfig = { itemLibraryURI: "http://Test-ItemLibrary" };
  const itemLibrarySearchServiceStub = <ItemLibrarySearchService>{
    search(searchWords: string) { }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ItemLibrarySearchProvider,
        { provide: ItemLibraryDataAccessConfig, useFactory: () => config },
        { provide: ItemLibrarySearchService, useFactory: () => itemLibrarySearchServiceStub }]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ItemLibrarySearchProvider);
    expect(subject).toBeDefined();
  });

  it('should be configured to not support category search', () => {
    const subject = TestBed.inject(ItemLibrarySearchProvider) as ItemLibrarySearchProvider;
    expect(subject.filterCategoriesSupported).toBeFalsy();
  });

  it('should be configured to return perform client side paging', () => {
    const subject = TestBed.inject(ItemLibrarySearchProvider) as ItemLibrarySearchProvider;
    expect(subject.paginationMode).toEqual('client');
  });


  describe('Search', () => {
    it('should perform a keyword search', () => {
      const mockItemLibrarySearchService = TestBed.inject(ItemLibrarySearchService) as ItemLibrarySearchService;
      mockItemLibrarySearchService.search = jasmine.createSpy('search')
        .withArgs('search-term')
        .and.returnValue(of([{ description: 'Test item' }]));
        
      const subject = TestBed.inject(ItemLibrarySearchProvider) as ItemLibrarySearchProvider;

      // Act
      const emits = [];
      subject
        .runSearchQuery({ searchTerm: 'search-term' })
        .subscribe(results => emits.push(results));

      // Assert
      expect(emits[0]).toEqual({data: [{ description: 'Test item' }]});

    });
  });
});
