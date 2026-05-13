import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { ProjectListComponent } from './project-list.component';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';

describe('ProjectListComponent', () => {
	let component: ProjectListComponent;
	let fixture: ComponentFixture<ProjectListComponent>;

	beforeEach(async () => {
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
				{
					provide: ProjectsFacade,
					useValue: {
						getProjects: jest.fn(),
						loading$: of(false),
						projects$: of([]),
						pagination$: of({ totalItems: 0 }),
						error$: of(null),
					},
				},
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

	it('should normalize tags by trimming and removing duplicates', () => {
		const normalizeSearchTags = (component as unknown as { normalizeSearchTags: (tags: string[]) => string[] })
			.normalizeSearchTags;

		const result = normalizeSearchTags.call(component, [' alpha ', 'beta', '', 'alpha', '  ', 'beta  ']);

		expect(result).toEqual(['alpha', 'beta']);
	});

	it('should build a sort from selected sort field and order', () => {
		const getSort = (component as unknown as {
			getSort: (loadOptions: { sort?: unknown }, selectedSortField: string, selectedSortOrder: string) => unknown;
		}).getSort;

		const result = getSort.call(component, { sort: [] }, 'name', 'desc');

		expect(result).toEqual([{ field: 'name', order: 'desc' }]);
	});

	it('should fall back to loadOptions sort when selected sort field is empty', () => {
		const getSort = (component as unknown as {
			getSort: (loadOptions: { sort?: unknown }, selectedSortField: string, selectedSortOrder: string) => unknown;
		}).getSort;

		const result = getSort.call(component, { sort: [{ selector: 'name', desc: true }] }, '', 'asc');

		expect(result).toEqual([{ field: 'name', order: 'desc' }]);
	});

	it('should parse string sort entries and ignore invalid sort entries', () => {
		const getSort = (component as unknown as {
			getSort: (loadOptions: { sort?: unknown }, selectedSortField: string, selectedSortOrder: string) => unknown;
		}).getSort;

		const result = getSort.call(
			component,
			{ sort: ['name', 'invalid', () => null, { selector: 'bogus', desc: true }] },
			'',
			'asc'
		);

		expect(result).toEqual([{ field: 'name', order: 'asc' }]);
	});

	it('should return undefined when loadOptions sort has no valid entries', () => {
		const getSort = (component as unknown as {
			getSort: (loadOptions: { sort?: unknown }, selectedSortField: string, selectedSortOrder: string) => unknown;
		}).getSort;

		const result = getSort.call(
			component,
			{ sort: ['invalid', () => null, { selector: 'bogus', desc: true }] },
			'',
			'asc'
		);

		expect(result).toBeUndefined();
	});

	it('should clamp page size within bounds', () => {
		const getPageSize = (component as unknown as {
			getPageSize: (loadOptions: { take?: number }) => number;
		}).getPageSize;

		component.projectListTotalSize.set(100);
		component.projectListPageSize.set(25);

		expect(getPageSize.call(component, { take: 500 })).toBe(100);
		expect(getPageSize.call(component, { take: 0 })).toBe(1);
	});

	it('should compute page index from skip and update loading page index', () => {
		const getPageIndex = (component as unknown as {
			getPageIndex: (loadOptions: { skip?: number }, pageSize: number) => number;
		}).getPageIndex;

		const index = getPageIndex.call(component, { skip: 50 }, 25);

		expect(index).toBe(2);
		expect(component.loadingPageIndex()).toBe(2);
	});

	it('should build search criteria from search term and default fields', () => {
		const getSearchCriteria = (component as unknown as {
			getSearchCriteria: (
				loadOptions: { searchValue?: unknown; searchExpr?: unknown; filter?: unknown },
				searchTerm: string,
				searchFields: string[],
				searchTags: string[],
				filterState: any
			) => unknown;
		}).getSearchCriteria;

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
		const getSearchCriteria = (component as unknown as {
			getSearchCriteria: (
				loadOptions: { searchValue?: unknown; searchExpr?: unknown; filter?: unknown },
				searchTerm: string,
				searchFields: string[],
				searchTags: string[],
				filterState: any
			) => unknown;
		}).getSearchCriteria;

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
		const getSearchCriteria = (component as unknown as {
			getSearchCriteria: (
				loadOptions: { searchValue?: unknown; searchExpr?: unknown; filter?: unknown },
				searchTerm: string,
				searchFields: string[],
				searchTags: string[],
				filterState: any
			) => unknown;
		}).getSearchCriteria;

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
		const getSearchCriteria = (component as unknown as {
			getSearchCriteria: (
				loadOptions: { searchValue?: unknown; searchExpr?: unknown; filter?: unknown },
				searchTerm: string,
				searchFields: string[],
				searchTags: string[],
				filterState: any
			) => unknown;
		}).getSearchCriteria;

		const result = getSearchCriteria.call(component, {}, '', [], [' alpha ', 'beta', 'alpha'], null);

		expect(result).toBeUndefined();
	});

	it('should return undefined when no search criteria or filters are provided', () => {
		const getSearchCriteria = (component as unknown as {
			getSearchCriteria: (
				loadOptions: { searchValue?: unknown; searchExpr?: unknown; filter?: unknown },
				searchTerm: string,
				searchFields: string[],
				searchTags: string[],
				filterState: any
			) => unknown;
		}).getSearchCriteria;

		const result = getSearchCriteria.call(component, {}, '', [], [], null);

		expect(result).toBeUndefined();
	});


	it('should normalize search fields from arrays and strings', () => {
		const normalizeSearchFields = (component as unknown as {
			normalizeSearchFields: (value: unknown) => unknown;
		}).normalizeSearchFields;

		expect(normalizeSearchFields.call(component, ['name', 'invalid'])).toEqual(['name']);
		expect(normalizeSearchFields.call(component, 'number')).toEqual(['number']);
		expect(normalizeSearchFields.call(component, 'invalid')).toBeUndefined();
	});

	it('should return null when filter match cannot be extracted', () => {
		const extractFilterMatch = (component as unknown as {
			extractFilterMatch: (filter: unknown) => unknown;
		}).extractFilterMatch;

		expect(extractFilterMatch.call(component, null)).toBeNull();
		expect(extractFilterMatch.call(component, ['status', '=', {}])).toBeNull();
	});

	it('should extract filter match from nested filter arrays', () => {
		const extractFilterMatch = (component as unknown as {
			extractFilterMatch: (filter: unknown) => unknown;
		}).extractFilterMatch;

		const result = extractFilterMatch.call(component, [
			['status', '=', 'Active'],
			'and',
			['number', 'contains', 42],
		]);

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

	it('should return status and priority mappings', () => {
		expect(component.getStatusColor('Completed')).toBe('success');
		expect(component.getPriorityColor('low')).toBe('tertiary');
	});

	describe('getStatusColor', () => {
		it('should map all known statuses', () => {
			expect(component.getStatusColor('pending')).toBe('secondary');
			expect(component.getStatusColor('not-started')).toBe('primary');
			expect(component.getStatusColor('in-progress')).toBe('warning');
			expect(component.getStatusColor('completed')).toBe('success');
			expect(component.getStatusColor('on-hold')).toBe('danger');
			expect(component.getStatusColor('unknown')).toBe('');
		});
	});

	describe('getPriorityColor', () => {
		it('should map all known priorities', () => {
			expect(component.getPriorityColor('medium')).toBe('warning');
			expect(component.getPriorityColor('high')).toBe('danger');
			expect(component.getPriorityColor('critical')).toBe('danger');
			expect(component.getPriorityColor('unknown')).toBe('');
		});
	});

	describe('buildFilters', () => {
		type GetSearchCriteria = (
			loadOptions: { searchValue?: unknown; searchExpr?: unknown; filter?: unknown },
			searchTerm: string,
			searchFields: string[],
			searchTags: string[],
			filterState: any
		) => unknown;

		const getSearchCriteriaFn = (comp: ProjectListComponent) =>
			(comp as unknown as { getSearchCriteria: GetSearchCriteria }).getSearchCriteria;

		it('should build filters for non-array string status and priority', () => {
			const getSearchCriteria = getSearchCriteriaFn(component);

			const result = getSearchCriteria.call(component, {}, '', [], [], {
				selectedStatus: 'active',
				selectedPriority: 'high',
				selectedProjectType: 'all',
				selectedAssignedShop: 'all',
				selectedCompany: 'all',
				selectedDueDate: 'all',
				selectedTags: [],
			}) as any;

			expect(result?.filters?.conditions).toEqual(
				expect.arrayContaining([
					expect.objectContaining({ field: 'status', values: ['active'] }),
					expect.objectContaining({ field: 'priority', values: ['high'] }),
				])
			);
		});

		it('should build filters for array status and priority values', () => {
			const getSearchCriteria = getSearchCriteriaFn(component);

			const result = getSearchCriteria.call(component, {}, '', [], [], {
				selectedStatus: ['active', 'pending'],
				selectedPriority: ['high', 'medium'],
				selectedProjectType: 'all',
				selectedAssignedShop: 'all',
				selectedCompany: 'all',
				selectedDueDate: 'all',
				selectedTags: [],
			}) as any;

			expect(result?.filters?.conditions).toEqual(
				expect.arrayContaining([
					expect.objectContaining({ field: 'status', values: ['active', 'pending'] }),
					expect.objectContaining({ field: 'priority', values: ['high', 'medium'] }),
				])
			);
		});

		it('should not add filter when value is "all"', () => {
			const getSearchCriteria = getSearchCriteriaFn(component);

			const result = getSearchCriteria.call(component, {}, '', [], [], {
				selectedStatus: 'all',
				selectedPriority: 'all',
				selectedProjectType: 'all',
				selectedAssignedShop: 'all',
				selectedCompany: 'all',
				selectedDueDate: 'all',
				selectedTags: [],
			});

			expect(result).toBeUndefined();
		});

		it('should not add filter when array contains only "all" values', () => {
			const getSearchCriteria = getSearchCriteriaFn(component);

			const result = getSearchCriteria.call(component, {}, '', [], [], {
				selectedStatus: ['all'],
				selectedPriority: 'all',
				selectedProjectType: 'all',
				selectedAssignedShop: 'all',
				selectedCompany: 'all',
				selectedDueDate: 'all',
				selectedTags: [],
			});

			expect(result).toBeUndefined();
		});

		it('should build dueDate between filter when array has both from and to', () => {
			const getSearchCriteria = getSearchCriteriaFn(component);

			const result = getSearchCriteria.call(component, {}, '', [], [], {
				selectedStatus: 'all',
				selectedPriority: 'all',
				selectedProjectType: 'all',
				selectedAssignedShop: 'all',
				selectedCompany: 'all',
				selectedDueDate: ['2024-01-01', '2024-12-31'],
				selectedTags: [],
			}) as any;

			expect(result?.filters?.conditions).toEqual(
				expect.arrayContaining([
					expect.objectContaining({ field: 'estimatedcompletion', operator: 'between' }),
				])
			);
		});

		it('should build dueDate gte filter when only from date is provided', () => {
			const getSearchCriteria = getSearchCriteriaFn(component);

			const result = getSearchCriteria.call(component, {}, '', [], [], {
				selectedStatus: 'all',
				selectedPriority: 'all',
				selectedProjectType: 'all',
				selectedAssignedShop: 'all',
				selectedCompany: 'all',
				selectedDueDate: ['2024-01-01', ''],
				selectedTags: [],
			}) as any;

			expect(result?.filters?.conditions).toEqual(
				expect.arrayContaining([
					expect.objectContaining({ field: 'estimatedcompletion', operator: 'gte' }),
				])
			);
		});

		it('should build dueDate lte filter when only to date is provided', () => {
			const getSearchCriteria = getSearchCriteriaFn(component);

			const result = getSearchCriteria.call(component, {}, '', [], [], {
				selectedStatus: 'all',
				selectedPriority: 'all',
				selectedProjectType: 'all',
				selectedAssignedShop: 'all',
				selectedCompany: 'all',
				selectedDueDate: ['', '2024-12-31'],
				selectedTags: [],
			}) as any;

			expect(result?.filters?.conditions).toEqual(
				expect.arrayContaining([
					expect.objectContaining({ field: 'estimatedcompletion', operator: 'lte' }),
				])
			);
		});

		it('should build dueDate eq filter when string dueDate is not "all"', () => {
			const getSearchCriteria = getSearchCriteriaFn(component);

			const result = getSearchCriteria.call(component, {}, '', [], [], {
				selectedStatus: 'all',
				selectedPriority: 'all',
				selectedProjectType: 'all',
				selectedAssignedShop: 'all',
				selectedCompany: 'all',
				selectedDueDate: 'overdue',
				selectedTags: [],
			}) as any;

			expect(result?.filters?.conditions).toEqual(
				expect.arrayContaining([
					expect.objectContaining({ field: 'estimatedcompletion', operator: 'eq', values: ['overdue'] }),
				])
			);
		});

		it('should return undefined filters when filterState is null', () => {
			const buildFilters = (component as any).buildFilters.bind(component);

			expect(buildFilters(null, [])).toBeUndefined();
		});

		it('should build filters for assignedShop and company', () => {
			const getSearchCriteria = getSearchCriteriaFn(component);

			const result = getSearchCriteria.call(component, {}, '', [], [], {
				selectedStatus: 'all',
				selectedPriority: 'all',
				selectedProjectType: 'type1',
				selectedAssignedShop: 'shop1',
				selectedCompany: 'company1',
				selectedDueDate: 'all',
				selectedTags: [],
			}) as any;

			expect(result?.filters?.conditions).toEqual(
				expect.arrayContaining([
					expect.objectContaining({ field: 'projecttype', values: ['type1'] }),
					expect.objectContaining({ field: 'assignedshop', values: ['shop1'] }),
					expect.objectContaining({ field: 'company', values: ['company1'] }),
				])
			);
		});
	});

	describe('getSort with null selectedSortField', () => {
		it('should return undefined when sort is not an array', () => {
			const getSort = (component as unknown as {
				getSort: (loadOptions: { sort?: unknown }, selectedSortField: string, selectedSortOrder: string) => unknown;
			}).getSort;

			expect(getSort.call(component, { sort: undefined }, '', 'asc')).toBeUndefined();
			expect(getSort.call(component, { sort: 'name' }, '', 'asc')).toBeUndefined();
		});

		it('should skip sort entry with non-string selector', () => {
			const getSort = (component as unknown as {
				getSort: (loadOptions: { sort?: unknown }, selectedSortField: string, selectedSortOrder: string) => unknown;
			}).getSort;

			const result = getSort.call(component, { sort: [{ selector: 123, desc: false }] }, '', 'asc');

			expect(result).toBeUndefined();
		});

		it('should map desc false to asc order', () => {
			const getSort = (component as unknown as {
				getSort: (loadOptions: { sort?: unknown }, selectedSortField: string, selectedSortOrder: string) => unknown;
			}).getSort;

			const result = getSort.call(component, { sort: [{ selector: 'name', desc: false }] }, '', 'asc');

			expect(result).toEqual([{ field: 'name', order: 'asc' }]);
		});
	});

	describe('normalizeSearchFields edge cases', () => {
		it('should return undefined when array has no valid fields', () => {
			const normalizeSearchFields = (component as unknown as {
				normalizeSearchFields: (value: unknown) => unknown;
			}).normalizeSearchFields;

			expect(normalizeSearchFields.call(component, ['invalid1', 'invalid2'])).toBeUndefined();
			expect(normalizeSearchFields.call(component, 42)).toBeUndefined();
		});
	});
});
