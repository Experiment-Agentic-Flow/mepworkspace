import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { ProjectEditorComponent } from './project-editor.component';
import { ProjectEditorMenuComponent } from '../project-editor-menu/project-editor-menu.component';
import { ProjectEditorIntegrationsComponent } from '../project-editor-integrations/project-editor-integrations.component';
import { ProjectWizardIntegrationsComponent } from '../../project-wizard/project-wizard-integrations/project-wizard-integrations.component';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project } from '@hcworkspace/fabui/projects/model';
import { Router } from '@angular/router';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';

describe('ProjectEditorComponent', () => {
	let component: ProjectEditorComponent;
	let fixture: ComponentFixture<ProjectEditorComponent>;
	let router: Router;
	let paramMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
	let queryParamMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
	let updateProjectSuccess$: Subject<{ project: Project | null }>;
	let deleteProjectSuccess$: Subject<{ id: string | null }>;

	beforeEach(async () => {
		paramMap$ = new BehaviorSubject(convertToParamMap({ projectId: 'proj-1' }));
		queryParamMap$ = new BehaviorSubject(convertToParamMap({}));
		updateProjectSuccess$ = new Subject<{ project: Project | null }>();
		deleteProjectSuccess$ = new Subject<{ id: string | null }>();
		const picklist$ = new BehaviorSubject([]);

		await TestBed.configureTestingModule({
			imports: [
				ProjectEditorComponent,
				RouterTestingModule,
				TranslocoTestingModule.forRoot({
					langs: { en: {}, 'projects/en': {} },
					translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
				}),
			],
			providers: [
				provideZoneChangeDetection(),
				{
					provide: ActivatedRoute,
					useValue: {
						paramMap: paramMap$.asObservable(),
						queryParamMap: queryParamMap$.asObservable(),
					},
				},
				{
					provide: PickListFacade,
					useValue: {
						getPickList: jest.fn(),
						picklist$: picklist$.asObservable(),
					},
				},
				{
					provide: ProjectsFacade,
					useValue: {
						getProjectById: jest.fn(),
						updateProject: jest.fn(),
						deleteProject: jest.fn(),
						selectedProjectLoading$: of(false),
						loading$: of(false),
						error$: of(null),
						selectedProject$: of({ id: 'proj-1' } as Project),
						updateProjectSuccess$: updateProjectSuccess$.asObservable(),
						deleteProjectSuccess$: deleteProjectSuccess$.asObservable(),
					},
				},
			],
			schemas: [NO_ERRORS_SCHEMA],
		});

		TestBed.overrideComponent(ProjectEditorComponent, {
			set: {
				providers: [
					{
						provide: TRANSLOCO_SCOPE,
						useValue: {
							scope: 'projects',
							loader: { en: () => Promise.resolve({}) },
						},
						multi: true,
					},
				],
				schemas: [NO_ERRORS_SCHEMA],
			},
		});
		TestBed.overrideComponent(ProjectEditorMenuComponent, {
			set: { schemas: [NO_ERRORS_SCHEMA] },
		});
		TestBed.overrideComponent(ProjectEditorIntegrationsComponent, {
			set: { schemas: [NO_ERRORS_SCHEMA] },
		});
		TestBed.overrideComponent(ProjectWizardIntegrationsComponent, {
			set: { schemas: [NO_ERRORS_SCHEMA] },
		});

		await TestBed.compileComponents();

		fixture = TestBed.createComponent(ProjectEditorComponent);
		component = fixture.componentInstance;
		router = TestBed.inject(Router);
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should set active tab from query params', () => {
		queryParamMap$.next(convertToParamMap({ tab: 'tags' }));

		expect(component.activeTab()).toBe('tags');
	});

	it('should sync active tab to URL', fakeAsync(() => {
		const navigateSpy = jest.spyOn(router, 'navigate');

		flushMicrotasks();
		TestBed.flushEffects();

		component.onTabChange('integrations');
		TestBed.flushEffects();

		expect(navigateSpy).toHaveBeenCalledWith(
			[],
			expect.objectContaining({
				queryParams: expect.objectContaining({ tab: 'integrations' }),
				queryParamsHandling: 'merge',
				replaceUrl: true,
			})
		);
	}));

	it('should call updateProject when saving', () => {
		const facade = TestBed.inject(ProjectsFacade) as unknown as {
			updateProject: jest.Mock;
		};

		component.projectId.set('proj-1');
		component.tabValidity.set({ basics: true, siteAddress: true, integrations: true, tags: true });

		component.saveProject();

		expect(facade.updateProject).toHaveBeenCalledWith(
			'proj-1',
			expect.any(Object),
			'projects.project-update'
		);
	});
});
