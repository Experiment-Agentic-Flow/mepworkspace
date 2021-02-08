import { TestBed } from '@angular/core/testing';
import { AssembliesSearchAdapter } from './assemblies-search.adapter';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
  ItemLibraryDataAccessConfig,
  ItemLibrarySearchService,
} from '@hcworkspace/hcui/content-providers/item-library/data-access';
import { of } from 'rxjs';

describe('AssembliesSearchAdapter', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AssembliesSearchAdapter],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssembliesSearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured as NOT supporting category search', () => {
    const subject = TestBed.inject(AssembliesSearchAdapter);
    expect(subject.filterCategoriesSupported).toEqual(false);
  });

  it('should be configured to support client side paging', () => {
    const subject = TestBed.inject(AssembliesSearchAdapter);
    expect(subject.paginationMode).toEqual('client');
  });

  describe('search', () => {
    it('should return search results in the correct fromat', () => {
      const subject = TestBed.inject(AssembliesSearchAdapter);
      
      let output = [];
      subject.runSearchQuery({ searchTerm: 'kit' }).subscribe((searchResults) => (output.push(searchResults)));

      expect(output[0]).toEqual({ data: [] });
    });
  });
});
