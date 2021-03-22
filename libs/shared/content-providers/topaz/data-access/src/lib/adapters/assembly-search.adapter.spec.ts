import { TestBed } from '@angular/core/testing';
import { AssemblySearchAdapter } from './assembly-search.adapter';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { AssemblySearchService } from '../services/assembly-search.service';
import { MockService } from 'ng-mocks';

describe('AssemblySearchAdapter', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblySearchAdapter,
        { provide: AssemblySearchService, useFactory: () => MockService(AssemblySearchService) },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblySearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured as NOT supporting category search', () => {
    const subject = TestBed.inject(AssemblySearchAdapter);
    expect(subject.filterCategoriesSupported).toEqual(false);
  });

  it('should be configured to support server side paging', () => {
    const subject = TestBed.inject(AssemblySearchAdapter);
    expect(subject.paginationMode).toEqual('server');
  });

  describe('search', () => {
    it('should execute a paged search using the specified search paramaters', () => {
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      const searchTerm = 'kit';
      const pageNumber = 1;
      const pageSize = 50;

      assemblySearchService.search = jasmine.createSpy('search').and.returnValue( of(<any>{ items: [] }));

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber,pageSize, searchTerm }) 
        .subscribe((searchResults) => emits.push(searchResults));

        expect(assemblySearchService.search).toHaveBeenCalledWith(pageNumber, pageSize, searchTerm);
    });

    it('should map the search results to include an id and the total count of items that were matched', () => {
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);

      const pagedSearchResponse = of(<any>{
        totalItems: 30,
        items: [
          { assemblyId: '1', assemblyName: 'assemblyName 1' },
          { assemblyId: '2', assemblyName: 'assemblyName 2' },
        ],
      });
      spyOn(assemblySearchService, 'search').and.returnValue(pagedSearchResponse);

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: ''}) 
        .subscribe((searchResults) => emits.push(searchResults));

      expect(emits[0]).toEqual({
        totalCount: 30,
        data: [
          { id: '1', assemblyId: '1', assemblyName: 'assemblyName 1' },
          { id: '2', assemblyId: '2', assemblyName: 'assemblyName 2' },
        ],
      });
    });
  });
});
