import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';
import { ProjectEditorSiteAddressComponent } from './project-editor-site-address.component';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';

describe('ProjectEditorSiteAddressComponent', () => {
	let component: ProjectEditorSiteAddressComponent;
	let fixture: ComponentFixture<ProjectEditorSiteAddressComponent>;

	beforeEach(async () => {
		const picklist$ = new BehaviorSubject([]);

		await TestBed.configureTestingModule({
			imports: [
				ProjectEditorSiteAddressComponent,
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

		fixture = TestBed.createComponent(ProjectEditorSiteAddressComponent);
		fixture.componentRef.setInput('project', {});
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
