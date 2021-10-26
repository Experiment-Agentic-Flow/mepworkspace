import { TestBed } from '@angular/core/testing';
import { DiscoveryAssemblySearchAdapter } from './assembly-search.adapter';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { DiscoveryAssemblySearchService } from '../services/assembly-search.service';
import { MockService } from 'ng-mocks';
import { ToastService } from '@hcworkspace/utils-common';

describe('DiscoveryAssemblySearchAdapter', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DiscoveryAssemblySearchAdapter,
        { provide: DiscoveryAssemblySearchService, useFactory: () => MockService(DiscoveryAssemblySearchService) },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DiscoveryAssemblySearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured as NOT supporting category search', () => {
    const subject = TestBed.inject(DiscoveryAssemblySearchAdapter);
    expect(subject.filterCategoriesSupported).toEqual(false);
  });

  it('should be configured to support server side paging', () => {
    const subject = TestBed.inject(DiscoveryAssemblySearchAdapter);
    expect(subject.paginationMode).toEqual('server');
  });

  describe('Keyword Search', () => {
    it('should be configured to support keyword search', () => {
      const subject = TestBed.inject(DiscoveryAssemblySearchAdapter);
      expect(subject.keywordSearchSupported).toEqual(true);
    });
  });

  describe('search', () => {
    it('should execute a paged search using the specified search paramaters', () => {
      const subject = TestBed.inject(DiscoveryAssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(DiscoveryAssemblySearchService);
      const searchTerm = 'kit';
      const pageNumber = 1;
      const pageSize = 50;

      assemblySearchService.search = jasmine.createSpy('search').and.returnValue(of(<any>{ items: [] }));

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, searchTerm })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(assemblySearchService.search).toHaveBeenCalledWith(pageNumber, pageSize, searchTerm);
    });

    it('should map the search results to include an id and the total count of items that were matched', () => {
      const subject = TestBed.inject(DiscoveryAssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(DiscoveryAssemblySearchService);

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
        .runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: '' })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(emits[0]).toEqual({
        totalCount: 30,
        data: [
          { id: '1', assemblyId: '1', assemblyName: 'assemblyName 1' },
          { id: '2', assemblyId: '2', assemblyName: 'assemblyName 2' },
        ],
      });
    });

    it('should throw error when search text is an empty', () => {
      const subject = TestBed.inject(DiscoveryAssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(DiscoveryAssemblySearchService);
      const toastService = TestBed.inject(ToastService);
      const error = {
        status: 400,
        error: {
          errors: { '': ["'SearchText' should not empty."] },
        },
      };

      spyOn(assemblySearchService, 'search').and.returnValues(throwError(error));
      spyOn(toastService, 'error');

      const emits = [];
      subject.runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: '' }).subscribe(
        (_) => {},
        (error) => {
          emits.push(error);
        }
      );

      expect(emits[0]).toEqual(error);
      expect(toastService.error).toHaveBeenCalledWith("'SearchText' should not empty.");
    });

    it('should not show the toast error message other than bad request', () => {
      const subject = TestBed.inject(DiscoveryAssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(DiscoveryAssemblySearchService);
      const toastService = TestBed.inject(ToastService);
      const error = {
        status: 0,
        message: 'There is a network issue',
      };

      spyOn(assemblySearchService, 'search').and.returnValues(throwError(error));
      spyOn(toastService, 'error');

      const emits = [];
      subject.runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: '' }).subscribe(
        (_) => {},
        (error) => {
          emits.push(error);
        }
      );

      expect(emits[0]).toEqual(error);
      expect(toastService.error).not.toHaveBeenCalled();
    });
  });
});
