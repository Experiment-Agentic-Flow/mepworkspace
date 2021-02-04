import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { of } from "rxjs";
import { TopazDataAccessConfig } from "../config/topaz-data-access.config";
import { TopazSearchService } from "../services/topaz-search.service";
import { TopazDataFilter } from "../models/topaz-data-filter.model";
import { TopazSearchAdapter } from "./topaz-search.adapter";

describe('TopazSearchAdapter', () => {
  const config: TopazDataAccessConfig = <any>{ topazURI: "testTopaz" };
  const topazSearchServiceStub = <TopazSearchService>{
    search(searchTerm: TopazDataFilter) { }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TopazSearchAdapter,
        { provide: TopazDataAccessConfig, useFactory: () => config },
        { provide: TopazSearchService, useFactory: () => topazSearchServiceStub }]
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


  describe('Search', () => {
    it('should perform a keyword search', () => {
      const mockTopazSearchService = TestBed.inject(TopazSearchService) as TopazSearchService;
      mockTopazSearchService.search = jasmine
        .createSpy('search')
        .withArgs({ searchWords: 'search-term', recordCount: 1000, startRecordIndex: 0 })
        .and.returnValue(of([{ fittingEntryID: '1' }]));
      const subject = TestBed.inject(TopazSearchAdapter) as TopazSearchAdapter;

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
