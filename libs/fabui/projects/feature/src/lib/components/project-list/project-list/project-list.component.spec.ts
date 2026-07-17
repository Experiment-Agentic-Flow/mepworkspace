import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EMPTY } from 'rxjs';
import { MockService } from 'ng-mocks';
import { ProjectListComponent } from './project-list.component';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';

describe('ProjectListComponent', () => {
  let component: ProjectListComponent;
  let fixture: ComponentFixture<ProjectListComponent>;
  let projectsFacade: ProjectsFacade;
  let pickListFacade: PickListFacade;

  const gcProject = {
    generalContractor: {
      id: 'gc-1',
      name: 'Main Contractor',
    },
  } as any;

  beforeEach(async () => {
    jest.resetAllMocks();
    projectsFacade = MockService(ProjectsFacade, {
      getProjects: jest.fn(),
      loading$: EMPTY,
      projects$: EMPTY,
      pagination$: EMPTY,
      error$: EMPTY,
    });
    pickListFacade = MockService(PickListFacade, {
      getPickList: jest.fn(),
      picklist$: EMPTY,
      loading$: EMPTY,
      error$: EMPTY,
    });
    await TestBed.configureTestingModule({
      imports: [
        ProjectListComponent,
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: PickListFacade, useValue: pickListFacade },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return the general contractor name when set', () => {
    expect(component.getGeneralContractorName(gcProject)).toBe('Main Contractor');
  });

  it('should return null when the general contractor is not set', () => {
    expect(component.getGeneralContractorName({ generalContractor: null } as any)).toBeNull();
    expect(component.getGeneralContractorName({} as any)).toBeNull();
  });

  it('should normalize tags by trimming and removing duplicates', () => {
    const normalizeSearchTags = (component as unknown as { normalizeSearchTags: (tags: string[]) => string[] })
      .normalizeSearchTags;

    const result = normalizeSearchTags.call(component, [' alpha ', 'beta', '', 'alpha', '  ', 'beta  ']);

    expect(result).toEqual(['alpha', 'beta']);
  });

  it('should build a sort from selected sort field and order', () => {
    const getSort = (
      component as unknown as {
        getSort: (loadOptions: { sort?: unknown }, selectedSortField: string, selectedSortOrder: string) => unknown;
      }
    ).getSort;

    const result = getSort.call(component, { sort: [] }, 'name', 'desc');

    expect(result).toEqual([{ field: 'name', order: 'desc' }]);
  });

  it('should fall back to loadOptions sort when selected sort field is empty', () => {
    const getSort = (
      component as unknown as {
        getSort: (loadOptions: { sort?: unknown }, selectedSortField: string, selectedSortOrder: string) => unknown;
      }
    ).getSort;

    const result = getSort.call(component, { sort: [{ selector: 'name', desc: true }] }, '', 'asc');

    expect(result).toEqual([{ field: 'name', order: 'desc' }]);
  });

  it('should parse string sort entries and ignore invalid sort entries', () => {
    const getSort = (
      component as unknown as {
        getSort: (loadOptions: { sort?: unknown }, selectedSortField: string, selectedSortOrder: string) => unknown;
      }
    ).getSort;

    const result = getSort.call(
      component,
      { sort: ['name', 'invalid', () => null, { selector: 'bogus', desc: true }] },
      '',
      'asc'
    );

    expect(result).toEqual([{ field: 'name', order: 'asc' }]);
  });

  it('should parse object sort entries with selector and asc order', () => {
    const getSort = (
      component as unknown as {
        getSort: (loadOptions: { sort?: unknown }, selectedSortField: string, selectedSortOrder: string) => unknown;
      }
    ).getSort;

    const result = getSort.call(component, { sort: [{ selector: 'name', desc: false }] }, '', 'asc');

    expect(result).toEqual([{ field: 'name', order: 'asc' }]);
  });

  it('should ignore object sort entries with non-string selector', () => {
    const getSort = (
      component as unknown as {
        getSort: (loadOptions: { sort?: unknown }, selectedSortField: string, selectedSortOrder: string) => unknown;
      }
    ).getSort;

    const result = getSort.call(component, { sort: [{ selector: 123, desc: true }] }, '', 'asc');

    expect(result).toBeUndefined();
  });

  it('should return undefined when loadOptions sort has no valid entries', () => {
    const getSort = (
      component as unknown as {
        getSort: (loadOptions: { sort?: unknown }, selectedSortField: string, selectedSortOrder: string) => unknown;
      }
    ).getSort;

    const result = getSort.call(
      component,
      { sort: ['invalid', () => null, { selector: 'bogus', desc: true }] },
      '',
      'asc'
    );

    expect(result).toBeUndefined();
  });

  it('should clamp page size within bounds', () => {
    const getPageSize = (
      component as unknown as {
        getPageSize: (loadOptions: { take?: number }) => number;
      }
    ).getPageSize;

    component.projectListTotalSize.set(100);
    component.projectListPageSize.set(25);

    expect(getPageSize.call(component, { take: 500 })).toBe(100);
    expect(getPageSize.call(component, { take: 0 })).toBe(1);
  });

  it('should default page size when take is missing', () => {
    const getPageSize = (
      component as unknown as {
        getPageSize: (loadOptions: { take?: number }) => number;
      }
    ).getPageSize;

    component.projectListTotalSize.set(100);
    component.projectListPageSize.set(25);

    expect(getPageSize.call(component, {})).toBe(25);
  });

  it('should compute page index from skip and update loading page index', () => {
    const getPageIndex = (
      component as unknown as {
        getPageIndex: (loadOptions: { skip?: number }, pageSize: number) => number;
      }
    ).getPageIndex;

    const index = getPageIndex.call(component, { skip: 50 }, 25);

    expect(index).toBe(2);
    expect(component.loadingPageIndex()).toBe(2);
  });

  it('should default page index to zero when skip is missing', () => {
    const getPageIndex = (
      component as unknown as {
        getPageIndex: (loadOptions: { skip?: number }, pageSize: number) => number;
      }
    ).getPageIndex;

    const index = getPageIndex.call(component, {}, 25);

    expect(index).toBe(0);
    expect(component.loadingPageIndex()).toBe(0);
  });

  it('should build search criteria from search term and default fields', () => {
    const getSearchCriteria = (
      component as unknown as {
        getSearchCriteria: (
          loadOptions: { searchValue?: unknown; searchExpr?: unknown; filter?: unknown },
          searchTerm: string,
          searchFields: string[],
          searchTags: string[],
          filterState: any
        ) => unknown;
      }
    ).getSearchCriteria;

    const result = getSearchCriteria.call(component, {}, 'alpha', [], [], null);

    expect(result).toEqual({
      keyword: {
        value: 'alpha',
        fields: ['name', 'number'],
      },
      filters: undefined,
    });
  });

  it('should build search criteria from loadOptions search value', () => {
    const getSearchCriteria = (
      component as unknown as {
        getSearchCriteria: (
          loadOptions: { searchValue?: unknown; searchExpr?: unknown; filter?: unknown },
          searchTerm: string,
          searchFields: string[],
          searchTags: string[],
          filterState: any
        ) => unknown;
      }
    ).getSearchCriteria;

    const result = getSearchCriteria.call(
      component,
      { searchValue: 'beta', searchExpr: ['name', 'invalid'] },
      '',
      [],
      [],
      null
    );

    expect(result).toEqual({
      keyword: {
        value: 'beta',
        fields: ['name'],
      },
      filters: undefined,
    });
  });

  it('should build search criteria from filter expression', () => {
    const getSearchCriteria = (
      component as unknown as {
        getSearchCriteria: (
          loadOptions: { searchValue?: unknown; searchExpr?: unknown; filter?: unknown },
          searchTerm: string,
          searchFields: string[],
          searchTags: string[],
          filterState: any
        ) => unknown;
      }
    ).getSearchCriteria;

    const result = getSearchCriteria.call(
      component,
      { filter: [['company', 'contains', 'Acme'], 'or', ['name', 'contains', 'Beta']] },
      '',
      [],
      [],
      null
    );

    expect(result).toEqual({
      keyword: {
        value: 'Acme',
        fields: ['company'],
      },
      filters: undefined,
    });
  });

  it('should include tag filters when tags provided', () => {
    const getSearchCriteria = (
      component as unknown as {
        getSearchCriteria: (
          loadOptions: { searchValue?: unknown; searchExpr?: unknown; filter?: unknown },
          searchTerm: string,
          searchFields: string[],
          searchTags: string[],
          filterState: any
        ) => unknown;
      }
    ).getSearchCriteria;

    const result = getSearchCriteria.call(component, {}, '', [], [' alpha ', 'beta', 'alpha'], null);

    expect(result).toBeUndefined();
  });

  it('should return undefined when no search criteria or filters are provided', () => {
    const getSearchCriteria = (
      component as unknown as {
        getSearchCriteria: (
          loadOptions: { searchValue?: unknown; searchExpr?: unknown; filter?: unknown },
          searchTerm: string,
          searchFields: string[],
          searchTags: string[],
          filterState: any
        ) => unknown;
      }
    ).getSearchCriteria;

    const result = getSearchCriteria.call(component, {}, '', [], [], null);

    expect(result).toBeUndefined();
  });

  it('should normalize search fields from arrays and strings', () => {
    const normalizeSearchFields = (
      component as unknown as {
        normalizeSearchFields: (value: unknown) => unknown;
      }
    ).normalizeSearchFields;

    expect(normalizeSearchFields.call(component, ['name', 'invalid'])).toEqual(['name']);
    expect(normalizeSearchFields.call(component, 'number')).toEqual(['number']);
    expect(normalizeSearchFields.call(component, 'invalid')).toBeUndefined();
  });

  it('should return undefined when array search fields are all invalid', () => {
    const normalizeSearchFields = (
      component as unknown as {
        normalizeSearchFields: (value: unknown) => unknown;
      }
    ).normalizeSearchFields;

    expect(normalizeSearchFields.call(component, ['invalid'])).toBeUndefined();
  });

  it('should return null when filter match cannot be extracted', () => {
    const extractFilterMatch = (
      component as unknown as {
        extractFilterMatch: (filter: unknown) => unknown;
      }
    ).extractFilterMatch;

    expect(extractFilterMatch.call(component, null)).toBeNull();
    expect(extractFilterMatch.call(component, ['status', '=', {}])).toBeNull();
  });

  it('should extract filter match from nested filter arrays', () => {
    const extractFilterMatch = (
      component as unknown as {
        extractFilterMatch: (filter: unknown) => unknown;
      }
    ).extractFilterMatch;

    const result = extractFilterMatch.call(component, [['status', '=', 'Active'], 'and', ['number', 'contains', 42]]);

    expect(result).toEqual({ value: 'Active', fields: undefined });
  });

  it('should emit tags when adding a new tag', () => {
    const emitSpy = jest.spyOn(component.searchTagsChange, 'emit');
    fixture.componentRef.setInput('searchTags', ['alpha']);

    component.setSearchTags('beta');

    expect(emitSpy).toHaveBeenCalledWith(['alpha', 'beta']);
  });

  it('should ignore empty tag values', () => {
    const emitSpy = jest.spyOn(component.searchTagsChange, 'emit');

    component.setSearchTags('   ');

    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('should emit existing tags when duplicate is added', () => {
    const emitSpy = jest.spyOn(component.searchTagsChange, 'emit');
    fixture.componentRef.setInput('searchTags', ['alpha']);

    component.setSearchTags('alpha');

    expect(emitSpy).toHaveBeenCalledWith(['alpha']);
  });

  it('should return status color mappings', () => {
    fixture.componentRef.setInput('mappedPickLists', {
      status: [
        { value: 'Active', label: 'Active' },
        { value: 'On-Hold', label: 'On Hold' },
        { value: 'Completed', label: 'Completed' },
      ],
    });
    fixture.detectChanges();

    expect(component.getStatusColor('Completed')).toBe('success');
    expect(component.getStatusColor('active')).toBe('primary');
    expect(component.getStatusColor('on-hold')).toBe('danger');
    expect(component.getStatusColor('in-progress')).toBe('');
    expect(component.getStatusColor('unknown')).toBe('');
  });

  it('should return empty status color when status is undefined', () => {
    expect(component.getStatusColor(undefined as unknown as string)).toBe('');
  });

  it('should use provided search fields when non-empty', () => {
    const getSearchCriteria = (
      component as unknown as {
        getSearchCriteria: (
          loadOptions: object,
          searchTerm: string,
          searchFields: string[],
          searchTags: string[],
          filterState: null
        ) => unknown;
      }
    ).getSearchCriteria;

    const result = getSearchCriteria.call(component, {}, 'alpha', ['name'], [], null) as any;

    expect(result?.keyword?.fields).toEqual(['name']);
  });

  it('should return search criteria when only filters are present', () => {
    const getSearchCriteria = (
      component as unknown as {
        getSearchCriteria: (
          loadOptions: object,
          searchTerm: string,
          searchFields: string[],
          searchTags: string[],
          filterState: unknown
        ) => unknown;
      }
    ).getSearchCriteria;

    const filterState = {
      selectedStatus: 'Active',
      selectedProjectType: 'all',
      selectedAssignedShop: 'all',
      selectedDueDate: 'all',
    };

    const result = getSearchCriteria.call(component, {}, '', [], [], filterState) as any;

    expect(result).toBeDefined();
    expect(result.filters).toBeDefined();
    expect(result.keyword).toBeUndefined();
  });

  describe('buildFilters', () => {
    let buildFilters: (filterState: unknown, searchTags: string[]) => unknown;

    beforeEach(() => {
      buildFilters = (component as any).buildFilters.bind(component);
    });

    it('should return undefined when filterState is null', () => {
      expect(buildFilters(null, [])).toBeUndefined();
    });

    it('should return undefined when all filter values are "all"', () => {
      const filterState = {
        selectedStatus: 'all',
        selectedProjectType: 'all',
        selectedAssignedShop: 'all',
        selectedGeneralContractor: 'all',
        selectedDueDate: 'all',
      };
      expect(buildFilters(filterState, [])).toBeUndefined();
    });

    it('should add eq condition for a string status value', () => {
      const filterState = {
        selectedStatus: 'Active',
        selectedProjectType: 'all',
        selectedAssignedShop: 'all',
        selectedDueDate: 'all',
      };
      const result = buildFilters({ ...filterState, selectedGeneralContractor: 'all' }, []) as any;
      expect(result).toEqual({
        group: 'AND',
        conditions: [{ field: 'status', operator: 'eq', values: ['Active'] }],
      });
    });

    it('should add eq condition for an array of status values', () => {
      const filterState = {
        selectedStatus: ['Active', 'Completed'],
        selectedProjectType: 'all',
        selectedAssignedShop: 'all',
        selectedDueDate: 'all',
      };
      const result = buildFilters({ ...filterState, selectedGeneralContractor: 'all' }, []) as any;
      expect(result).toEqual({
        group: 'AND',
        conditions: [{ field: 'status', operator: 'eq', values: ['Active', 'Completed'] }],
      });
    });

    it('should add isBlank condition when value is empty string', () => {
      const filterState = {
        selectedStatus: 'all',
        selectedProjectType: 'all',
        selectedAssignedShop: '',
        selectedDueDate: 'all',
      };
      const result = buildFilters({ ...filterState, selectedGeneralContractor: 'all' }, []) as any;
      expect(result).toEqual({
        group: 'AND',
        conditions: [{ field: 'assignedshop', operator: 'isBlank' }],
      });
    });

    it('should add OR condition when value contains blank and non-blank entries', () => {
      const filterState = {
        selectedStatus: 'all',
        selectedProjectType: 'all',
        selectedAssignedShop: ['Shop A', ''],
        selectedDueDate: 'all',
      };
      const result = buildFilters({ ...filterState, selectedGeneralContractor: 'all' }, []) as any;
      expect(result).toEqual({
        group: 'AND',
        conditions: [
          {
            group: 'OR',
            conditions: [
              { field: 'assignedshop', operator: 'eq', values: ['Shop A'] },
              { field: 'assignedshop', operator: 'isBlank' },
            ],
          },
        ],
      });
    });

    it('should add between condition when dueDate is array with from and to', () => {
      const filterState = {
        selectedStatus: 'all',
        selectedProjectType: 'all',
        selectedAssignedShop: 'all',
        selectedDueDate: ['2026-01-01', '2026-12-31'],
      };
      const result = buildFilters({ ...filterState, selectedGeneralContractor: 'all' }, []) as any;
      expect(result).toEqual({
        group: 'AND',
        conditions: [{ field: 'estimatedcompletion', operator: 'between', values: ['2026-01-01', '2026-12-31'] }],
      });
    });

    it('should add gte condition when dueDate has only a from date', () => {
      const filterState = {
        selectedStatus: 'all',
        selectedProjectType: 'all',
        selectedAssignedShop: 'all',
        selectedDueDate: ['2026-01-01', ''],
      };
      const result = buildFilters({ ...filterState, selectedGeneralContractor: 'all' }, []) as any;
      expect(result).toEqual({
        group: 'AND',
        conditions: [{ field: 'estimatedcompletion', operator: 'gte', values: ['2026-01-01'] }],
      });
    });

    it('should add lte condition when dueDate has only a to date', () => {
      const filterState = {
        selectedStatus: 'all',
        selectedProjectType: 'all',
        selectedAssignedShop: 'all',
        selectedDueDate: ['', '2026-12-31'],
      };
      const result = buildFilters({ ...filterState, selectedGeneralContractor: 'all' }, []) as any;
      expect(result).toEqual({
        group: 'AND',
        conditions: [{ field: 'estimatedcompletion', operator: 'lte', values: ['2026-12-31'] }],
      });
    });

    it('should add eq condition when dueDate is a non-"all" string', () => {
      const filterState = {
        selectedStatus: 'all',
        selectedProjectType: 'all',
        selectedAssignedShop: 'all',
        selectedGeneralContractor: 'all',
        selectedDueDate: '2026-06-15',
      };
      const result = buildFilters(filterState, []) as any;
      expect(result).toEqual({
        group: 'AND',
        conditions: [{ field: 'estimatedcompletion', operator: 'eq', values: ['2026-06-15'] }],
      });
    });

    it('should add generalcontractor.name condition for single GC value', () => {
      const filterState = {
        selectedStatus: 'all',
        selectedProjectType: 'all',
        selectedAssignedShop: 'all',
        selectedGeneralContractor: 'ABC Contractors',
        selectedDueDate: 'all',
      };
      const result = buildFilters(filterState, []) as any;
      expect(result).toEqual({
        group: 'AND',
        conditions: [{ field: 'generalcontractor.name', operator: 'eq', values: ['ABC Contractors'] }],
      });
    });

    it('should add generalcontractor.name condition for multiple GC values', () => {
      const filterState = {
        selectedStatus: 'all',
        selectedProjectType: 'all',
        selectedAssignedShop: 'all',
        selectedGeneralContractor: ['ABC Contractors', 'XYZ Corp'],
        selectedTags: [],
        selectedDueDate: 'all',
      };
      const result = buildFilters(filterState, []) as any;
      expect(result).toEqual({
        group: 'AND',
        conditions: [{ field: 'generalcontractor.name', operator: 'eq', values: ['ABC Contractors', 'XYZ Corp'] }],
      });
    });

    it('should add tags condition for multiple selected tags', () => {
      const filterState = {
        selectedStatus: 'all',
        selectedProjectType: 'all',
        selectedAssignedShop: 'all',
        selectedGeneralContractor: 'all',
        selectedTags: ['urgent', 'commercial'],
        selectedDueDate: 'all',
      };
      const result = buildFilters(filterState, []) as any;
      expect(result).toEqual({
        group: 'AND',
        conditions: [{ field: 'tags', operator: 'eq', values: ['urgent', 'commercial'] }],
      });
    });

    it('should combine status and generalcontractor filters', () => {
      const filterState = {
        selectedStatus: 'Active',
        selectedProjectType: 'all',
        selectedAssignedShop: 'all',
        selectedGeneralContractor: 'Main Contractor',
        selectedDueDate: 'all',
      };
      const result = buildFilters(filterState, []) as any;
      expect(result.group).toBe('AND');
      expect(result.conditions).toHaveLength(2);
      expect(result.conditions).toContainEqual({ field: 'status', operator: 'eq', values: ['Active'] });
      expect(result.conditions).toContainEqual({
        field: 'generalcontractor.name',
        operator: 'eq',
        values: ['Main Contractor'],
      });
    });
  });

  describe('appendFilterCondition', () => {
    let appendFilterCondition: (conditions: unknown[], field: string, value: unknown) => void;

    beforeEach(() => {
      appendFilterCondition = (component as any).appendFilterCondition.bind(component);
    });

    it('should skip when value is "all"', () => {
      const conditions: unknown[] = [];
      appendFilterCondition(conditions, 'status', 'all');
      expect(conditions).toHaveLength(0);
    });

    it('should skip when all array entries are "all"', () => {
      const conditions: unknown[] = [];
      appendFilterCondition(conditions, 'status', ['all']);
      expect(conditions).toHaveLength(0);
    });
  });
});
