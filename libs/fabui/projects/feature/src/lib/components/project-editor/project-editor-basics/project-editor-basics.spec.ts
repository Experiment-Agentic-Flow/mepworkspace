import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';
import { ProjectEditorBasicsComponent } from './project-editor-basics.component';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';

describe('ProjectEditorBasicsComponent', () => {
	let component: ProjectEditorBasicsComponent;
	let fixture: ComponentFixture<ProjectEditorBasicsComponent>;

	beforeEach(async () => {
		const picklist$ = new BehaviorSubject([]);

		await TestBed.configureTestingModule({
			imports: [
				ProjectEditorBasicsComponent,
				TranslocoTestingModule.forRoot({
					langs: { en: {} },
					translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
				}),
			],
			providers: [
				{
					provide: PickListFacade,
					useValue: {
						getPickList: jest.fn(),
						picklist$: picklist$.asObservable(),
					},
				},
			],
		}).compileComponents();

		fixture = TestBed.createComponent(ProjectEditorBasicsComponent);
		fixture.componentRef.setInput('project', {});
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
