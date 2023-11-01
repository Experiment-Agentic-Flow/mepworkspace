import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { of } from 'rxjs';
import { TopazDataAccessConfig } from '../config/topaz-data-access.config';
import { TopazSearchService } from '../services/topaz-search.service';
import { TopazDataFilter } from '../models/topaz-data-filter.model';
import { TopazSearchAdapter } from './topaz-search.adapter';
import { SearchParams } from '@hcworkspace/shared/content/unified-search/data-access';

describe('TopazSearchAdapter', () => {
  const config: TopazDataAccessConfig = <any>{ topazURI: 'testTopaz' };
  const topazSearchServiceStub = <TopazSearchService>{
    search(searchTerm: TopazDataFilter) {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TopazSearchAdapter,
        { provide: TopazDataAccessConfig, useFactory: () => config },
        { provide: TopazSearchService, useFactory: () => topazSearchServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(TopazSearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured to not support category search', () => {
    const subject = TestBed.inject(TopazSearchAdapter) as TopazSearchAdapter;
    expect(subject.filterCategoriesSupported).toBeFalsy();
  });

  it('should be configured to return perform client side paging', () => {
    const subject = TestBed.inject(TopazSearchAdapter) as TopazSearchAdapter;
    expect(subject.paginationMode).toEqual('client');
  });

  describe('Keyword Search', () => {
    it('should be configured to support keyword search', () => {
      const subject = TestBed.inject(TopazSearchAdapter);
      expect(subject.keywordSearchSupported).toEqual(true);
    });
  });

  describe('runSearchQuery()', () => {
    it('should perform a keyword search', () => {
      const mockTopazSearchService = TestBed.inject(TopazSearchService);
      const subject = TestBed.inject(TopazSearchAdapter);
      const searchParams: SearchParams = { searchTerm: 'search-term' };
      const mappedResults = <any>[{ id: 'foo1' }, { id: 'foo2' }];
      const searchSpy = spyOn(mockTopazSearchService, 'search').and.returnValue(of(mappedResults));

      subject.runSearchQuery(searchParams).subscribe((searchResults) => {
        expect(searchSpy).toHaveBeenCalledWith({ searchWords: searchParams.searchTerm, pageSize: 1000, pageNumber: 1 });
        expect(searchResults).toEqual({ data: mappedResults });
      });
    });
  });

  describe('Results Filtering', () => {
    it('should be configured to not support results filtering', () => {
      const subject = TestBed.inject(TopazSearchAdapter);
      expect(subject.resultsFilteringSupported).toEqual(false);
    });
  });
});
