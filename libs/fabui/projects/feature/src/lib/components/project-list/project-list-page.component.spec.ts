import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { ProjectsFilterState } from './project-list-filter/project-list-filter.component';
import { ProjectListPageComponent } from './project-list-page.component';
import { Router } from '@angular/router';
import { ProjectsFacade, ProjectsService } from '@hcworkspace/fabui/projects/data-access';
import { WebStorageService } from '@hcworkspace/fabui/shared/web-storage/data-access';
describe('ProjectListPageComponent', () => {
	let component: ProjectListPageComponent;
	let fixture: ComponentFixture<ProjectListPageComponent>;
	let queryParamMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
	let router: Router;

	beforeEach(async () => {
		queryParamMap$ = new BehaviorSubject(convertToParamMap({}));

		TestBed.overrideComponent(ProjectListPageComponent, {
			set: {
				providers: [],
				schemas: [NO_ERRORS_SCHEMA],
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
			schemas: [NO_ERRORS_SCHEMA],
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
		const navigateSpy = jest.spyOn(router, 'navigate');

		flushMicrotasks();
		TestBed.flushEffects();

		component.debouncedSearchTerm.set('Alpha');
		component.sortField.set('number');
		TestBed.flushEffects();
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
		const normalizeSearchTags = (component as unknown as {
			normalizeSearchTags: (tags: string[]) => string[];
		}).normalizeSearchTags;

		expect(normalizeSearchTags.call(component, [' alpha ', 'beta', '', 'alpha'])).toEqual([
			'alpha',
			'beta',
		]);
	});

	it('should treat default search fields as default only when order matches', () => {
		const isDefaultSearchFields = (component as unknown as {
			isDefaultSearchFields: (fields: string[]) => boolean;
		}).isDefaultSearchFields;

		expect(isDefaultSearchFields.call(component, ['number', 'name'])).toBe(false);
		expect(isDefaultSearchFields.call(component, ['name'])).toBe(false);
	});

	it('should compare arrays for equality', () => {
		const arraysEqual = (component as unknown as {
			arraysEqual: (left: string[], right: string[]) => boolean;
		}).arraysEqual;

		expect(arraysEqual.call(component, ['a', 'b'], ['a', 'b'])).toBe(true);
		expect(arraysEqual.call(component, ['a'], ['a', 'b'])).toBe(false);
		expect(arraysEqual.call(component, ['a', 'b'], ['b', 'a'])).toBe(false);
	});

	describe('activeFilterCount', () => {
		const defaultFilterState: ProjectsFilterState = {
			searchTerm: '',
			selectedStatus: 'all',
			selectedPriority: 'all',
			selectedProjectType: 'all',
			selectedDueDate: 'all',
			selectedAssignedShop: 'all',
			selectedCompany: 'all',
			selectedTags: [],
			sortBy: 'number',
		};

		it('should return 0 for default filter state', () => {
			expect(component.activeFilterCount()).toBe(0);
		});

		it('should count non-empty search term', () => {
			component.currentFilterState.set({ ...defaultFilterState, searchTerm: 'test' });

			expect(component.activeFilterCount()).toBe(1);
		});

		it('should count array selectedStatus with 1-3 items', () => {
			component.currentFilterState.set({ ...defaultFilterState, selectedStatus: ['active'] });

			expect(component.activeFilterCount()).toBe(1);
		});

		it('should not count array selectedStatus with 4 or more items', () => {
			component.currentFilterState.set({ ...defaultFilterState, selectedStatus: ['a', 'b', 'c', 'd'] });

			expect(component.activeFilterCount()).toBe(0);
		});

		it('should count string selectedStatus that is not "all"', () => {
			component.currentFilterState.set({ ...defaultFilterState, selectedStatus: 'active' });

			expect(component.activeFilterCount()).toBe(1);
		});

		it('should count array selectedPriority with 1-3 items', () => {
			component.currentFilterState.set({ ...defaultFilterState, selectedPriority: ['high'] });

			expect(component.activeFilterCount()).toBe(1);
		});

		it('should count string selectedPriority that is not "all"', () => {
			component.currentFilterState.set({ ...defaultFilterState, selectedPriority: 'high' });

			expect(component.activeFilterCount()).toBe(1);
		});

		it('should count all active non-default filters', () => {
			component.currentFilterState.set({
				searchTerm: 'alpha',
				selectedStatus: 'active',
				selectedPriority: 'high',
				selectedProjectType: 'type1',
				selectedDueDate: 'overdue',
				selectedAssignedShop: 'shop1',
				selectedCompany: 'company1',
				selectedTags: [],
				sortBy: 'number',
			});

			expect(component.activeFilterCount()).toBe(7);
		});
	});

	it('should apply valid view mode from URL params', () => {
		queryParamMap$.next(convertToParamMap({ view: 'list' }));

		expect(component.viewMode()).toBe('list');
	});

	it('should apply table view mode from URL params', () => {
		queryParamMap$.next(convertToParamMap({ view: 'table' }));

		expect(component.viewMode()).toBe('table');
	});

	it('should update searchTerm and debouncedSearchTerm when q param changes', () => {
		queryParamMap$.next(convertToParamMap({ q: 'alpha query' }));

		expect(component.searchTerm()).toBe('alpha query');
		expect(component.debouncedSearchTerm()).toBe('alpha query');
	});

	it('should use storedState viewMode when no view param is present', () => {
		const webStorage = TestBed.inject(WebStorageService);
		(webStorage.get as jest.Mock).mockReturnValue({ viewMode: 'list', sortField: 'name', sortOrder: 'asc' });

		queryParamMap$.next(convertToParamMap({}));

		expect(component.viewMode()).toBe('list');
	});

	it('should update currentFilterState when filter panel changes', () => {
		const newState: ProjectsFilterState = {
			searchTerm: 'test',
			selectedStatus: 'active',
			selectedPriority: 'all',
			selectedProjectType: 'all',
			selectedDueDate: 'all',
			selectedAssignedShop: 'all',
			selectedCompany: 'all',
			selectedTags: [],
			sortBy: 'number',
		};

		component.onFilterPanelChange(newState);

		expect(component.currentFilterState()).toEqual(newState);
	});

	it('should call searchProjects when onFilterPanelRetry is triggered', () => {
		const projectsService = TestBed.inject(ProjectsService);

		component.onFilterPanelRetry();

		expect(projectsService.searchProjects).toHaveBeenCalled();
	});

	it('should set filterPanelError when loading filter panel projects fails', async () => {
		const projectsService = TestBed.inject(ProjectsService);
		(projectsService.searchProjects as jest.Mock).mockReturnValue(
			throwError(() => new Error('Load failed'))
		);

		component.onFilterPanelRetry();
		await new Promise((resolve) => setTimeout(resolve, 0));

		expect(component.filterPanelError()).toBe('Failed to load filter counts.');
		expect(component.filterPanelLoading()).toBe(false);
	});

	it('should return default fields when parseSearchFields receives null', () => {
		const parseSearchFields = (component as any).parseSearchFields.bind(component);

		expect(parseSearchFields(null)).toEqual(['name', 'number']);
	});

	it('should return empty array when parseSearchTags receives null', () => {
		const parseSearchTags = (component as any).parseSearchTags.bind(component);

		expect(parseSearchTags(null)).toEqual([]);
	});

	it('should build search criteria with keyword when term is non-empty', () => {
		const buildFilterPanelSearch = (component as any).buildFilterPanelSearch.bind(component);

		const result = buildFilterPanelSearch('alpha', ['name', 'number'], []);

		expect(result).toEqual({
			keyword: { value: 'alpha', fields: ['name', 'number'] },
			filters: undefined,
		});
	});

	it('should return undefined from buildFilterPanelSearch when term is empty and no filters', () => {
		const buildFilterPanelSearch = (component as any).buildFilterPanelSearch.bind(component);

		const result = buildFilterPanelSearch('', ['name', 'number'], []);

		expect(result).toBeUndefined();
	});
});
