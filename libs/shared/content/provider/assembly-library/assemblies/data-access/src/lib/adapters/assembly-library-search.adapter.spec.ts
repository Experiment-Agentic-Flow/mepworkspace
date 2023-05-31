import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MockService } from 'ng-mocks';
import { of, throwError } from 'rxjs';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { AssemblyLibrarySearchAdapter } from './assembly-library-search.adapter';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';

describe('AssemblyLibrarySearchAdapter', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, HttpClientTestingModule],
      providers: [
        AssemblyLibrarySearchAdapter,
        { provide: AssemblyLibrarySearchService, useFactory: () => MockService(AssemblyLibrarySearchService) },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: { missingHandler: { logMissingKey: false } },
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured as NOT supporting category search', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
    expect(subject.filterCategoriesSupported).toEqual(false);
  });

  it('should be configured to support server side paging', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
    expect(subject.paginationMode).toEqual('server');
  });

  describe('Keyword Search', () => {
    it('should be configured to support keyword search', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      expect(subject.keywordSearchSupported).toEqual(true);
    });
  });

  describe('runPagedSearchQuery', () => {
    it('should execute a paged search using the specified search paramaters', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const searchTerm = 'kit';
      const pageNumber = 1;
      const pageSize = 50;

      assemblySearchService.getAssembliesByKeywordSearch = jasmine
        .createSpy('getAssembliesByKeywordSearch')
        .and.returnValue(of({ items: [] } as any));

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, searchTerm })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(assemblySearchService.getAssembliesByKeywordSearch).toHaveBeenCalledWith(pageSize, searchTerm);
    });

    it('should map the search results to include an id and the total count of items that were matched', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);

      const pagedSearchResponse = of({
        totalItems: 30,
        items: [
          { assemblyId: '1', assemblyName: 'assemblyName 1' },
          { assemblyId: '2', assemblyName: 'assemblyName 2' },
        ],
      } as any);
      spyOn(assemblySearchService, 'getAssembliesByKeywordSearch').and.returnValue(pagedSearchResponse);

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
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const toastService = TestBed.inject(ToastService);
      const error = {
        status: 400,
        error: {
          errors: { '': ["'SearchText' should not be empty"] },
        },
      };

      spyOn(assemblySearchService, 'getAssembliesByKeywordSearch').and.returnValues(throwError(error));
      spyOn(toastService, 'error');

      const emits = [];
      subject.runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: '' }).subscribe(
        (_) => {},
        (error) => {
          emits.push(error);
        }
      );

      expect(emits[0]).toEqual(error);
      expect(toastService.error).toHaveBeenCalledWith("'SearchText' should not be empty");
    });

    it('should show the toast error message when an error occurs', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const toastService = TestBed.inject(ToastService);
      const error = {
        status: 0,
        message: 'There is a network issue',
      };

      spyOn(assemblySearchService, 'getAssembliesByKeywordSearch').and.returnValues(throwError(error));
      spyOn(toastService, 'error');
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      const emits = [];
      subject.runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: '' }).subscribe(
        (_) => {},
        (error) => {
          emits.push(error);
        }
      );
      
      expect(emits[0]).toEqual(error);
      expect(toastService.error).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith('takeoff.assemblyLibraryUnavailable');
    });
  });

  describe('Results Filtering', () => {
    it('should be configured to not support results filtering', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      expect(subject.resultsFilteringSupported).toEqual(false);
    });
  });
});
