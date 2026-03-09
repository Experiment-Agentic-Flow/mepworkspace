import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectWizardTagsComponent } from './project-wizard-tags.component';

describe('ProjectWizardTagsComponent', () => {
	let component: ProjectWizardTagsComponent;
	let fixture: ComponentFixture<ProjectWizardTagsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [
				ProjectWizardTagsComponent,
				TranslocoTestingModule.forRoot({
					langs: { en: {} },
					translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
				}),
			],
			providers: [provideZoneChangeDetection()],
			schemas: [CUSTOM_ELEMENTS_SCHEMA],
		}).compileComponents();

		fixture = TestBed.createComponent(ProjectWizardTagsComponent);
		fixture.componentRef.setInput('project', { tags: ['Alpha'] });
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should add a new tag and trim input', () => {
		component.form.controls.tag.setValue('  Beta  ');

		component.addTag();

		expect(component.tags()).toEqual(['Alpha', 'Beta']);
	});

	it('should not add duplicate tags (case-insensitive)', () => {
		component.form.controls.tag.setValue('alpha');

		component.addTag();

		expect(component.tags()).toEqual(['Alpha']);
	});

	it('should remove a tag', () => {
		component.removeTag('Alpha');

		expect(component.tags()).toEqual([]);
	});

	it('should add tag on Enter key', () => {
		component.form.controls.tag.setValue('Gamma');

		component.onTagInputKeydown(new KeyboardEvent('keydown', { key: 'Enter' }));

		expect(component.tags()).toEqual(['Alpha', 'Gamma']);
	});
});
