import { TestBed } from "@angular/core/testing";
import { TopazDataAccessConfig, TopazSearchService, TopazDataFilter } from "@hcworkspace/shared/content-providers/topaz/data-access";
import { TopazSearchProvider } from "./topaz-search-provider.adapter";
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { of } from "rxjs";

describe('TopazSearchProvider', () => {
  const config: TopazDataAccessConfig = <any>{ topazURI: "testTopaz" };
  const topazSearchServiceStub = <TopazSearchService>{
    search(searchTerm: TopazDataFilter) { }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TopazSearchProvider,
        { provide: TopazDataAccessConfig, useFactory: () => config },
        { provide: TopazSearchService, useFactory: () => topazSearchServiceStub }]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(TopazSearchProvider);
    expect(subject).toBeDefined();
  });

  it('should be configured to not support category search', () => {
    const subject = TestBed.inject(TopazSearchProvider) as TopazSearchProvider;
    expect(subject.filterCategoriesSupported).toBeFalsy();
  });

  it('should be configured with a client page size of 60 results by default', () => {
    const subject = TestBed.inject(TopazSearchProvider) as TopazSearchProvider;
    expect(subject.pageSize).toEqual(60);
  });

  it('should be configured to return perform client side paging', () => {
    const subject = TestBed.inject(TopazSearchProvider) as TopazSearchProvider;
    expect(subject.paginationMode).toEqual('client');
  });


  describe('Search', () => {
    it('should perform a keyword search', () => {
      const mockTopazSearchService = TestBed.inject(TopazSearchService) as TopazSearchService;
      mockTopazSearchService.search = jasmine
        .createSpy('search')
        .withArgs({ searchWords: 'search-term', recordCount: 1000, startRecordIndex: 0 })
        .and.returnValue(of([{ fittingEntryID: '1' }]));
      const subject = TestBed.inject(TopazSearchProvider) as TopazSearchProvider;

      // Act
      const emits = [];
      subject
        .runSearchQuery({ searchTerm: 'search-term' })
        .subscribe(results => emits.push(results));

      // Assert
      expect(emits[0]).toEqual({ data: [{ id: '1', fittingEntryID: '1' }] });

    });
  });
});
