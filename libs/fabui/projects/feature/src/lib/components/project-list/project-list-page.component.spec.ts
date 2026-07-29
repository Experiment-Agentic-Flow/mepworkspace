import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, EMPTY, of, throwError } from 'rxjs';
import { MockService } from 'ng-mocks';
import { ProjectListPageComponent } from './project-list-page.component';
import { Router } from '@angular/router';
import { ProjectsFacade, ProjectsService } from '@hcworkspace/fabui/projects/data-access';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { WebStorageService } from '@hcworkspace/fabui/shared/web-storage/data-access';
import { ProjectsFilterState } from '@hcworkspace/fabui/projects/models';
describe('ProjectListPageComponent', () => {
  let component: ProjectListPageComponent;
  let fixture: ComponentFixture<ProjectListPageComponent>;
  let queryParamMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let router: Router;
  let pickListFacade: PickListFacade;

  beforeEach(async () => {
    jest.resetAllMocks();
    queryParamMap$ = new BehaviorSubject(convertToParamMap({}));
    pickListFacade = MockService(PickListFacade, {
      getPickList: jest.fn(),
      picklist$: EMPTY,
    });

    TestBed.overrideComponent(ProjectListPageComponent, {
      set: {
        providers: [],
        imports: [],
        template: '',
      },
    });

    await TestBed.configureTestingModule({
      imports: [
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
        {
          provide: ActivatedRoute,
          useValue: {
            queryParamMap: queryParamMap$.asObservable(),
          },
        },
        {
          provide: ProjectsFacade,
          useValue: {
            totalProjectCount$: of(0),
            totalAssembliesCount$: of(0),
            totalActiveProjects$: of(0),
            totalAvgCompletion$: of(0),
          },
        },
        {
          provide: PickListFacade,
          useValue: pickListFacade,
        },
        {
          provide: ProjectsService,
          useValue: {
            searchProjects: jest.fn(() => of({ data: [], pagination: { totalItems: 0 } })),
          },
        },
        {
          provide: WebStorageService,
          useValue: {
            get: jest.fn(() => undefined),
            set: jest.fn(),
          },
        },
      ],
    });

    await TestBed.compileComponents();

    fixture = TestBed.createComponent(ProjectListPageComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should parse search tags from query params', () => {
    queryParamMap$.next(convertToParamMap({ tags: 'alpha, beta, , gamma' }));

    expect(component.searchTags()).toEqual(['alpha', 'beta', 'gamma']);
    expect(component.debouncedSearchTags()).toEqual(['alpha', 'beta', 'gamma']);
  });

  it('should sync URL when controls change', fakeAsync(() => {
    const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);

    flushMicrotasks();
    fixture.detectChanges();
    navigateSpy.mockClear();

    component.debouncedSearchTerm.set('Alpha');
    component.sortField.set('number');
    fixture.detectChanges();
    flushMicrotasks();

    expect(navigateSpy).toHaveBeenCalledWith(
      [],
      expect.objectContaining({
        queryParams: expect.objectContaining({
          q: 'Alpha',
          sort: 'number',
        }),
        queryParamsHandling: 'merge',
        replaceUrl: true,
      })
    );
  }));

  it('should default search fields when query param is invalid', () => {
    queryParamMap$.next(convertToParamMap({ fields: 'name, invalid, number' }));

    expect(component.searchFields()).toEqual(['name', 'number']);
  });

  it('should fall back to default search fields on empty input', () => {
    queryParamMap$.next(convertToParamMap({ fields: ' , ' }));

    expect(component.searchFields()).toEqual(['name', 'number']);
  });

  it('should fall back to default sort settings on invalid values', () => {
    queryParamMap$.next(convertToParamMap({ sort: 'invalid', order: 'invalid' }));

    expect(component.sortField()).toBe('name');
    expect(component.sortOrder()).toBe('asc');
  });

  it('should accept valid sort field from query params', () => {
    queryParamMap$.next(convertToParamMap({ sort: 'number' }));

    expect(component.sortField()).toBe('number');
  });

  it('should update debounced search term and search fields from query params', () => {
    queryParamMap$.next(convertToParamMap({ q: 'Alpha', fields: 'name' }));

    expect(component.debouncedSearchTerm()).toBe('Alpha');
    expect(component.searchFields()).toEqual(['name']);
  });

  it('should reset controls to defaults', () => {
    component.viewMode.set('list');
    component.searchTerm.set('alpha');
    component.searchTags.set(['tag']);
    component.searchFields.set(['name']);
    component.sortField.set('number');
    component.sortOrder.set('desc');

    component.resetControls();

    expect(component.viewMode()).toBe('grid');
    expect(component.searchTerm()).toBe('');
    expect(component.searchTags()).toEqual([]);
    expect(component.searchFields()).toEqual(['name', 'number']);
    expect(component.sortField()).toBe('name');
    expect(component.sortOrder()).toBe('asc');
  });

  it('should refresh controls without changing values', () => {
    component.viewMode.set('list');
    component.searchTerm.set('alpha');
    component.searchTags.set(['tag']);
    component.searchFields.set(['name']);
    component.sortField.set('number');
    component.sortOrder.set('desc');

    component.refreshControls();

    expect(component.viewMode()).toBe('list');
    expect(component.searchTerm()).toBe('alpha');
    expect(component.searchTags()).toEqual(['tag']);
    expect(component.searchFields()).toEqual(['name']);
    expect(component.sortField()).toBe('number');
    expect(component.sortOrder()).toBe('desc');
  });

  it('should normalize search tags by trimming and de-duplicating', () => {
    const normalizeSearchTags = (
      component as unknown as {
        normalizeSearchTags: (tags: string[]) => string[];
      }
    ).normalizeSearchTags;

    expect(normalizeSearchTags.call(component, [' alpha ', 'beta', '', 'alpha'])).toEqual(['alpha', 'beta']);
  });

  it('should treat default search fields as default only when order matches', () => {
    const isDefaultSearchFields = (
      component as unknown as {
        isDefaultSearchFields: (fields: string[]) => boolean;
      }
    ).isDefaultSearchFields;

    expect(isDefaultSearchFields.call(component, ['number', 'name'])).toBe(false);
    expect(isDefaultSearchFields.call(component, ['name'])).toBe(false);
  });

  it('should compare arrays for equality', () => {
    const arraysEqual = (
      component as unknown as {
        arraysEqual: (left: string[], right: string[]) => boolean;
      }
    ).arraysEqual;

    expect(arraysEqual.call(component, ['a', 'b'], ['a', 'b'])).toBe(true);
    expect(arraysEqual.call(component, ['a'], ['a', 'b'])).toBe(false);
    expect(arraysEqual.call(component, ['a', 'b'], ['b', 'a'])).toBe(false);
  });

  const baseFilterState: ProjectsFilterState = {
    searchTerm: '',
    selectedStatus: 'all',
    selectedProjectType: 'all',
    selectedDueDate: 'all',
    selectedAssignedShop: 'all',
    selectedGeneralContractor: 'all',
    selectedTags: [],
    sortBy: 'number',
  };

  describe('activeFilterCount computed', () => {
    it('should count active search term', () => {
      component.currentFilterState.set({ ...baseFilterState, searchTerm: 'hello' });
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should count status array filter with partial selection', () => {
      component.currentFilterState.set({ ...baseFilterState, selectedStatus: ['Active', 'Completed'] });
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should not count status when all four statuses selected', () => {
      component.currentFilterState.set({ ...baseFilterState, selectedStatus: ['a', 'b', 'c', 'd'] });
      expect(component.activeFilterCount()).toBe(0);
    });

    it('should count status string when not all', () => {
      component.currentFilterState.set({ ...baseFilterState, selectedStatus: 'Active' });
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should count active project type filter', () => {
      component.currentFilterState.set({ ...baseFilterState, selectedProjectType: 'commercial' });
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should count active due date filter', () => {
      component.currentFilterState.set({ ...baseFilterState, selectedDueDate: '2026-01-01' });
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should count active assigned shop filter', () => {
      component.currentFilterState.set({ ...baseFilterState, selectedAssignedShop: 'Shop A' });
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should count active general contractor filter', () => {
      component.currentFilterState.set({ ...baseFilterState, selectedGeneralContractor: ['Builder One'] });
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should count active tags filter', () => {
      component.currentFilterState.set({ ...baseFilterState, selectedTags: ['urgent'] });
      expect(component.activeFilterCount()).toBe(1);
    });

    it('should count multiple active filters', () => {
      component.currentFilterState.set({
        ...baseFilterState,
        searchTerm: 'test',
        selectedProjectType: 'commercial',
        selectedAssignedShop: 'Shop A',
      });
      expect(component.activeFilterCount()).toBe(3);
    });
  });

  describe('searchCriteria computed', () => {
    it('should return undefined when search term is empty', () => {
      component.debouncedSearchTerm.set('');
      expect(component.searchCriteria()).toBeUndefined();
    });

    it('should return criteria with keyword when search term is set', () => {
      component.debouncedSearchTerm.set('Alpha');
      const criteria = component.searchCriteria();
      expect(criteria).toBeDefined();
      expect(criteria?.keyword?.value).toBe('Alpha');
    });
  });

  describe('onFilterPanelChange and onFilterPanelRetry', () => {
    it('should update current filter state on filter panel change', () => {
      const newState: ProjectsFilterState = { ...baseFilterState, searchTerm: 'updated' };
      component.onFilterPanelChange(newState);
      expect(component.currentFilterState()).toEqual(newState);
    });

    it('should not throw on filter panel retry', () => {
      expect(() => component.onFilterPanelRetry()).not.toThrow();
    });
  });

  describe('URL param handling for viewMode and sortOrder', () => {
    it('should accept list view mode from URL', () => {
      queryParamMap$.next(convertToParamMap({ view: 'list' }));
      expect(component.viewMode()).toBe('list');
    });

    it('should accept table view mode from URL', () => {
      queryParamMap$.next(convertToParamMap({ view: 'table' }));
      expect(component.viewMode()).toBe('table');
    });

    it('should fall back to grid on invalid view mode', () => {
      queryParamMap$.next(convertToParamMap({ view: 'invalid' }));
      expect(component.viewMode()).toBe('grid');
    });

    it('should accept desc sort order from URL', () => {
      queryParamMap$.next(convertToParamMap({ order: 'desc' }));
      expect(component.sortOrder()).toBe('desc');
    });

    it('should fall back to asc on invalid sort order', () => {
      queryParamMap$.next(convertToParamMap({ order: 'invalid' }));
      expect(component.sortOrder()).toBe('asc');
    });
  });

  it('should treat default search fields as default when order matches', () => {
    const isDefaultSearchFields = (
      component as unknown as {
        isDefaultSearchFields: (fields: string[]) => boolean;
      }
    ).isDefaultSearchFields;

    expect(isDefaultSearchFields.call(component, ['number', 'name'])).toBe(false);
    expect(isDefaultSearchFields.call(component, ['name'])).toBe(false);
    expect(isDefaultSearchFields.call(component, ['name', 'number'])).toBe(true);
  });

  it('should return empty array from parseSearchTags when value is null or empty', () => {
    const parseSearchTags = (
      component as unknown as {
        parseSearchTags: (value: string | null) => string[];
      }
    ).parseSearchTags;

    expect(parseSearchTags.call(component, null)).toEqual([]);
    expect(parseSearchTags.call(component, '')).toEqual([]);
  });

  it('should return default fields from parseSearchFields when value is null or empty', () => {
    const parseSearchFields = (
      component as unknown as {
        parseSearchFields: (value: string | null) => string[];
      }
    ).parseSearchFields;

    expect(parseSearchFields.call(component, null)).toEqual(['name', 'number']);
    expect(parseSearchFields.call(component, '')).toEqual(['name', 'number']);
  });

  it('should default search criteria fields when search fields are empty', () => {
    component.searchFields.set([]);
    component.debouncedSearchTerm.set('Alpha');
    fixture.detectChanges();

    const criteria = component.searchCriteria();
    expect(criteria?.keyword?.fields).toEqual(['name', 'number']);
  });

  it('should not update viewMode signal when URL param matches current value', () => {
    component.viewMode.set('list');
    queryParamMap$.next(convertToParamMap({ view: 'list' }));

    expect(component.viewMode()).toBe('list');
  });

  it('should not update sortOrder signal when URL param matches current value', () => {
    component.sortOrder.set('asc');
    queryParamMap$.next(convertToParamMap({ order: 'asc' }));

    expect(component.sortOrder()).toBe('asc');
  });

  it('should include non-default values in URL sync when controls change', fakeAsync(() => {
    const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);

    flushMicrotasks();
    fixture.detectChanges();
    navigateSpy.mockClear();

    component.viewMode.set('list');
    component.debouncedSearchTerm.set('Alpha');
    component.searchFields.set(['name']);
    component.debouncedSearchTags.set(['tag1', 'tag2']);
    component.sortField.set('number');
    component.sortOrder.set('desc');
    fixture.detectChanges();
    flushMicrotasks();

    expect(navigateSpy).toHaveBeenCalledWith(
      [],
      expect.objectContaining({
        queryParams: expect.objectContaining({
          view: 'list',
          q: 'Alpha',
          fields: 'name',
          tags: 'tag1,tag2',
          sort: 'number',
          order: 'desc',
        }),
        queryParamsHandling: 'merge',
        replaceUrl: true,
      })
    );
  }));
});
