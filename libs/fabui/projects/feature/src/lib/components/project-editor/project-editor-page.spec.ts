import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { ProjectEditorPageComponent } from './project-editor-page.component';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { ProjectEditorComponent } from './project-editor/project-editor.component';
import { ProjectEditorMenuComponent } from './project-editor-menu/project-editor-menu.component';

describe('ProjectEditorPageComponent', () => {
	let component: ProjectEditorPageComponent;
	let fixture: ComponentFixture<ProjectEditorPageComponent>;

	beforeEach(async () => {
		const paramMap$ = new BehaviorSubject(convertToParamMap({ projectId: 'proj-1' }));
		const queryParamMap$ = new BehaviorSubject(convertToParamMap({}));
		const picklist$ = new BehaviorSubject([]);

		await TestBed.configureTestingModule({
			imports: [
				ProjectEditorPageComponent,
				RouterTestingModule,
				TranslocoTestingModule.forRoot({
					langs: { en: {} },
					translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
				}),
			],
			providers: [
				{
					provide: ActivatedRoute,
					useValue: {
						paramMap: paramMap$.asObservable(),
						queryParamMap: queryParamMap$.asObservable(),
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
						selectedProject$: of({ id: 'proj-1' }),
						updateProjectSuccess$: of(null),
						deleteProjectSuccess$: of(null),
					},
				},
				{
					provide: PickListFacade,
					useValue: {
						getPickList: jest.fn(),
						picklist$: picklist$.asObservable(),
					},
				},
			],
			schemas: [NO_ERRORS_SCHEMA],
		}).compileComponents();

		TestBed.overrideComponent(ProjectEditorComponent, {
			set: { schemas: [NO_ERRORS_SCHEMA] },
		});
		TestBed.overrideComponent(ProjectEditorMenuComponent, {
			set: { schemas: [NO_ERRORS_SCHEMA] },
		});

		fixture = TestBed.createComponent(ProjectEditorPageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
