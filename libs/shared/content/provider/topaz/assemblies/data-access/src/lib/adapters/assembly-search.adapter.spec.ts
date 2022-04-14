import { AssemblyDetail } from './../models/assembly-detail.model';
import { mockedAssemblies } from './../mockedAssemblies';
import { TestBed } from '@angular/core/testing';
import { AssemblySearchAdapter } from './assembly-search.adapter';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EMPTY, of, throwError } from 'rxjs';
import { MockService } from 'ng-mocks';
import { ToastService } from '@hcworkspace/utils-common';
import { AssemblySearchService } from '../services/assembly-search.service';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

describe('AssemblySearchAdapter', () => {
  beforeEach(() => {
    const licenseFacadeStub = {
      featureLengthCountAssemblies$: EMPTY,
    } as any;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblySearchAdapter,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: AssemblySearchService, useFactory: () => MockService(AssemblySearchService) },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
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

  describe('Keyword Search', () => {
    it('should be configured to support keyword search', () => {
      const subject = TestBed.inject(AssemblySearchAdapter);
      expect(subject.keywordSearchSupported).toEqual(true);
    });
  });

  describe('search', () => {
    it('should execute a paged search using the specified search paramaters', () => {
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      const searchTerm = 'kit';
      const pageNumber = 1;
      const pageSize = 50;

      assemblySearchService.search = jasmine.createSpy('search').and.returnValue(of({ items: [] } as any));

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, searchTerm })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(assemblySearchService.search).toHaveBeenCalledWith(undefined, pageNumber, pageSize, searchTerm);
    });

    it('should map the search results to include an id and the total count of items that were matched', () => {
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);

      const pagedSearchResponse = of({
        totalItems: 30,
        items: [
          { assemblyId: '1', assemblyName: 'assemblyName 1' },
          { assemblyId: '2', assemblyName: 'assemblyName 2' },
        ],
      } as any);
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

    it('should map the search results to include an id and the total count of items that were matched when the featureLengthCountAssemblies flag is true and the searchTerm not equals "mocked"', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureLengthCountAssemblies$ = of(true);
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);

      const pagedSearchResponse = of({
        totalItems: 30,
        items: [
          { assemblyId: '1', assemblyName: 'assemblyName 1' },
          { assemblyId: '2', assemblyName: 'assemblyName 2' },
        ],
      } as any);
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

    it('should map the search results to include an id and the total count of items that were matched when the featureLengthCountAssemblies flag is false and the searchTerm equals "mocked"', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureLengthCountAssemblies$ = of(false);
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);

      const pagedSearchResponse = of({
        totalItems: 30,
        items: [
          { assemblyId: '1', assemblyName: 'assemblyName 1' },
          { assemblyId: '2', assemblyName: 'assemblyName 2' },
        ],
      } as any);
      spyOn(assemblySearchService, 'search').and.returnValue(pagedSearchResponse);

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: 'mocked' })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(emits[0]).toEqual({
        totalCount: 30,
        data: [
          { id: '1', assemblyId: '1', assemblyName: 'assemblyName 1' },
          { id: '2', assemblyId: '2', assemblyName: 'assemblyName 2' },
        ],
      });
    });

    it('should map the mocked search results to include an id and the total count of mocked items when the featureLengthCountAssemblies flag is true and the searchTerm equals "mocked"', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureLengthCountAssemblies$ = of(true);
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);

      const assemblySearchServiceSpy = spyOn(assemblySearchService, 'search');

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: 'mocked' })
        .subscribe((searchResults) => emits.push(searchResults));

      const mockedAssembliesSerialized = JSON.stringify(mockedAssemblies);
      const mockedAssembliesDeserialized: AssemblyDetail[] = [];
      Object.assign(mockedAssembliesDeserialized, JSON.parse(mockedAssembliesSerialized));
      const mockedAssembliesMapped = mockedAssembliesDeserialized.map((assembly) => ({ ...assembly, id: assembly.assemblyId }));

      expect(emits[0]).toEqual({
        totalCount: mockedAssembliesDeserialized.length,
        data: [
          ...mockedAssembliesMapped
        ],
      });
      expect(assemblySearchServiceSpy).toHaveBeenCalledTimes(0);
    });

    it('should throw error when search text is an empty', () => {
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      const toastService = TestBed.inject(ToastService);
      const error = {
        status: 400,
        error: {
          errors: { '': ["'SearchText' should not be empty"] },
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
      expect(toastService.error).toHaveBeenCalledWith("'SearchText' should not be empty");
    });

    it('should not show the toast error message other than bad request', () => {
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);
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
