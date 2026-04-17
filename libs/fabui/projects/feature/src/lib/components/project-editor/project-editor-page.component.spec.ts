import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { ProjectEditorPageComponent } from './project-editor-page.component';
import { ProjectEditorComponent } from './project-editor/project-editor.component';

@Component({
	selector: 'fabui-project-editor',
	standalone: true,
	template: '',
})
class MockProjectEditorComponent {}

describe('ProjectEditorPageComponent', () => {
	let component: ProjectEditorPageComponent;
	let fixture: ComponentFixture<ProjectEditorPageComponent>;

	beforeEach(async () => {
		TestBed.overrideComponent(ProjectEditorPageComponent, {
			remove: { imports: [ProjectEditorComponent] },
			add: { imports: [MockProjectEditorComponent] },
		});

		await TestBed.configureTestingModule({
			imports: [ProjectEditorPageComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(ProjectEditorPageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should render the page layout container', () => {
		const layout = fixture.debugElement.query(By.css('.project-editor__layout-container'));

		expect(layout).toBeTruthy();
	});

	it('should render the project editor child component', () => {
		const editor = fixture.debugElement.query(By.css('fabui-project-editor'));

		expect(editor).toBeTruthy();
	});
});
