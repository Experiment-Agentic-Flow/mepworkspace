import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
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

	it('should reset form selection when isActive becomes true with a value set', fakeAsync(() => {
		const skipSpy = jest.spyOn(component.skipIntegrationsChange, 'emit');
		const validitySpy = jest.spyOn(component.validityChange, 'emit');

		component.form.controls.preference.setValue('skip');

		fixture.componentRef.setInput('isActive', true);
		TestBed.flushEffects();
		flushMicrotasks();

		expect(component.form.controls.preference.value).toBeNull();
		expect(skipSpy).toHaveBeenCalledWith(false);
		expect(validitySpy).toHaveBeenCalled();
	}));

	it('should not call setValue when form value is already null during resetSelection', fakeAsync(() => {
		const setValueSpy = jest.spyOn(component.form.controls.preference, 'setValue');

		expect(component.form.controls.preference.value).toBeNull();

		fixture.componentRef.setInput('isActive', true);
		TestBed.flushEffects();
		flushMicrotasks();

		expect(setValueSpy).not.toHaveBeenCalled();
	}));

	it('should not update form when skipIntegrations is false and isActive is false', fakeAsync(() => {
		fixture.componentRef.setInput('skipIntegrations', false);
		fixture.componentRef.setInput('isActive', false);
		TestBed.flushEffects();

		expect(component.form.controls.preference.value).toBeNull();
	}));

	it('should not update form when skipIntegrations is true but form already equals skip', fakeAsync(() => {
		component.form.controls.preference.setValue('skip', { emitEvent: false });
		fixture.componentRef.setInput('skipIntegrations', true);
		const setValueSpy = jest.spyOn(component.form.controls.preference, 'setValue');
		TestBed.flushEffects();

		expect(setValueSpy).not.toHaveBeenCalled();
	}));
});
