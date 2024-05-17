import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { AssemblyLibrarySearchServiceNew } from '../services/assembly-library-search-new.service';
import { AssemblyLibrarySearchAdapter } from './assembly-library-search.adapter';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SearchFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { AssembliesApi } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/api';

describe('AssemblyLibrarySearchAdapter', () => {
  let licenseFacade: LicenseFacade;
  let featureFlags = { CT_TrimbleCreatorReplacement: false } as FeatureToggleData;
  let rootFolderPath;
  beforeEach(() => {
    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: of(featureFlags),
    });

    rootFolderPath = 'Electrical';
    const assemblyLibrarySearchServiceStub = MockService(AssemblyLibrarySearchService);
    const assemblyLibrarySearchServiceNewStub = MockService(AssemblyLibrarySearchServiceNew);
    const mepToastServiceStub = MockService(MepToastService);
    const translocoServiceStub = MockService(TranslocoService);
    const assembliesApi = MockService(LicenseFacade, {
      featureDevTrimbleCreatorReplacement$: of(false),
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: AssemblyLibrarySearchAdapter,
          useFactory: () =>
            new AssemblyLibrarySearchAdapter(
              assemblyLibrarySearchServiceStub,
              assemblyLibrarySearchServiceNewStub,
              mepToastServiceStub,
              translocoServiceStub,
              rootFolderPath,
              assembliesApi
            ),
        },
        { provide: AssemblyLibrarySearchService, useFactory: () => assemblyLibrarySearchServiceStub },
        { provide: AssemblyLibrarySearchServiceNew, useFactory: () => assemblyLibrarySearchServiceNewStub },
        { provide: MepToastService, useFactory: () => mepToastServiceStub },
        {
          provide: TranslocoService,
          useFactory: () => translocoServiceStub,
        },
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: AssembliesApi, useValue: assembliesApi },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured as supporting category search', () => {
    const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
    expect(subject.filterCategoriesSupported).toEqual(true);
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

  describe('Results Filtering', () => {
    it('should be configured to not support results filtering', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      expect(subject.resultsFilteringSupported).toEqual(false);
    });
  });

  describe('runPagedSearchQuery', () => {
    it('should execute a paged search using no filtercategories', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const filters = [] as SearchFilterCategory[];
      const pageNumber = 1;
      const pageSize = 50;
      spyOn(assemblySearchService, 'getAssemblies').and.returnValue(of({ items: [] } as any));

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, filters, searchTerm: '' })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(assemblySearchService.getAssemblies).toHaveBeenCalledWith(undefined, pageNumber, pageSize);
    });

    it('should execute a paged search using one filtercategory', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const filters = [{ filterKey: 'filter-key-1' }] as SearchFilterCategory[];
      const pageNumber = 1;
      const pageSize = 50;
      spyOn(assemblySearchService, 'getAssemblies').and.returnValue(of({ items: [] } as any));

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, filters, searchTerm: '' })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(assemblySearchService.getAssemblies).toHaveBeenCalledWith('filter-key-1', pageNumber, pageSize);
    });

    it('should execute a paged search using last element in filtercategories', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const filters = [{ filterKey: 'filter-key-1' }, { filterKey: 'filter-key-2' }] as SearchFilterCategory[];
      const pageNumber = 1;
      const pageSize = 50;
      spyOn(assemblySearchService, 'getAssemblies').and.returnValue(of({ items: [] } as any));

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, filters, searchTerm: '' })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(assemblySearchService.getAssemblies).toHaveBeenCalledWith('filter-key-2', pageNumber, pageSize);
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
        .runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: 'search-term-1' })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(emits[0]).toEqual({
        totalCount: 30,
        data: [
          { id: '1', assemblyId: '1', assemblyName: 'assemblyName 1' },
          { id: '2', assemblyId: '2', assemblyName: 'assemblyName 2' },
        ],
      });
    });

    it('should throw error and show the toast error message when an error occurs', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const toastService = TestBed.inject(MepToastService);
      const error = {
        status: 0,
        message: 'There is a network issue',
      };

      spyOn(assemblySearchService, 'getAssembliesByKeywordSearch').and.returnValues(throwError(error));
      spyOn(toastService, 'error');
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      const emits = [];
      subject.runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: 'search-term' }).subscribe(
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

  describe('runPagedSearchQuery using new workbench endpoint when featureDevTrimbleCreatorReplacement is true', () => {
    it('should execute a paged search using filtercategories', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      subject.featureDevTrimbleCreatorReplacement = true;
      const assemblySearchServiceNew = TestBed.inject(AssemblyLibrarySearchServiceNew);
      const filters = [{ filterKey: 'filter-key-1' }] as SearchFilterCategory[];
      const pageNumber = 1;
      const pageSize = 50;
      spyOn(assemblySearchServiceNew, 'getAssemblies').and.returnValue(of({ items: [] } as any));

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, filters, searchTerm: '' })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(assemblySearchServiceNew.getAssemblies).toHaveBeenCalledWith('filter-key-1', pageNumber, pageSize);
    });

    it('should execute a paged search using filtercategories and pop last filterKey', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      subject.featureDevTrimbleCreatorReplacement = true;
      const assemblySearchServiceNew = TestBed.inject(AssemblyLibrarySearchServiceNew);
      const filters = [{ filterKey: 'filter-key-1' }, { filterKey: 'filter-key-2' }] as SearchFilterCategory[];
      const pageNumber = 1;
      const pageSize = 50;
      spyOn(assemblySearchServiceNew, 'getAssemblies').and.returnValue(of({ items: [] } as any));

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, filters, searchTerm: '' })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(assemblySearchServiceNew.getAssemblies).toHaveBeenCalledWith('filter-key-2', pageNumber, pageSize);
    });

    it('should map the search results to include an id and the total count of items that were matched', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      subject.featureDevTrimbleCreatorReplacement = true;
      const assemblySearchServiceNew = TestBed.inject(AssemblyLibrarySearchServiceNew);

      const pagedSearchResponse = of({
        totalItems: 30,
        items: [
          { assemblyId: '1', assemblyName: 'assemblyName 1' },
          { assemblyId: '2', assemblyName: 'assemblyName 2' },
        ],
      } as any);
      spyOn(assemblySearchServiceNew, 'getAssembliesByKeywordSearch').and.returnValue(pagedSearchResponse);

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: 'search-term-1' })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(emits[0]).toEqual({
        totalCount: 30,
        data: [
          { id: '1', assemblyId: '1', assemblyName: 'assemblyName 1' },
          { id: '2', assemblyId: '2', assemblyName: 'assemblyName 2' },
        ],
      });
    });

    it('should throw error and show the toast error message when an error occurs', () => {
      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      subject.featureDevTrimbleCreatorReplacement = true;
      const assemblySearchServiceNew = TestBed.inject(AssemblyLibrarySearchServiceNew);
      const toastService = TestBed.inject(MepToastService);
      const error = {
        status: 0,
        message: 'There is a network issue',
      };

      spyOn(assemblySearchServiceNew, 'getAssembliesByKeywordSearch').and.returnValues(throwError(error));
      spyOn(toastService, 'error');
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      const emits = [];
      subject.runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: 'search-term' }).subscribe(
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

  describe('loadFilterCategories', () => {
    it('should load filter categories', () => {
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      spyOn(assemblyLibrarySearchService, 'getRootFolders')
        .withArgs(rootFolderPath)
        .and.returnValue(of([{ id: 'id-1', name: 'Electrical', path: 'Electrical' }]));
      spyOn(assemblyLibrarySearchService, 'getFoldersByParentId')
        .withArgs('id-1')
        .and.returnValue(of([{ id: 'category-1-id', name: 'category-1-name', path: 'category-1-path' }]));

      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      const emits = [];
      subject.loadFilterCategories().subscribe((filterCategories) => emits.push(filterCategories));

      expect(emits[0][0]).toEqual(
        jasmine.objectContaining({
          filterHeading: 'category-1-name',
          filterKey: 'category-1-id',
          filterValue: 'category-1-path',
          hasChildren: true,
        })
      );
    });

    it('should load filter categories using new workbench endpoint when featureDevTrimbleCreatorReplacement is true', () => {
      const assemblyLibrarySearchServiceNew = TestBed.inject(AssemblyLibrarySearchServiceNew);
      spyOn(assemblyLibrarySearchServiceNew, 'getRootFolders')
        .and.returnValue(of([{ id: 'id', description: 'description', isSeeded: true, parentId: 'parentId', hasChildren: true }]));

      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      subject.featureDevTrimbleCreatorReplacement = true;
      const emits = [];
      subject.loadFilterCategories().subscribe((filterCategories) => emits.push(filterCategories));

      console.log(emits)

      expect(emits[0][0]).toEqual(
        jasmine.objectContaining({
          filterHeading: 'description',
          filterKey: 'id',
          hasChildren: true,
        })
      );
    });

    it('should load filter categories for multiple root folders', () => {
      rootFolderPath = ['Electrical', 'Mechanical'];
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      spyOn(assemblyLibrarySearchService, 'getRootFolders')
        .withArgs(rootFolderPath)
        .and.returnValue(
          of([
            { id: 'id-1', name: 'Electrical', path: 'Electrical' },
            { id: 'id-2', name: 'Mechanical', path: 'Mechanical' },
          ])
        );
      spyOn(assemblyLibrarySearchService, 'getFoldersByParentId')
        .withArgs('id-1')
        .and.returnValue(of([{ id: 'category-1-id', name: 'category-1-name', path: 'category-1-path' }]))
        .withArgs('id-2')
        .and.returnValue(of([{ id: 'category-2-id', name: 'category-2-name', path: 'category-2-path' }]));

      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      const emits = [];
      subject.loadFilterCategories().subscribe((filterCategories) => emits.push(filterCategories));

      expect(emits[0][0]).toEqual(
        jasmine.objectContaining({
          filterHeading: 'category-1-name',
          filterKey: 'category-1-id',
          filterValue: 'category-1-path',
          hasChildren: true,
        })
      );
      expect(emits[0][1]).toEqual(
        jasmine.objectContaining({
          filterHeading: 'category-2-name',
          filterKey: 'category-2-id',
          filterValue: 'category-2-path',
          hasChildren: true,
        })
      );
    });
  });

  describe('loadFilterSubCategories', () => {
    it('should load sub filter categories', () => {
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      spyOn(assemblyLibrarySearchService, 'getFoldersByParentId')
        .withArgs('category-1-id')
        .and.returnValue(of([{ id: 'category-2-id', name: 'category-2-name', path: 'category-2-path' }]));

      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      const emits = [];
      subject.loadFilterSubCategories('category-1-id').subscribe((filterCategories) => emits.push(filterCategories));

      expect(emits[0][0]).toEqual(
        jasmine.objectContaining({
          filterHeading: 'category-2-name',
          filterKey: 'category-2-id',
          filterValue: 'category-2-path',
          hasChildren: true,
        })
      );
    });

    it('should load sub filter categories using new workbench endpoint when featureDevTrimbleCreatorReplacement is true', () => {
      const assemblyLibrarySearchServiceNew = TestBed.inject(AssemblyLibrarySearchServiceNew);
      spyOn(assemblyLibrarySearchServiceNew, 'getFoldersByParentId')
        .withArgs('parentId')
        .and.returnValue(of([{ id: 'id-2', description: 'description-2', isSeeded: true, parentId: 'parentId', hasChildren: false }]));

      const subject = TestBed.inject(AssemblyLibrarySearchAdapter);
      subject.featureDevTrimbleCreatorReplacement = true;
      const emits = [];
      subject.loadFilterSubCategories('parentId').subscribe((filterCategories) => emits.push(filterCategories));

      expect(emits[0][0]).toEqual(
        jasmine.objectContaining({
          filterHeading: 'description-2',
          filterKey: 'id-2',
          hasChildren: false,
        })
      );
    });
  });
});
