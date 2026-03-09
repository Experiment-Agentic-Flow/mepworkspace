import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectEditorTagsComponent } from './project-editor-tags.component';

describe('ProjectEditorTagsComponent', () => {
	let component: ProjectEditorTagsComponent;
	let fixture: ComponentFixture<ProjectEditorTagsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [
				ProjectEditorTagsComponent,
				TranslocoTestingModule.forRoot({
					langs: { en: {} },
					translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
				}),
			],
		}).compileComponents();

		fixture = TestBed.createComponent(ProjectEditorTagsComponent);
		fixture.componentRef.setInput('project', {});
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
