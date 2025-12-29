import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';

import { ProjectsComponent } from './projects.component';

describe('ProjectsComponent', () => {
	let fixture: ComponentFixture<ProjectsComponent>;
	let component: ProjectsComponent;
	let routerMock: jest.Mocked<Pick<Router, 'navigate'>>;
	let paramsSubject: BehaviorSubject<Params>;
	let activatedRouteMock: ActivatedRoute;

	beforeEach(async () => {
		routerMock = {
			navigate: jest.fn().mockResolvedValue(true),
		};

		paramsSubject = new BehaviorSubject<Params>({});
		activatedRouteMock = {
			params: paramsSubject.asObservable(),
		} as ActivatedRoute;

		await TestBed.configureTestingModule({
			imports: [ProjectsComponent],
			providers: [
				{ provide: Router, useValue: routerMock },
				{ provide: ActivatedRoute, useValue: activatedRouteMock },
				{ provide: TranslocoService, useValue: { translate: jest.fn() } },
			],
		}).compileComponents();

		fixture = TestBed.createComponent(ProjectsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	it('should expose null when no projectId route param is present', () => {
		component['handleRouteParams']({});

		expect(component['selectedProjectId']()).toBeNull();
	});

	it('should update selectedProjectId when projectId route param changes', () => {
		component['handleRouteParams']({ projectId: 'alpha' });

		expect(component['selectedProjectId']()).toBe('alpha');
	});

	it('should clear the selection when the projectId param is not a string', () => {
		component['handleRouteParams']({ projectId: 123 } as Params);

		expect(component['selectedProjectId']()).toBeNull();
	});

	it('should clear the selection when params are missing', () => {
		component['handleRouteParams'](undefined as unknown as Params);

		expect(component['selectedProjectId']()).toBeNull();
	});

	it('should navigate to the project route when a project is selected', () => {
		component['selectProject']('project-1');

		expect(routerMock.navigate).toHaveBeenCalledWith(['project-1'], {
			relativeTo: activatedRouteMock,
			queryParamsHandling: 'preserve',
		});
	});

	it('should navigate to the overview when clearing the selection', () => {
		component['selectProject'](null);

		expect(routerMock.navigate).toHaveBeenCalledWith(['../'], {
			relativeTo: activatedRouteMock,
			queryParamsHandling: 'preserve',
		});
	});

	it('should navigate to the overview via navigateToOverview helper', () => {
		component.navigateToOverview();

		expect(routerMock.navigate).toHaveBeenCalledWith(['../'], {
			relativeTo: activatedRouteMock,
			queryParamsHandling: 'preserve',
		});
	});
});
