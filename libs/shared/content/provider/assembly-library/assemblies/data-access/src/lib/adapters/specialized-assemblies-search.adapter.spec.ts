import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { of, throwError } from 'rxjs';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { SpecializedAssembliesSearchAdapter } from './specialized-assemblies-search.adapter';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SearchFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

describe('SpecializedAssembliesSearchAdapter', () => {
  beforeEach(() => {
    const assemblyLibrarySearchServiceStub = MockService(AssemblyLibrarySearchService);
    const mepToastServiceStub = MockService(MepToastService);
    const translocoServiceStub = MockService(TranslocoService);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: SpecializedAssembliesSearchAdapter,
          useFactory: () =>
            new SpecializedAssembliesSearchAdapter(
              assemblyLibrarySearchServiceStub,
              mepToastServiceStub,
              translocoServiceStub
            ),
        },
        { provide: AssemblyLibrarySearchService, useFactory: () => assemblyLibrarySearchServiceStub },
        { provide: MepToastService, useFactory: () => mepToastServiceStub },
        {
          provide: TranslocoService,
          useFactory: () => translocoServiceStub,
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured as supporting category search', () => {
    const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
    expect(subject.filterCategoriesSupported).toEqual(true);
  });

  it('should be configured to support server side paging', () => {
    const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
    expect(subject.paginationMode).toEqual('server');
  });

  describe('Keyword Search', () => {
    it('should NOT be configured to support keyword search', () => {
      const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
      expect(subject.keywordSearchSupported).toEqual(false);
    });
  });

  describe('Results Filtering', () => {
    it('should be configured to not support results filtering', () => {
      const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
      expect(subject.resultsFilteringSupported).toEqual(false);
    });
  });

  describe('runPagedSearchQuery', () => {
    it('should execute a paged search using no filtercategories', () => {
      const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const filters = [] as SearchFilterCategory[];
      const pageNumber = 1;
      const pageSize = 50;
      jest
        .spyOn(assemblySearchService, 'getSeededAssemblies')
        .mockReturnValue(
          of({
            items: [{ assemblyId: 'test-id', name: 'test-name', assemblyCategory: AssemblyCategory.SpecializedBase }],
          } as any)
        );

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, filters, searchTerm: '' })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(assemblySearchService.getSeededAssemblies).toHaveBeenCalledWith(
        undefined,
        pageNumber,
        pageSize,
        undefined
      );
    });

    it('should execute a paged search using one filtercategory', () => {
      const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const filters = [{ filterKey: 'filter-key-1' }] as SearchFilterCategory[];
      const pageNumber = 1;
      const pageSize = 50;
      jest
        .spyOn(assemblySearchService, 'getSeededAssemblies')
        .mockReturnValue(
          of({
            items: [{ assemblyId: 'test-id', name: 'test-name', assemblyCategory: AssemblyCategory.SpecializedBase }],
          } as any)
        );

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, filters, searchTerm: '' })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(assemblySearchService.getSeededAssemblies).toHaveBeenCalledWith(
        'filter-key-1',
        pageNumber,
        pageSize,
        undefined
      );
    });

    it('should execute a paged search using last element in filtercategories', () => {
      const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const filters = [{ filterKey: 'filter-key-1' }, { filterKey: 'filter-key-2' }] as SearchFilterCategory[];
      const pageNumber = 1;
      const pageSize = 50;
      jest
        .spyOn(assemblySearchService, 'getSeededAssemblies')
        .mockReturnValue(
          of({
            items: [{ assemblyId: 'test-id', name: 'test-name', assemblyCategory: AssemblyCategory.SpecializedBase }],
          } as any)
        );

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, filters, searchTerm: '' })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(assemblySearchService.getSeededAssemblies).toHaveBeenCalledWith(
        'filter-key-2',
        pageNumber,
        pageSize,
        undefined
      );
    });

    it('should map the search results to include an id and the total count of items that were matched', () => {
      const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const filters = [] as SearchFilterCategory[];
      const pageNumber = 1;
      const pageSize = 50;
      jest.spyOn(assemblySearchService, 'getSeededAssemblies').mockReturnValue(
        of({
          totalItems: 30,
          items: [
            { assemblyId: 'test-id', name: 'test-name', assemblyCategory: AssemblyCategory.SpecializedBase },
            { assemblyId: 'non-specialized-id', name: 'filtered-out', assemblyCategory: AssemblyCategory.Assembly },
          ],
        } as any)
      );

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, filters, searchTerm: '' })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(emits[0]).toEqual({
        totalCount: 1,
        data: [
          {
            id: 'test-id',
            assemblyId: 'test-id',
            name: 'test-name',
            assemblyCategory: AssemblyCategory.SpecializedBase,
            hasDetails: true,
          },
        ],
      });

      expect(subject.cachedLengthCountSearchResults).toEqual([
        {
          assemblyId: 'test-id',
          name: 'test-name',
          assemblyCategory: AssemblyCategory.SpecializedBase,
        },
      ]);
    });

    it('should throw error and show the toast error message when an error occurs', () => {
      const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const filters = [{ filterKey: 'filter-key-1' }, { filterKey: 'filter-key-2' }] as SearchFilterCategory[];
      const toastService = TestBed.inject(MepToastService);
      const error = {
        status: 0,
        message: 'There is a network issue',
      };

      jest.spyOn(assemblySearchService, 'getSeededAssemblies').mockReturnValue(throwError(error));
      jest.spyOn(toastService, 'error');
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translateService, 'translate');

      const emits = [];
      subject.runPagedSearchQuery({ pageNumber: 1, pageSize: 1, filters, searchTerm: '' }).subscribe(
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
      jest
        .spyOn(assemblyLibrarySearchService, 'getRootFolders')
        .mockReturnValue(
          of([{ id: 'id', description: 'description', isSeeded: true, parentId: 'parentId', hasChildren: true }])
        );

      const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
      const emits = [];
      subject.loadFilterCategories().subscribe((filterCategories) => emits.push(filterCategories));

      expect(emits[0][0]).toEqual(
        expect.objectContaining({
          filterHeading: 'description',
          filterKey: 'id',
          hasChildren: true,
        })
      );

      expect(assemblyLibrarySearchService.getRootFolders).toHaveBeenCalledWith(
        ['Estimating:SpecializedAssemblies'],
        undefined
      );
    });
  });

  describe('loadFilterSubCategories', () => {
    it('should load sub filter categories', () => {
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      jest.spyOn(assemblyLibrarySearchService, 'getFoldersByParentId').mockImplementation((arg) => {
        if (arg === 'parentId')
          return of([
            { id: 'id-2', description: 'description-2', isSeeded: true, parentId: 'parentId', hasChildren: false },
          ]);
      });

      const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
      const emits = [];
      subject.loadFilterSubCategories('parentId').subscribe((filterCategories) => emits.push(filterCategories));

      expect(emits[0][0]).toEqual(
        expect.objectContaining({
          filterHeading: 'description-2',
          filterKey: 'id-2',
          hasChildren: false,
        })
      );

      expect(assemblyLibrarySearchService.getFoldersByParentId).toHaveBeenCalledWith(
        'parentId',
        ['Estimating:SpecializedAssemblies'],
        undefined
      );
    });
  });

  describe('loadResultDetails', () => {
    it('should load result details for a given specialized assembly ID, all components having an unique identifier stored in the id field', () => {
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      jest
        .spyOn(assemblyLibrarySearchService, 'getAssemblySeededDetails')
        .mockReturnValue(of({ assemblyId: 'id', items: [{ componentId: 'id1' }] }));

      const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
      const emits: any[] = [];
      subject.loadResultDetails('id').subscribe((details) => emits.push(details));

      var items = emits[0];
      expect(items[0].id).toBeDefined();
    });
  });
});

