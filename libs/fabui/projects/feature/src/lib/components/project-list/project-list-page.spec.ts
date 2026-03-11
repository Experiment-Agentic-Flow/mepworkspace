import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { ProjectListPageComponent } from './project-list-page.component';
import { Router } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { ProjectListStatsComponent } from './project-list-stats/project-list-stats.component';
import { ProjectListControlsComponent } from './project-list-controls/project-list-controls.component';

describe('ProjectListPageComponent', () => {
	let component: ProjectListPageComponent;
	let fixture: ComponentFixture<ProjectListPageComponent>;
	let queryParamMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
	let router: Router;

	beforeEach(async () => {
		queryParamMap$ = new BehaviorSubject(convertToParamMap({}));

		await TestBed.configureTestingModule({
			imports: [
				ProjectListPageComponent,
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
			],
			schemas: [NO_ERRORS_SCHEMA],
		});

		TestBed.overrideComponent(ProjectListPageComponent, {
			set: { providers: [], schemas: [NO_ERRORS_SCHEMA] },
		});
		TestBed.overrideComponent(ProjectListStatsComponent, {
			set: { schemas: [NO_ERRORS_SCHEMA] },
		});
		TestBed.overrideComponent(ProjectListControlsComponent, {
			set: { schemas: [NO_ERRORS_SCHEMA] },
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
});
