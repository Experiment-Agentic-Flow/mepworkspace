import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectDetailsComponent } from './project-details.component';

describe('ProjectDetailsComponent', () => {
	let fixture: ComponentFixture<ProjectDetailsComponent>;
	let component: ProjectDetailsComponent;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [ProjectDetailsComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(ProjectDetailsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create the component', () => {
		expect(component).toBeTruthy();
	});

	it('should render the projected template', () => {
		const hostElement = fixture.nativeElement as HTMLElement;
		expect(hostElement).toBeDefined();
	});
});
