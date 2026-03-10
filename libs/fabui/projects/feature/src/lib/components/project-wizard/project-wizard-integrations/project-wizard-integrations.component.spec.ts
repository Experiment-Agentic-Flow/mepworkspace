import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectWizardIntegrationsComponent } from './project-wizard-integrations.component';

describe('ProjectWizardIntegrationsComponent', () => {
	let component: ProjectWizardIntegrationsComponent;
	let fixture: ComponentFixture<ProjectWizardIntegrationsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [
				ProjectWizardIntegrationsComponent,
				TranslocoTestingModule.forRoot({
					langs: { en: {} },
					translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
				}),
			],
			providers: [provideZoneChangeDetection()],
			schemas: [CUSTOM_ELEMENTS_SCHEMA],
		}).compileComponents();

		TestBed.overrideComponent(ProjectWizardIntegrationsComponent, {
			set: { schemas: [NO_ERRORS_SCHEMA] },
		});

		fixture = TestBed.createComponent(ProjectWizardIntegrationsComponent);
		fixture.componentRef.setInput('project', {});
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should require Trimble Connect workspace when linking', () => {
		const event = { detail: { target: { checked: true } } } as CustomEvent<InputEvent>;

		component.onTrimbleConnectModeChange('link', event);

		const control = component.form.controls.trimbleConnectLinkedWorkspaceId;
		control.setValue(null);
		control.updateValueAndValidity();

		expect(control.hasError('required')).toBe(true);
	});

	it('should require ProjectSight portfolio when creating', () => {
		const event = { detail: { target: { checked: true } } } as CustomEvent<InputEvent>;

		component.onProjectSightModeChange('create', event);

		const control = component.form.controls.projectSightPortfolio;
		control.setValue(null);
		control.updateValueAndValidity();

		expect(control.hasError('required')).toBe(true);
	});

	it('should ignore mode changes when unchecked', () => {
		const input = document.createElement('input');
		input.checked = false;
		const event = { detail: { target: input } } as CustomEvent<InputEvent>;

		component.form.controls.trimbleConnectMode.setValue('create');
		component.onTrimbleConnectModeChange('link', event);

		expect(component.form.controls.trimbleConnectMode.value).toBe('create');
	});

	it('should keep existing workspace when select event has no value', () => {
		const event = { detail: { target: {} } } as CustomEvent<InputEvent>;

		component.form.controls.trimbleConnectLinkedWorkspaceId.setValue('tc-workspace-100');
		component.onTrimbleConnectLinkedWorkspaceChange(event);

		expect(component.form.controls.trimbleConnectLinkedWorkspaceId.value).toBe('tc-workspace-100');
	});

	it('should build select options with placeholder', () => {
		const options = component.buildSelectOptions('Choose', [
			{ id: 'alpha', displayName: 'Alpha' },
			{ id: 'beta', displayName: 'Beta' },
		]);

		expect(options[0]).toEqual({ label: 'Choose', value: '' });
		expect(options[1]).toEqual({ label: 'Alpha', value: 'alpha' });
		expect(options[2]).toEqual({ label: 'Beta', value: 'beta' });
	});

	it('should require linked project when ProjectSight is linked', () => {
		const event = { detail: { target: { checked: true } } } as CustomEvent<InputEvent>;

		component.onProjectSightModeChange('link', event);

		const linkedControl = component.form.controls.projectSightLinkedProjectId;
		linkedControl.setValue(null);
		linkedControl.updateValueAndValidity();
		const portfolioControl = component.form.controls.projectSightPortfolio;
		portfolioControl.setValue(null);
		portfolioControl.updateValueAndValidity();

		expect(linkedControl.hasError('required')).toBe(true);
		expect(portfolioControl.hasError('required')).toBe(false);
	});
});
