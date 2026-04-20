import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { ProjectWizardPageComponent } from './project-wizard-page.component';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { ProjectWizardComponent } from './project-wizard/project-wizard.component';

describe('ProjectWizardPageComponent', () => {
	let component: ProjectWizardPageComponent;
	let fixture: ComponentFixture<ProjectWizardPageComponent>;

	beforeEach(async () => {
		const picklist$ = new BehaviorSubject([]);
		const queryParamMap$ = new BehaviorSubject(convertToParamMap({}));

		await TestBed.configureTestingModule({
			imports: [
				ProjectWizardPageComponent,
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
						createProjectSuccess$: of(null),
						updateProjectSuccess$: of(null),
						createProject: jest.fn(),
						updateProject: jest.fn(),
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

		TestBed.overrideComponent(ProjectWizardPageComponent, {
			set: { schemas: [NO_ERRORS_SCHEMA] },
		});
		TestBed.overrideComponent(ProjectWizardComponent, {
			set: { schemas: [NO_ERRORS_SCHEMA] },
		});

		fixture = TestBed.createComponent(ProjectWizardPageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
