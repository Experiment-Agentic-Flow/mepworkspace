import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { ProjectWizardComponent } from './project-wizard.component';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project } from '@hcworkspace/fabui/projects/model';

describe('ProjectWizardComponent', () => {
	let component: ProjectWizardComponent;
	let fixture: ComponentFixture<ProjectWizardComponent>;
	let createProjectSuccess$: Subject<{ project: Project | null }>;
	let updateProjectSuccess$: Subject<void>;
	let projectsFacade: { createProject: jest.Mock; updateProject: jest.Mock };
	let queryParamMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;

	beforeEach(async () => {
		createProjectSuccess$ = new Subject<{ project: Project | null }>();
		updateProjectSuccess$ = new Subject<void>();
		queryParamMap$ = new BehaviorSubject(convertToParamMap({}));

		await TestBed.configureTestingModule({
			imports: [
				ProjectWizardComponent,
				RouterTestingModule,
				TranslocoTestingModule.forRoot({
					langs: { en: {} },
					translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
				}),
			],
			providers: [
				provideZoneChangeDetection(),
				{
					provide: ActivatedRoute,
					useValue: {
						queryParamMap: queryParamMap$.asObservable(),
						snapshot: {
							queryParamMap: convertToParamMap({}),
						},
					},
				},
				{
					provide: ProjectsFacade,
					useValue: {
						loading$: of(false),
						error$: of(null),
						createProjectSuccess$: createProjectSuccess$.asObservable(),
						updateProjectSuccess$: updateProjectSuccess$.asObservable(),
						createProject: jest.fn(),
						updateProject: jest.fn(),
					},
				},
			],
			schemas: [NO_ERRORS_SCHEMA],
		}).compileComponents();

		TestBed.overrideComponent(ProjectWizardComponent, {
			set: { schemas: [NO_ERRORS_SCHEMA] },
		});

		fixture = TestBed.createComponent(ProjectWizardComponent);
		component = fixture.componentInstance;
		projectsFacade = TestBed.inject(ProjectsFacade) as { createProject: jest.Mock; updateProject: jest.Mock };
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should advance when integrations are skipped', () => {
		component.stepValidity.update((state) => ({ ...state, home: true }));
		component.currentStepIndex.set(1);

		component.onSkipIntegrationsChange(true);

		expect(component.skipIntegrations()).toBe(true);
		expect(component.currentStepIndex()).toBe(2);
	});

	it('should mark creation steps complete on create success', () => {
		createProjectSuccess$.next({ project: { id: '1', tags: ['tag-a'] } as Project });

		expect(component.projectCreated()).toBe(true);
		expect(component.stepValidity().home).toBe(true);
		expect(component.stepValidity().integrations).toBe(true);
		expect(component.stepValidity().basics).toBe(true);
		expect(component.currentStepIndex()).toBe(3);
	});

	it('should not advance when current step is invalid', () => {
		component.stepValidity.set({
			home: false,
			integrations: false,
			basics: false,
			tags: false,
			location: false,
		});
		component.currentStepIndex.set(0);

		component.next();

		expect(component.currentStepIndex()).toBe(0);
		expect(projectsFacade.createProject).not.toHaveBeenCalled();
		expect(projectsFacade.updateProject).not.toHaveBeenCalled();
	});

	it('should submit create when advancing from basics without a project', () => {
		component.currentStepIndex.set(2);
		component.stepValidity.update((state) => ({ ...state, basics: true }));

		component.next();

		expect(projectsFacade.createProject).toHaveBeenCalledTimes(1);
		expect(projectsFacade.updateProject).not.toHaveBeenCalled();
		expect(component.currentStepIndex()).toBe(2);
	});

	it('should submit update and advance when project is created', () => {
		createProjectSuccess$.next({ project: { id: '1', tags: [] } as Project });
		component.currentStepIndex.set(3);
		component.stepValidity.update((state) => ({ ...state, tags: true }));
		component.draft.update((current) => ({ ...current, id: '1' }));

		component.next();

		expect(projectsFacade.updateProject).toHaveBeenCalledWith(
			'1',
			expect.any(Object),
			'projects.project-update'
		);
		expect(component.currentStepIndex()).toBe(3);

		updateProjectSuccess$.next();

		expect(component.currentStepIndex()).toBe(4);
	});

	it('should not submit when loading', () => {
		component.loading.set(true);
		component.stepValidity.set({
			home: true,
			integrations: true,
			basics: true,
			tags: true,
			location: true,
		});

		component.submit();

		expect(projectsFacade.createProject).not.toHaveBeenCalled();
		expect(projectsFacade.updateProject).not.toHaveBeenCalled();
	});

	it('should reset wizard to defaults and mark home valid', () => {
		component.skipIntegrations.set(true);
		component.projectCreated.set(true);
		component.currentStepIndex.set(3);

		component.resetWizard();

		expect(component.currentStepIndex()).toBe(0);
		expect(component.skipIntegrations()).toBe(false);
		expect(component.projectCreated()).toBe(false);
		expect(component.stepValidity().home).toBe(true);
		expect(component.furthestEnabledIndex()).toBe(1);
	});

	it('should disable creation steps after project is created', () => {
		createProjectSuccess$.next({ project: { id: '1', tags: [] } as Project });

		expect(component.isStepDisabled('home')).toBe(true);
		expect(component.isStepDisabled('integrations')).toBe(true);
		expect(component.isStepDisabled('basics')).toBe(false);
	});
});
