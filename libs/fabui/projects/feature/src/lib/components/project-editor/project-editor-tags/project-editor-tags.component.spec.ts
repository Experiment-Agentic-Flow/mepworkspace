import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { ProjectEditorTagsComponent } from './project-editor-tags.component';
import { TagsFacade } from '@hcworkspace/fabui/shared/tags/data-access';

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
			providers: [
				{
					provide: TagsFacade,
					useValue: {
						tags$: of([]),
						loading$: of(false),
						error$: of(null),
						getTags: jest.fn(),
					},
				},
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
