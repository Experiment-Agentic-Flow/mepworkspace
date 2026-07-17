import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { of, throwError } from 'rxjs';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SearchFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { BaseAssemblySearchAdapter } from './base-assembly-search.adapter';

// Concrete test adapter that delegates to AssemblyLibrarySearchService
class TestAdapter extends BaseAssemblySearchAdapter {
  protected getCategories(): string[] {
    return ['category-1'];
  }

  // make constructor public so tests can instantiate the TestAdapter
  public constructor(
    assemblyLibrarySearchService: AssemblyLibrarySearchService,
    toastService: MepToastService,
    translocoService: TranslocoService,
    orderBy?: string
  ) {
    super(assemblyLibrarySearchService, toastService, translocoService, orderBy);
  }

  protected performKeywordSearch(pageNumber: number, pageSize: number, searchTerm: string) {
    // match actual service signature: (pageNumber, resultSetSize, searchString)
    return this.assemblyLibrarySearchService.getAssembliesByKeywordSearch(pageNumber, pageSize, searchTerm);
  }

  protected performCategorySearch(filterKey: string | undefined, pageNumber: number, pageSize: number) {
    return this.assemblyLibrarySearchService.getAssemblies(filterKey, pageNumber, pageSize, this.orderBy);
  }
}

