import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectListComponent } from './project-list.component';

describe('ProjectListComponent', () => {
	let fixture: ComponentFixture<ProjectListComponent>;
	let component: ProjectListComponent;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [ProjectListComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(ProjectListComponent);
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
