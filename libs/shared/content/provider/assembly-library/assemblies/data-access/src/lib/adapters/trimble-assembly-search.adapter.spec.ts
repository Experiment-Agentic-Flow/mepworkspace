import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { of, throwError } from 'rxjs';
import { AssemblyLibrarySearchService } from '../services/assembly-library-search.service';
import { TrimbleAssemblySearchAdapter } from './trimble-assembly-search.adapter';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SearchFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';
import { TranslocoService } from '@jsverse/transloco';

describe('TrimbleAssemblySearchAdapter', () => {
  const region = 'EMEA';
  beforeEach(() => {
    const assemblyLibrarySearchServiceStub = MockService(AssemblyLibrarySearchService);
    const mepToastServiceStub = MockService(MepToastService);
    const translocoServiceStub = MockService(TranslocoService);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: TrimbleAssemblySearchAdapter,
          useFactory: () =>
            new TrimbleAssemblySearchAdapter(
              assemblyLibrarySearchServiceStub,
              mepToastServiceStub,
              translocoServiceStub,
              region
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
    const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured as supporting category search and server paging', () => {
    const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
    expect(subject.filterCategoriesSupported).toEqual(true);
    expect(subject.paginationMode).toEqual('server');
  });

  it('should support keyword search and not support results filtering', () => {
    const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
    expect(subject.keywordSearchSupported).toEqual(true);
    expect(subject.resultsFilteringSupported).toEqual(false);
  });

  describe('runPagedSearchQuery', () => {
    it('should call getSeededAssemblies when no filters provided', () => {
      const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
      const svc = TestBed.inject(AssemblyLibrarySearchService);
      const filters: SearchFilterCategory[] = [];
      const pageNumber = 1;
      const pageSize = 50;
      jest.spyOn(svc, 'getSeededAssemblies').mockReturnValue(of({ items: [] } as any));

      const emits: any[] = [];
      subject.runPagedSearchQuery({ pageNumber, pageSize, filters, searchTerm: '' }).subscribe((r) => emits.push(r));

      expect(svc.getSeededAssemblies).toHaveBeenCalledWith(undefined, pageNumber, pageSize, undefined);
    });

    it('should call getSeededAssemblies with last filterKey when filters provided', () => {
      const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
      const svc = TestBed.inject(AssemblyLibrarySearchService);
      const filters = [{ filterKey: 'one' }, { filterKey: 'two' }] as SearchFilterCategory[];
      const pageNumber = 2;
      const pageSize = 25;
      jest.spyOn(svc, 'getSeededAssemblies').mockReturnValue(of({ items: [] } as any));

      const emits: any[] = [];
      subject.runPagedSearchQuery({ pageNumber, pageSize, filters, searchTerm: '' }).subscribe((r) => emits.push(r));

      expect(svc.getSeededAssemblies).toHaveBeenCalledWith('two', pageNumber, pageSize, undefined);
    });

    it('should call getSeededAssembliesByKeywordSearch for keyword searches and map results', () => {
      const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
      const svc = TestBed.inject(AssemblyLibrarySearchService);

      const paged = of({
        totalItems: 3,
        items: [{ assemblyId: 'a' }, { assemblyId: 'b' }, { assemblyId: 'c' }],
      } as any);
      jest.spyOn(svc, 'getSeededAssembliesByKeywordSearch').mockReturnValue(paged);

      const emits: any[] = [];
      subject
        .runPagedSearchQuery({ pageNumber: 1, pageSize: 10, filters: [], searchTerm: 'needle' })
        .subscribe((r) => emits.push(r));

      expect(svc.getSeededAssembliesByKeywordSearch).toHaveBeenCalledWith(1, 10, 'needle');
      expect(emits[0]).toEqual({
        totalCount: 3,
        data: [
          { id: 'a', assemblyId: 'a', hasDetails: true },
          { id: 'b', assemblyId: 'b', hasDetails: true },
          { id: 'c', assemblyId: 'c', hasDetails: true },
        ],
      });
    });

    it('should show toast and translate message when keyword search errors', () => {
      const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
      const svc = TestBed.inject(AssemblyLibrarySearchService);
      const toast = TestBed.inject(MepToastService);
      const transloco = TestBed.inject(TranslocoService);
      const error = { status: 0, message: 'net' };

      jest.spyOn(svc, 'getSeededAssembliesByKeywordSearch').mockReturnValue(throwError(error));
      jest.spyOn(toast, 'error');
      const translateSpy = jest.spyOn(transloco, 'translate');

      const emits: any[] = [];
      subject.runPagedSearchQuery({ pageNumber: 1, pageSize: 1, filters: [], searchTerm: 'x' }).subscribe(
        (_) => {},
        (err) => emits.push(err)
      );

      expect(emits[0]).toEqual(error);
      expect(toast.error).toHaveBeenCalled();
      expect(translateSpy).toHaveBeenCalledWith('takeoff.assemblyLibraryUnavailable');
    });
  });

  describe('category loading', () => {
    it('should call getRootFolders with trimble category and region', () => {
      const svc = TestBed.inject(AssemblyLibrarySearchService);
      const expectedCategories = ['Estimating:TrimbleAssemblies', region];
      jest
        .spyOn(svc, 'getRootFolders')
        .mockReturnValue(of([{ id: 'id', description: 'desc', isSeeded: true, parentId: 'p', hasChildren: true }]));

      const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
      subject.loadFilterCategories().subscribe();

      expect(svc.getRootFolders).toHaveBeenCalledWith(expectedCategories, undefined);
    });

    it('should call getFoldersByParentId with categories and region when loading subcategories', () => {
      const svc = TestBed.inject(AssemblyLibrarySearchService);
      jest.spyOn(svc, 'getFoldersByParentId').mockImplementation((p) => {
        if (p === 'parent')
          return of([{ id: 'id2', description: 'desc2', isSeeded: true, parentId: 'parent', hasChildren: false }]);
      });

      const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
      subject.loadFilterSubCategories('parent').subscribe();

      expect(svc.getFoldersByParentId).toHaveBeenCalledWith('parent', expect.anything(), undefined);
    });
  });
});

describe('TrimbleAssemblySearchAdapter with OrderBy', () => {
  const region = 'APAC';
  let orderBy: string;
  beforeEach(() => {
    const assemblyLibrarySearchServiceStub = MockService(AssemblyLibrarySearchService);
    const mepToastServiceStub = MockService(MepToastService);
    const translocoServiceStub = MockService(TranslocoService);

    orderBy = 'orderKey';
    TestBed.configureTestingModule({
      providers: [
        {
          provide: TrimbleAssemblySearchAdapter,
          useFactory: () =>
            new TrimbleAssemblySearchAdapter(
              assemblyLibrarySearchServiceStub,
              mepToastServiceStub,
              translocoServiceStub,
              region,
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

  it('should pass orderBy when calling getSeededAssemblies for category search', () => {
    const svc = TestBed.inject(AssemblyLibrarySearchService);
    jest.spyOn(svc, 'getSeededAssemblies').mockReturnValue(of({ items: [] } as any));

    const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
    const emits: any[] = [];
    subject
      .runPagedSearchQuery({ pageNumber: 1, pageSize: 50, filters: [], searchTerm: '' })
      .subscribe((r) => emits.push(r));

    expect(svc.getSeededAssemblies).toHaveBeenCalledWith(undefined, 1, 50, orderBy);
  });

  it('should pass orderBy into getRootFolders and getFoldersByParentId', () => {
    const svc = TestBed.inject(AssemblyLibrarySearchService);
    jest
      .spyOn(svc, 'getRootFolders')
      .mockReturnValue(of([{ id: 'id', description: 'desc', isSeeded: true, parentId: 'p', hasChildren: true }]));
    jest
      .spyOn(svc, 'getFoldersByParentId')
      .mockReturnValue(of([{ id: 'id2', description: 'desc2', isSeeded: true, parentId: 'p', hasChildren: false }]));

    const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
    subject.loadFilterCategories().subscribe();
    subject.loadFilterSubCategories('p').subscribe();

    expect(svc.getRootFolders).toHaveBeenCalledWith(expect.anything(), orderBy);
    expect(svc.getFoldersByParentId).toHaveBeenCalledWith(expect.anything(), expect.anything(), orderBy);
  });

  describe('loadResultDetails', () => {
    it('should call getAssemblySeededDetails and map results with unique ids', () => {
      const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
      const svc = TestBed.inject(AssemblyLibrarySearchService);
      const itemId = 'test-assembly-id';
      const mockResponse = {
        items: [
          { name: 'Item 1', description: 'Description 1' },
          { name: 'Item 2', description: 'Description 2' },
          { name: 'Item 3', description: 'Description 3' },
        ],
      };

      jest.spyOn(svc, 'getAssemblySeededDetails').mockReturnValue(of(mockResponse as any));

      const emits: any[] = [];
      subject.loadResultDetails(itemId).subscribe((r) => emits.push(r));

      expect(svc.getAssemblySeededDetails).toHaveBeenCalledWith(itemId);
      expect(emits[0]).toHaveLength(3);
      expect(emits[0][0]).toEqual(
        expect.objectContaining({ name: 'Item 1', description: 'Description 1', id: expect.any(String) })
      );
      expect(emits[0][1]).toEqual(
        expect.objectContaining({ name: 'Item 2', description: 'Description 2', id: expect.any(String) })
      );
      expect(emits[0][2]).toEqual(
        expect.objectContaining({ name: 'Item 3', description: 'Description 3', id: expect.any(String) })
      );

      // Verify all ids are unique
      const ids = emits[0].map((item: any) => item.id);
      const uniqueIds = [...new Set(ids)];
      expect(uniqueIds).toHaveLength(3);
    });

    it('should handle empty items array', () => {
      const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
      const svc = TestBed.inject(AssemblyLibrarySearchService);
      const itemId = 'empty-assembly-id';
      const mockResponse = { items: [] };

      jest.spyOn(svc, 'getAssemblySeededDetails').mockReturnValue(of(mockResponse as any));

      const emits: any[] = [];
      subject.loadResultDetails(itemId).subscribe((r) => emits.push(r));

      expect(svc.getAssemblySeededDetails).toHaveBeenCalledWith(itemId);
      expect(emits[0]).toEqual([]);
    });

    it('should propagate errors from getAssemblySeededDetails', () => {
      const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
      const svc = TestBed.inject(AssemblyLibrarySearchService);
      const itemId = 'error-assembly-id';
      const error = new Error('Service error');

      jest.spyOn(svc, 'getAssemblySeededDetails').mockReturnValue(throwError(error));

      const emits: any[] = [];
      const errors: any[] = [];
      subject.loadResultDetails(itemId).subscribe(
        (r) => emits.push(r),
        (err) => errors.push(err)
      );

      expect(svc.getAssemblySeededDetails).toHaveBeenCalledWith(itemId);
      expect(emits).toHaveLength(0);
      expect(errors[0]).toEqual(error);
    });

    it('should preserve original item properties while adding unique id', () => {
      const subject = TestBed.inject(TrimbleAssemblySearchAdapter);
      const svc = TestBed.inject(AssemblyLibrarySearchService);
      const itemId = 'test-assembly-id';
      const mockResponse = {
        items: [
          {
            name: 'Test Item',
            description: 'Test Description',
            assemblyId: 'asm-123',
            category: 'Test Category',
            properties: { prop1: 'value1', prop2: 'value2' },
          },
        ],
      };

      jest.spyOn(svc, 'getAssemblySeededDetails').mockReturnValue(of(mockResponse as any));

      const emits: any[] = [];
      subject.loadResultDetails(itemId).subscribe((r) => emits.push(r));

      expect(emits[0][0]).toEqual(
        expect.objectContaining({
          name: 'Test Item',
          description: 'Test Description',
          assemblyId: 'asm-123',
          category: 'Test Category',
          properties: { prop1: 'value1', prop2: 'value2' },
          id: expect.any(String),
        })
      );
    });
  });
});