describe('BaseAssemblySearchAdapter (TestAdapter)', () => {
  beforeEach(() => {
    const assemblyLibrarySearchServiceStub = MockService(AssemblyLibrarySearchService);
    const mepToastServiceStub = MockService(MepToastService);
    const translocoServiceStub = MockService(TranslocoService);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: BaseAssemblySearchAdapter,
          useFactory: () =>
            new TestAdapter(assemblyLibrarySearchServiceStub, mepToastServiceStub, translocoServiceStub),
        },
        { provide: AssemblyLibrarySearchService, useFactory: () => assemblyLibrarySearchServiceStub },
        { provide: MepToastService, useFactory: () => mepToastServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(BaseAssemblySearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should support filter categories and keyword search and server pagination by default', () => {
    const subject = TestBed.inject(BaseAssemblySearchAdapter);
    expect(subject.filterCategoriesSupported).toEqual(true);
    expect(subject.keywordSearchSupported).toEqual(true);
    expect(subject.paginationMode).toEqual('server');
  });

  describe('runPagedSearchQuery', () => {
    it('should execute a keyword paged search using getAssembliesByKeywordSearch', () => {
      const subject = TestBed.inject(BaseAssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const pageNumber = 1;
      const pageSize = 50;
      const pagedSearchResponse = of({ totalItems: 2, items: [{ assemblyId: '1' }, { assemblyId: '2' }] } as any);
      jest.spyOn(assemblySearchService, 'getAssembliesByKeywordSearch').mockReturnValue(pagedSearchResponse);

      const emits: any[] = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, filters: [], searchTerm: 'term' })
        .subscribe((r) => emits.push(r));

      expect(assemblySearchService.getAssembliesByKeywordSearch).toHaveBeenCalledWith(pageNumber, pageSize, 'term');
      expect(emits[0]).toEqual({
        totalCount: 2,
        data: [
          { id: '1', assemblyId: '1', hasDetails: true },
          { id: '2', assemblyId: '2', hasDetails: true },
        ],
      });
    });

    it('should execute a category paged search using getAssemblies and use last filter when provided', () => {
      const subject = TestBed.inject(BaseAssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const filters = [{ filterKey: 'a' }, { filterKey: 'b' }] as SearchFilterCategory[];
      const pageNumber = 2;
      const pageSize = 25;
      jest.spyOn(assemblySearchService, 'getAssemblies').mockReturnValue(of({ items: [] } as any));

      const emits: any[] = [];
      subject.runPagedSearchQuery({ pageNumber, pageSize, filters, searchTerm: '' }).subscribe((r) => emits.push(r));

      expect(assemblySearchService.getAssemblies).toHaveBeenCalledWith('b', pageNumber, pageSize, undefined);
    });

    it('should show toast and propagate error when search service errors', () => {
      const subject = TestBed.inject(BaseAssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblyLibrarySearchService);
      const toastService = TestBed.inject(MepToastService);
      const transloco = TestBed.inject(TranslocoService);
      const error = { status: 0, message: 'network' };

      jest.spyOn(assemblySearchService, 'getAssembliesByKeywordSearch').mockReturnValue(throwError(() => error));
      jest.spyOn(toastService, 'error');
      const translateSpy = jest.spyOn(transloco, 'translate');

      const emits: any[] = [];
      subject.runPagedSearchQuery({ pageNumber: 1, pageSize: 1, filters: [], searchTerm: 'term' }).subscribe(
        () => {},
        (err) => emits.push(err)
      );

      expect(emits[0]).toEqual(error);
      expect(toastService.error).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith('takeoff.assemblyLibraryUnavailable');
    });
  });

  describe('filter categories loading', () => {
    it('should load root filter categories mapping fields', () => {
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      jest
        .spyOn(assemblyLibrarySearchService, 'getRootFolders')
        .mockReturnValue(of([{ id: 'id', description: 'desc', isSeeded: true, parentId: 'p', hasChildren: true }]));

      const subject = TestBed.inject(BaseAssemblySearchAdapter);
      const emits: any[] = [];
      subject.loadFilterCategories().subscribe((cats) => emits.push(cats));

      expect(emits[0][0]).toEqual(
        expect.objectContaining({ filterHeading: 'desc', filterKey: 'id', hasChildren: true })
      );
    });

    it('should load subcategories mapping fields', () => {
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      jest.spyOn(assemblyLibrarySearchService, 'getFoldersByParentId').mockImplementation((arg) => {
        if (arg === 'parent')
          return of([{ id: 'id-2', description: 'desc-2', isSeeded: true, parentId: 'parent', hasChildren: false }]);
      });

      const subject = TestBed.inject(BaseAssemblySearchAdapter);
      const emits: any[] = [];
      subject.loadFilterSubCategories('parent').subscribe((cats) => emits.push(cats));

      expect(emits[0][0]).toEqual(
        expect.objectContaining({ filterHeading: 'desc-2', filterKey: 'id-2', hasChildren: false })
      );
    });
  });

  describe('loadResultDetails', () => {
    it('should load result details for a given assembly ID stored in the items field', () => {
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      jest
        .spyOn(assemblyLibrarySearchService, 'getAssemblyDetails')
        .mockReturnValue(of({ assemblyId: 'id', items: [{ componentId: 'id1' }] }));

      const subject = TestBed.inject(BaseAssemblySearchAdapter);
      const emits: any[] = [];
      subject.loadResultDetails('id').subscribe((details) => emits.push(details));

      const items = emits[0];
      expect(items.length).toEqual(1);
      expect(items[0].componentId).toEqual('id1');
    });

    it('should load result details for a given assembly ID, all components having an unique identifier stored in the id field', () => {
      const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
      jest
        .spyOn(assemblyLibrarySearchService, 'getAssemblyDetails')
        .mockReturnValue(of({ assemblyId: 'id', items: [{ componentId: 'id1' }] }));

      const subject = TestBed.inject(BaseAssemblySearchAdapter);
      const emits: any[] = [];
      subject.loadResultDetails('id').subscribe((details) => emits.push(details));

      var items = emits[0];
      expect(items[0].id).toBeDefined();
    });
  });
});

describe('BaseAssemblySearchAdapter (with orderBy)', () => {
  let orderBy: string;
  beforeEach(() => {
    const assemblyLibrarySearchServiceStub = MockService(AssemblyLibrarySearchService);
    const mepToastServiceStub = MockService(MepToastService);
    const translocoServiceStub = MockService(TranslocoService);

    orderBy = 'orderKey';
    TestBed.configureTestingModule({
      providers: [
        {
          provide: BaseAssemblySearchAdapter,
          useFactory: () =>
            new TestAdapter(assemblyLibrarySearchServiceStub, mepToastServiceStub, translocoServiceStub, orderBy),
        },
        { provide: AssemblyLibrarySearchService, useFactory: () => assemblyLibrarySearchServiceStub },
        { provide: MepToastService, useFactory: () => mepToastServiceStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    });
  });

  it('should pass orderBy into getAssemblies when performing category search', () => {
    const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
    jest.spyOn(assemblyLibrarySearchService, 'getAssemblies').mockReturnValue(of({ items: [] } as any));

    const subject = TestBed.inject(BaseAssemblySearchAdapter);
    const emits: any[] = [];
    subject
      .runPagedSearchQuery({ pageNumber: 1, pageSize: 50, filters: [], searchTerm: '' })
      .subscribe((r) => emits.push(r));

    expect(assemblyLibrarySearchService.getAssemblies).toHaveBeenCalledWith(undefined, 1, 50, orderBy);
  });

  it('should pass orderBy into getRootFolders and getFoldersByParentId when loading categories', () => {
    const assemblyLibrarySearchService = TestBed.inject(AssemblyLibrarySearchService);
    jest
      .spyOn(assemblyLibrarySearchService, 'getRootFolders')
      .mockReturnValue(of([{ id: 'id', description: 'desc', isSeeded: true, parentId: 'p', hasChildren: true }]));
    jest
      .spyOn(assemblyLibrarySearchService, 'getFoldersByParentId')
      .mockReturnValue(of([{ id: 'id-2', description: 'desc-2', isSeeded: true, parentId: 'p', hasChildren: false }]));

    const subject = TestBed.inject(BaseAssemblySearchAdapter);
    subject.loadFilterCategories().subscribe();
    subject.loadFilterSubCategories('p').subscribe();

    expect(assemblyLibrarySearchService.getRootFolders).toHaveBeenCalledWith(expect.anything(), orderBy);
    expect(assemblyLibrarySearchService.getFoldersByParentId).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      orderBy
    );
  });
});
