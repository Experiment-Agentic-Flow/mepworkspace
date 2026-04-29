import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectWizardHomeComponent } from './project-wizard-home.component';

describe('ProjectWizardHomeComponent', () => {
	let component: ProjectWizardHomeComponent;
	let fixture: ComponentFixture<ProjectWizardHomeComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [
				ProjectWizardHomeComponent,
				TranslocoTestingModule.forRoot({
					langs: { en: {} },
					translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
				}),
			],
			providers: [provideZoneChangeDetection()],
			schemas: [CUSTOM_ELEMENTS_SCHEMA],
		}).compileComponents();

		fixture = TestBed.createComponent(ProjectWizardHomeComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should emit skipIntegrationsChange when preference changes', () => {
		const emitSpy = jest.spyOn(component.skipIntegrationsChange, 'emit');

		component.form.controls.preference.setValue('skip');

		expect(emitSpy).toHaveBeenCalledWith(true);
	});

	it('should reflect skipIntegrations input in selection', () => {
		fixture.componentRef.setInput('skipIntegrations', true);
		fixture.detectChanges();

		expect(component.isSelected('skip')).toBe(true);
	});
});
