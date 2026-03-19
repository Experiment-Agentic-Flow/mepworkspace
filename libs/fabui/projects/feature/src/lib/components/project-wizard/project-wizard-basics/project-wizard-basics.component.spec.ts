import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';
import { ProjectWizardBasicsComponent } from './project-wizard-basics.component';
import { ProjectStatus } from '@hcworkspace/fabui/projects/model';
import { PickListItem } from '@hcworkspace/fabui/shared/picklist/model';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';

describe('ProjectWizardBasicsComponent', () => {
	let component: ProjectWizardBasicsComponent;
	let fixture: ComponentFixture<ProjectWizardBasicsComponent>;

	beforeEach(async () => {
		const picklist$ = new BehaviorSubject([]);

		await TestBed.configureTestingModule({
			imports: [
				ProjectWizardBasicsComponent,
				TranslocoTestingModule.forRoot({
					langs: { en: {} },
					translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
				}),
			],
			providers: [
				provideZoneChangeDetection(),
				{
					provide: PickListFacade,
					useValue: {
						getPickList: jest.fn(),
						picklist$: picklist$.asObservable(),
					},
				},
			],
			schemas: [CUSTOM_ELEMENTS_SCHEMA],
		}).compileComponents();

		fixture = TestBed.createComponent(ProjectWizardBasicsComponent);
		fixture.componentRef.setInput('project', {});
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should compose project number from prefix, sequence, and suffix', () => {
		component.form.controls.prefix.setValue('ab');
		component.form.controls.sequence.setValue('12');
		component.form.controls.suffix.setValue('cd');

		expect(component.form.controls.number.value).toBe('AB-12-CD');
	});

	it('should clear projectPhoto for non-image files', () => {
		const file = new File(['data'], 'notes.txt', { type: 'text/plain' });
		const fileList = {
			0: file,
			length: 1,
			item: (index: number) => (index === 0 ? file : null),
		} as unknown as FileList;

		component.form.controls.projectPhoto.setValue('existing');
		component.onPhotoChange({ detail: fileList } as CustomEvent<FileList>);

		expect(component.form.controls.projectPhoto.value).toBeNull();
	});

	it('should clear projectPhoto on preview click', () => {
		component.form.controls.projectPhoto.setValue('data:image/png;base64,abc');

		component.onPhotoPreviewClick();

		expect(component.form.controls.projectPhoto.value).toBeNull();
	});

	it('should use status fallback options when picklists are empty', () => {
		const options = component.statusOptions();

		expect(options.length).toBe(component.statuses.length);
		expect(options[0].value).toBe(component.statuses[0]);
		expect(component.statuses).toContain(options[options.length - 1].value as ProjectStatus);
	});

	it('should use picklist items when provided', () => {
		const items: PickListItem[] = [{ value: 'Custom' } as PickListItem];
		component.picklists.set({ status: items });

		expect(component.statusOptions()).toEqual(items);
	});

	it('should normalize color changes', () => {
		component.onColorChange('  #fff  ');
		expect(component.form.controls.color.value).toBe('#fff');

		component.onColorChange('   ');
		expect(component.form.controls.color.value).toBeNull();
	});

	it('should normalize color input events', () => {
		component.onColorInput({ target: { value: ' #abc ' } } as Event);
		expect(component.form.controls.color.value).toBe('#abc');

		component.onColorInput({ target: { value: '  ' } } as Event);
		expect(component.form.controls.color.value).toBeNull();
	});

	it('should clear projectPhoto when no file is provided', () => {
		const fileList = { length: 0, item: () => null } as unknown as FileList;
		component.form.controls.projectPhoto.setValue('existing');

		component.onPhotoChange({ detail: fileList } as CustomEvent<FileList>);

		expect(component.form.controls.projectPhoto.value).toBeNull();
	});

	it('should emit mapped dates and project number on value change', () => {
		const emitSpy = jest.spyOn(component.valueChange, 'emit');

		component.form.patchValue({
			name: 'Project A',
			description: 'Desc',
			projectType: 'Type',
			materialType: 'Steel',
			prefix: 'ab',
			sequence: '12',
			startDate: '2024-02-10',
			estimatedCompletion: '2024-03-01',
		});

		const lastCall = emitSpy.mock.calls[emitSpy.mock.calls.length - 1]?.[0];
		expect(lastCall?.number).toBe('AB-12');
		expect(lastCall?.startDate).toMatch(/^\d{4}-\d{2}-\d{2}T/);
		expect(lastCall?.estimatedCompletion).toMatch(/^\d{4}-\d{2}-\d{2}T/);
	});
});
