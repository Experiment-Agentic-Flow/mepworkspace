import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  AssemblyClassification,
  AssemblyPropertyFilter,
  AssemblySearchFilter,
} from '@hcworkspace/shared/estimating/content/topaz/model';
import { SearchFilterCategory } from '@hcworkspace/shared/content/unified-search/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';
import { EMPTY, of, throwError } from 'rxjs';
import { AssemblySearchService } from '../services/assembly-search.service';
import { AssemblySearchAdapter } from './assembly-search.adapter';

describe('AssemblySearchAdapter', () => {
  let contentFilters: AssemblyPropertyFilter[];

  const assemblySearchServiceStub = MockService(AssemblySearchService, {
    assemblyClassifications(classification: string, searchOptions: AssemblySearchFilter) {
      return EMPTY;
    },
  });
  const toastServiceStub = MockService(MepToastService, {
    error() {},
  });

  beforeEach(() => {
    jest.resetAllMocks();
    contentFilters = [];
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblySearchAdapter,
        {
          provide: AssemblySearchAdapter,
          useFactory: () => new AssemblySearchAdapter(assemblySearchServiceStub, toastServiceStub, contentFilters),
        },
        { provide: AssemblySearchService, useFactory: () => assemblySearchServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblySearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured as supporting category search', () => {
    const subject = TestBed.inject(AssemblySearchAdapter);
    expect(subject.filterCategoriesSupported).toEqual(true);
  });

  it('should be configured to support server side paging', () => {
    const subject = TestBed.inject(AssemblySearchAdapter);
    expect(subject.paginationMode).toEqual('server');
  });

  it('should be configured to support keyword search', () => {
    const subject = TestBed.inject(AssemblySearchAdapter);
    expect(subject.keywordSearchSupported).toEqual(true);
  });

  it('should be configured to not support results filtering', () => {
    const subject = TestBed.inject(AssemblySearchAdapter);
    expect(subject.resultsFilteringSupported).toEqual(false);
  });

  describe('runPagedSearchQuery', () => {
    it('should execute a paged search using the specified search parameters when search term provided', () => {
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      const searchTerm = 'kit';
      const pageNumber = 1;
      const pageSize = 50;
      const filters = <any>[
        { id: 'id-A', filterHeading: 'heading-A', filterKey: 'key-A', filterValue: ['value-A'], hasChildren: false },
        { id: 'id-B', filterHeading: 'heading-B', filterKey: 'key-B', filterValue: ['value-B'], hasChildren: true },
      ];
      const mappedFilters = <any>[
        { property: 'key-A', values: ['value-A'] },
        { property: 'key-B', values: ['value-B'] },
      ];

      assemblySearchService.searchLengthCountAssemblies = jest
        .fn()
        .mockName('searchLengthCountAssemblies')
        .mockReturnValue(of({ items: [] } as any));

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, searchTerm, filters })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(assemblySearchService.searchLengthCountAssemblies).toHaveBeenCalledWith(pageNumber, pageSize, {
        search: { text: searchTerm, mode: 'end' },
        filters: mappedFilters,
      });
    });

    it('should execute a paged search using the filters parameter when search term not provided', () => {
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      const searchTerm = '';
      const pageNumber = 1;
      const pageSize = 50;
      const filters = <any>[
        { id: 'id-A', filterHeading: 'heading-A', filterKey: 'key-A', filterValue: ['value-A'], hasChildren: false },
        { id: 'id-B', filterHeading: 'heading-B', filterKey: 'key-B', filterValue: ['value-B'], hasChildren: true },
      ];
      const mappedFilters = <any>[
        { property: 'key-A', values: ['value-A'] },
        { property: 'key-B', values: ['value-B'] },
      ];

      assemblySearchService.assemblyViews = jest
        .fn()
        .mockName('assemblyViews')
        .mockReturnValue(of({ items: [] } as any));

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, searchTerm, filters })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(assemblySearchService.assemblyViews).toHaveBeenCalledWith(pageNumber, pageSize, mappedFilters);
    });

    it('should execute a paged search using the correctly mapped length type filters parameter when search term not provided', () => {
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      const searchTerm = '';
      const pageNumber = 1;
      const pageSize = 50;
      const filters = <any>[
        { id: 'id-A', filterHeading: 'heading-A', filterKey: 'group', filterValue: ['Receptacles'], hasChildren: true },
        {
          id: 'id-B',
          filterHeading: 'heading-B',
          filterKey: 'subgroup',
          filterValue: [`3" Square Box`],
          hasChildren: false,
        },
      ];
      const mappedFilters = <any>[
        { property: 'group', values: ['Receptacles'] },
        { property: 'subgroup', values: [`3\\" Square Box`] },
      ];

      assemblySearchService.assemblyViews = jest
        .fn()
        .mockName('assemblyViews')
        .mockReturnValue(of({ items: [] } as any));

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber, pageSize, searchTerm, filters })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(assemblySearchService.assemblyViews).toHaveBeenCalledWith(pageNumber, pageSize, mappedFilters);
    });

    it('should map the search results to include an id and the total count of items that were matched', () => {
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      const filters = <any>[
        { id: 'id-A', filterHeading: 'heading-A', filterKey: 'key-A', filterValue: ['value-A'], hasChildren: false },
        { id: 'id-B', filterHeading: 'heading-B', filterKey: 'key-B', filterValue: ['value-B'], hasChildren: true },
      ];
      const pagedSearchResponse = of({
        totalItems: 30,
        items: [
          { assemblyId: '1', assemblyName: 'assemblyName 1' },
          { assemblyId: '2', assemblyName: 'assemblyName 2' },
        ],
      } as any);
      assemblySearchService.searchLengthCountAssemblies = jest.fn().mockReturnValue(pagedSearchResponse);

      const emits = [];
      subject
        .runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: 'kit', filters })
        .subscribe((searchResults) => emits.push(searchResults));

      expect(emits[0]).toEqual({
        totalCount: 30,
        data: [
          { id: '1', assemblyId: '1', assemblyName: 'assemblyName 1', hasDetails: true },
          { id: '2', assemblyId: '2', assemblyName: 'assemblyName 2', hasDetails: true },
        ],
      });
    });

    it('should throw error and show the message when bad request', () => {
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      const toastService = TestBed.inject(ToastService);
      const error = {
        status: 400,
        error: {
          errors: { '': ['Bad Request error'] },
        },
      };

      assemblySearchService.searchLengthCountAssemblies = jest.fn().mockReturnValue(throwError(error));
      jest.spyOn(toastService, 'error');

      const emits = [];
      subject.runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: 'kit' }).subscribe(
        (_) => {},
        (error) => {
          emits.push(error);
        }
      );

      expect(emits[0]).toEqual(error);
      expect(toastService.error).toHaveBeenCalledWith('Bad Request error');
    });

    it('should not show the toast error message other than bad request', () => {
      const subject = TestBed.inject(AssemblySearchAdapter);
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      const toastService = TestBed.inject(ToastService);
      const error = {
        status: 0,
        message: 'There is a network issue',
      };

      assemblySearchService.searchLengthCountAssemblies = jest.fn().mockReturnValue(throwError(error));
      jest.spyOn(toastService, 'error');

      const emits = [];
      subject.runPagedSearchQuery({ pageNumber: 1, pageSize: 1, searchTerm: 'kit' }).subscribe(
        (_) => {},
        (error) => {
          emits.push(error);
        }
      );

      expect(emits[0]).toEqual(error);
      expect(toastService.error).not.toHaveBeenCalled();
    });
  });

  describe('Load Filter Categories', () => {
    it('should provide the top level category', () => {
      const subject = TestBed.inject(AssemblySearchAdapter);

      let result: SearchFilterCategory[];
      subject.loadFilterCategories().subscribe((categories) => (result = categories));

      const category = result.find((category) => category.filterKey === AssemblyClassification.group);
      expect(category.id).toEqual(expect.any(String));
      expect(category.filterKey).toEqual(AssemblyClassification.group);
      expect(category.filterValue).toBeUndefined();
      expect(category.filterHeading).toEqual('Assembly Group');
      expect(category.hasChildren).toBeTruthy();
      expect(category.expanded).toBeFalsy();
    });
  });

  describe('Load Filter Subcategories', () => {
    it('should load classification values for a top level category that has no category filter value', () => {
      const searchService = TestBed.inject(AssemblySearchService);
      const classificationSpy = jest
        .spyOn(searchService, 'assemblyClassifications')
        .mockReturnValue(of({ classifications: { items: [] } } as any));

      const subject = TestBed.inject(AssemblySearchAdapter);

      // Act
      subject.loadFilterSubCategories(AssemblyClassification.group, null, []).subscribe();

      // Assert
      expect(classificationSpy).toHaveBeenCalledWith(AssemblyClassification.group, expect.anything());
    });

    [
      {
        classification: AssemblyClassification.group,
        expectedClassification: AssemblyClassification.subGroup,
      },
    ].forEach((testCase) => {
      it('should load classification values for the current category that has a category filter value', () => {
        const searchService = TestBed.inject(AssemblySearchService);
        const classificationSpy = jest
          .spyOn(searchService, 'assemblyClassifications')
          .mockReturnValue(of({ classifications: { items: [] } } as any));

        const subject = TestBed.inject(AssemblySearchAdapter);

        // Act
        subject.loadFilterSubCategories(testCase.classification, ['value'], []).subscribe();

        // Assert
        expect(classificationSpy).toHaveBeenCalledWith(testCase.expectedClassification, expect.anything());
      });
    });

    it('should filter the classification to be loaded using both the current filter value and all previously selected values', () => {
      const searchService = TestBed.inject(AssemblySearchService);
      const classificationSpy = jest
        .spyOn(searchService, 'assemblyClassifications')
        .mockReturnValue(of({ classifications: { items: [] } } as any));

      const subject = TestBed.inject(AssemblySearchAdapter);
      const previouslySelected = [{ filterKey: AssemblyClassification.group, filterValue: ['Hangers'] }] as any;

      // Act
      subject.loadFilterSubCategories(AssemblyClassification.subGroup, ['Clips'], previouslySelected).subscribe();

      // Assert
      expect(classificationSpy.mock.calls[0][1]).toEqual({
        filters: [
          { property: AssemblyClassification.group, values: ['Hangers'] },
          { property: AssemblyClassification.subGroup, values: ['Clips'] },
        ],
      });
    });

    it('should map the loaded classification values into search categories', () => {
      const searchService = TestBed.inject(AssemblySearchService);
      jest
        .spyOn(searchService, 'assemblyClassifications')
        .mockReturnValue(
          of({ classifyBy: AssemblyClassification.group, classifications: { items: ['3M', 'ABB'] } } as any)
        );

      const subject = TestBed.inject(AssemblySearchAdapter);

      // Act
      let result: SearchFilterCategory[];
      subject
        .loadFilterSubCategories(AssemblyClassification.group, null, [])
        .subscribe((categories) => (result = categories));

      // Assert
      expect(result).toEqual(
        expect.arrayContaining([
          {
            id: expect.any(String),
            filterHeading: '3M',
            filterKey: AssemblyClassification.group,
            filterValue: ['3M'],
            hasChildren: true,
          },
          {
            id: expect.any(String),
            filterHeading: 'ABB',
            filterKey: AssemblyClassification.group,
            filterValue: ['ABB'],
            hasChildren: true,
          },
        ])
      );
    });

    it('should mark the mapped classification values as not having children when the classification is "subGroup" ', () => {
      const searchService = TestBed.inject(AssemblySearchService);
      jest.spyOn(searchService, 'assemblyClassifications').mockReturnValue(
        of({
          classifyBy: AssemblyClassification.subGroup,
          classifications: { items: ['Cable Snap', 'Push-On'] },
        } as any)
      );

      const subject = TestBed.inject(AssemblySearchAdapter);

      // Act
      let result: SearchFilterCategory[];
      subject
        .loadFilterSubCategories(AssemblyClassification.subGroup, null, [])
        .subscribe((categories) => (result = categories));

      // Assert
      expect(result.every((r) => r.hasChildren)).toBeFalse();
    });
  });

  describe('loadResultDetails', () => {
    it('should load result details for a given assembly ID stored in the components field', () => {
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      jest
        .spyOn(assemblySearchService, 'getAssemblyDetails')
        .mockReturnValue(of({ assemblyId: 'id', components: [{ componentId: 'id1' }] }));

      const subject = TestBed.inject(AssemblySearchAdapter);
      const emits: any[] = [];
      subject.loadResultDetails('id').subscribe((details) => emits.push(details));

      const items = emits[0];
      expect(items.length).toEqual(1);
      expect(items[0].componentId).toEqual('id1');
    });

    it('should load result details for a given assembly ID, all components having an unique identifier stored in the id field', () => {
      const assemblySearchService = TestBed.inject(AssemblySearchService);
      jest
        .spyOn(assemblySearchService, 'getAssemblyDetails')
        .mockReturnValue(of({ assemblyId: 'id', components: [{ componentId: 'id1' }] }));

      const subject = TestBed.inject(AssemblySearchAdapter);
      const emits: any[] = [];
      subject.loadResultDetails('id').subscribe((details) => emits.push(details));

      var items = emits[0];
      expect(items[0].id).toBeDefined();
    });
  });
});
