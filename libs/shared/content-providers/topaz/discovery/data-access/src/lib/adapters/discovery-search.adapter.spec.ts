import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { of } from "rxjs";
import { DiscoveryDataAccessConfig } from "../config/discovery-data-access.config";
import { DiscoverySearchService } from "../services/discovery-search.service";
import { DiscoveryDataFilter } from "../models/discovery-data-filter.model";
import { DiscoverySearchAdapter } from "./discovery-search.adapter";
import { SearchParams } from "@hcworkspace/shared/content-search/data-access";

describe('DiscoverySearchAdapter', () => {
  const config: DiscoveryDataAccessConfig = <any>{ topazURI: "testTopaz" };
  const topazSearchServiceStub = <DiscoverySearchService>{
    search(searchTerm: DiscoveryDataFilter) { }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DiscoverySearchAdapter,
        { provide: DiscoveryDataAccessConfig, useFactory: () => config },
        { provide: DiscoverySearchService, useFactory: () => topazSearchServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DiscoverySearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured to not support category search', () => {
    const subject = TestBed.inject(DiscoverySearchAdapter) as DiscoverySearchAdapter;
    expect(subject.filterCategoriesSupported).toBeFalsy();
  });

  it('should be configured to return perform client side paging', () => {
    const subject = TestBed.inject(DiscoverySearchAdapter) as DiscoverySearchAdapter;
    expect(subject.paginationMode).toEqual('client');
  });

  describe('Keyword Search', () => {
    it('should be configured to support keyword search', () => {
      const subject = TestBed.inject(DiscoverySearchAdapter);
      expect(subject.keywordSearchSupported).toEqual(true);
    });
  });

  describe('runSearchQuery()', () => {
    it('should perform a keyword search', () => {
      const mockDiscoverySearchService = TestBed.inject(DiscoverySearchService);
      const subject = TestBed.inject(DiscoverySearchAdapter);
      const searchParams: SearchParams = { searchTerm: 'search-term' };
      const mappedResults = <any>[{ id: "foo1" }, { id: "foo2" }];
      const searchSpy = spyOn(mockDiscoverySearchService, 'search').and.returnValue(of(mappedResults));

      subject.runSearchQuery(searchParams).subscribe(searchResults => {
        expect(searchSpy).toHaveBeenCalledWith({ searchWords: searchParams.searchTerm, pageSize: 100, pageNumber: 1, continent: 'NA', sort: [{ property: 'name', direction: 0 }] });
        expect(searchResults).toEqual({ data: mappedResults });
      });
    });
  });
});
