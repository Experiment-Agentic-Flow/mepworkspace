import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectListControlsComponent } from './project-list-controls.component';

describe('ProjectListControlsComponent', () => {
	let component: ProjectListControlsComponent;
	let fixture: ComponentFixture<ProjectListControlsComponent>;

	beforeEach(async () => {
		jest.resetAllMocks();
		await TestBed.configureTestingModule({
			imports: [
				ProjectListControlsComponent,
				RouterTestingModule,
				TranslocoTestingModule.forRoot({
					langs: { en: {} },
					translocoConfig: {
						availableLangs: ['en'],
						defaultLang: 'en',
					},
				}),
			],
			providers: [provideZoneChangeDetection()],
			schemas: [CUSTOM_ELEMENTS_SCHEMA],
		}).compileComponents();

		TestBed.overrideComponent(ProjectListControlsComponent, {
			set: { schemas: [NO_ERRORS_SCHEMA] },
		});

		fixture = TestBed.createComponent(ProjectListControlsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should emit parsed tags from a comma-separated string', () => {
		const emitSpy = jest.spyOn(component.searchTagsChange, 'emit');

		component.onSearchTagsChange('  alpha, , beta , gamma  ');

		expect(emitSpy).toHaveBeenCalledWith(['alpha', 'beta', 'gamma']);
	});

	it('should emit parsed tags from a string array', () => {
		const emitSpy = jest.spyOn(component.searchTagsChange, 'emit');

		component.onSearchTagsChange([' one ', 'two', '', '  ', 'three']);

		expect(emitSpy).toHaveBeenCalledWith(['one', 'two', 'three']);
	});

	it('should fall back to default search fields when invalid', () => {
		const emitSpy = jest.spyOn(component.searchFieldsChange, 'emit');

		component.onSearchFieldsChange(['unknown']);

		expect(emitSpy).toHaveBeenCalledWith(['name', 'number']);
	});

	it('should emit sort field changes when valid', () => {
		const emitSpy = jest.spyOn(component.sortFieldChange, 'emit');

		component.onSortFieldChange('name');

		expect(emitSpy).toHaveBeenCalledWith('name');
	});

	it('should ignore invalid sort field changes', () => {
		const emitSpy = jest.spyOn(component.sortFieldChange, 'emit');

		component.onSortFieldChange('invalid-field');

		expect(emitSpy).not.toHaveBeenCalled();
	});

	it('should parse search fields from string input', () => {
		const emitSpy = jest.spyOn(component.searchFieldsChange, 'emit');

		component.onSearchFieldsChange('name, invalid, number');

		expect(emitSpy).toHaveBeenCalledWith(['name', 'number']);
	});

	it('should default search fields when select target is missing', () => {
		const emitSpy = jest.spyOn(component.searchFieldsChange, 'emit');
		const event = { target: null } as unknown as Event;

		component.onSearchFieldsSelectChange(event);

		expect(emitSpy).toHaveBeenCalledWith(['name', 'number']);
	});

	it('should emit sort order changes when valid', () => {
		const emitSpy = jest.spyOn(component.sortOrderChange, 'emit');

		component.onSortOrderChange('desc');

		expect(emitSpy).toHaveBeenCalledWith('desc');
	});

	it('should ignore invalid sort order changes', () => {
		const emitSpy = jest.spyOn(component.sortOrderChange, 'emit');

		component.onSortOrderChange('invalid');

		expect(emitSpy).not.toHaveBeenCalled();
	});

	it('should emit view mode and action outputs', () => {
		const viewSpy = jest.spyOn(component.viewModeChange, 'emit');
		const clearSpy = jest.spyOn(component.clearRequested, 'emit');
		const refreshSpy = jest.spyOn(component.refreshRequested, 'emit');

		component.onViewModeChange('list');
		component.onClear();
		component.onRefresh();

		expect(viewSpy).toHaveBeenCalledWith('list');
		expect(clearSpy).toHaveBeenCalled();
		expect(refreshSpy).toHaveBeenCalled();
	});

	it('should emit empty tags when value is neither string nor array', () => {
		const emitSpy = jest.spyOn(component.searchTagsChange, 'emit');

		component.onSearchTagsChange(42 as unknown as string);

		expect(emitSpy).toHaveBeenCalledWith([]);
	});

	it('should emit search term changes', () => {
		const emitSpy = jest.spyOn(component.searchTermChange, 'emit');

		component.onSearchTermChange('hello');

		expect(emitSpy).toHaveBeenCalledWith('hello');
	});

	it('should handle onSearchFieldsSelectChange with a real select element', () => {
		const emitSpy = jest.spyOn(component.searchFieldsChange, 'emit');

		const option = document.createElement('option');
		option.value = 'name';
		const select = document.createElement('select');
		select.appendChild(option);
		option.selected = true;

		const event = { target: select } as unknown as Event;
		component.onSearchFieldsSelectChange(event);

		expect(emitSpy).toHaveBeenCalledWith(['name']);
	});

	it('should emit filtered search fields when array contains valid entries', () => {
		const emitSpy = jest.spyOn(component.searchFieldsChange, 'emit');

		component.onSearchFieldsChange(['name', 'invalid']);

		expect(emitSpy).toHaveBeenCalledWith(['name']);
	});

	it('should compute sort options when sort order is desc', () => {
		fixture.componentRef.setInput('sortOrder', 'desc');
		fixture.detectChanges();

		const options = component.sortOptions();
		expect(options.length).toBeGreaterThan(0);
		expect(options[0].label).toContain(component.sortFieldLabels[options[0].value]);
	});
	
  it('should emit general contractor sort field changes when valid', () => {
		const emitSpy = jest.spyOn(component.sortFieldChange, 'emit');

		component.onSortFieldChange('generalcontractor.name');

		expect(emitSpy).toHaveBeenCalledWith('generalcontractor.name');
	});

});