describe('SpecializedAssembliesSearchAdapter with OrderBy', () => {
  let orderBy: string;
  beforeEach(() => {
    const assemblyLibrarySearchServiceStub = MockService(AssemblyLibrarySearchService);
    const mepToastServiceStub = MockService(MepToastService);
    const translocoServiceStub = MockService(TranslocoService);

    orderBy = 'orderKey';
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: SpecializedAssembliesSearchAdapter,
          useFactory: () =>
            new SpecializedAssembliesSearchAdapter(
              assemblyLibrarySearchServiceStub,
              mepToastServiceStub,
              translocoServiceStub,
              orderBy
            ),
        },
        { provide: AssemblyLibrarySearchService, useFactory: () => assemblyLibrarySearchServiceStub },
        { provide: MepToastService, useFactory: () => mepToastServiceStub },
        {
          provide: TranslocoService,
          useFactory: () => translocoServiceStub,
        },
      ],
    });
  });

  describe('runPagedSearchQuery', () => {
    it('should pass orderBy parameter when getting specialized assemblies', () => {
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      jest
        .spyOn(assemblyLibrarySearchService, 'getSeededAssemblies')
        .mockReturnValue(
          of({
            items: [{ assemblyId: 'test-id', name: 'test-name', assemblyCategory: AssemblyCategory.SpecializedBase }],
          } as any)
        );

      const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
      const filters = [] as SearchFilterCategory[];
      const pageNumber = 1;
      const pageSize = 50;

      subject.runPagedSearchQuery({ pageNumber, pageSize, filters, searchTerm: '' }).subscribe(() => {});

      expect(assemblyLibrarySearchService.getSeededAssemblies).toHaveBeenCalledWith(
        undefined,
        pageNumber,
        pageSize,
        orderBy
      );
    });
  });

  describe('loadFilterCategories', () => {
    it('should load filter categories with orderBy', () => {
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      jest
        .spyOn(assemblyLibrarySearchService, 'getRootFolders')
        .mockReturnValue(
          of([{ id: 'id', description: 'description', isSeeded: true, parentId: 'parentId', hasChildren: true }])
        );

      const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
      subject.loadFilterCategories().subscribe(() => {});

      expect(assemblyLibrarySearchService.getRootFolders).toHaveBeenCalledWith(
        ['Estimating:SpecializedAssemblies'],
        orderBy
      );
    });
  });

  describe('loadFilterSubCategories', () => {
    it('should load sub filter categories with orderBy', () => {
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      jest
        .spyOn(assemblyLibrarySearchService, 'getFoldersByParentId')
        .mockReturnValue(
          of([{ id: 'id-2', description: 'description-2', isSeeded: true, parentId: 'parentId', hasChildren: false }])
        );

      const subject = TestBed.inject(SpecializedAssembliesSearchAdapter);
      subject.loadFilterSubCategories('parentId').subscribe(() => {});

      expect(assemblyLibrarySearchService.getFoldersByParentId).toHaveBeenCalledWith(
        'parentId',
        ['Estimating:SpecializedAssemblies'],
        orderBy
      );
    });
  });
});
