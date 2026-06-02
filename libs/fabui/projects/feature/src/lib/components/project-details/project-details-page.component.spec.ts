import { Component, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project } from '@hcworkspace/fabui/projects/model';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { ProjectDetailsPageComponent } from './project-details-page.component';
import { ProjectDetailsComponent } from './project-details/project-details.component';

@Component({
  selector: 'fabui-project-details',
  standalone: true,
  template: '',
})
class MockProjectDetailsComponent {}

describe('ProjectDetailsPageComponent', () => {
  let component: ProjectDetailsPageComponent;
  let fixture: ComponentFixture<ProjectDetailsPageComponent>;
  let paramMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let queryParamMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let loading$: BehaviorSubject<boolean>;
  let error$: BehaviorSubject<unknown>;
  let selectedProject$: BehaviorSubject<Project | null>;
  let projectsFacade: { getProjectById: jest.Mock };
  let workPackagesFacade: {
    getWorkPackagesByProject: jest.Mock;
    selectTotalWorkPackagesForProject: jest.Mock;
    selectCompletedWorkPackagesForProject: jest.Mock;
    selectInProgressWorkPackagesForProject: jest.Mock;
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    paramMap$ = new BehaviorSubject(convertToParamMap({}));
    queryParamMap$ = new BehaviorSubject(convertToParamMap({}));
    loading$ = new BehaviorSubject<boolean>(false);
    error$ = new BehaviorSubject<unknown>(null);
    selectedProject$ = new BehaviorSubject<Project | null>(null);

    workPackagesFacade = {
      getWorkPackagesByProject: jest.fn(),
      selectTotalWorkPackagesForProject: jest.fn().mockReturnValue(EMPTY),
      selectCompletedWorkPackagesForProject: jest.fn().mockReturnValue(EMPTY),
      selectInProgressWorkPackagesForProject: jest.fn().mockReturnValue(EMPTY),
    };

    TestBed.overrideComponent(ProjectDetailsPageComponent, {
      remove: { imports: [ProjectDetailsComponent] },
      add: { imports: [MockProjectDetailsComponent] },
    });

    await TestBed.configureTestingModule({
      imports: [ProjectDetailsPageComponent, RouterTestingModule],
      providers: [
        provideZoneChangeDetection(),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: paramMap$.asObservable(),
            queryParamMap: queryParamMap$.asObservable(),
            snapshot: {
              paramMap: convertToParamMap({}),
              queryParamMap: convertToParamMap({}),
            },
          },
        },
        {
          provide: ProjectsFacade,
          useValue: {
            getProjectById: jest.fn(),
            selectedProjectLoading$: loading$.asObservable(),
            error$: error$.asObservable(),
            selectedProject$: selectedProject$.asObservable(),
          },
        },
        { provide: WorkPackagesFacade, useValue: workPackagesFacade },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    projectsFacade = TestBed.inject(ProjectsFacade) as unknown as { getProjectById: jest.Mock };
    fixture = TestBed.createComponent(ProjectDetailsPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the page layout container', () => {
    const layout = fixture.debugElement.query(By.css('.project-details__layout-container'));

    expect(layout).toBeTruthy();
  });

  it('should render the project details child component', () => {
    const details = fixture.debugElement.query(By.css('fabui-project-details'));

    expect(details).toBeTruthy();
  });

  it('should request project by id when route projectId changes', () => {
    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));

    expect(component.projectId()).toBe('project-1');
    expect(projectsFacade.getProjectById).toHaveBeenCalledWith('project-1', 'project-details');
  });

  it('should not request project when route projectId is missing or unchanged', () => {
    paramMap$.next(convertToParamMap({}));
    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));
    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));

    expect(projectsFacade.getProjectById).toHaveBeenCalledTimes(1);
  });

  it('should update returnUrl when query param changes', () => {
    queryParamMap$.next(convertToParamMap({ returnUrl: '/projects/abc' }));

    expect(component.returnUrl()).toBe('/projects/abc');
  });

  it('should mirror loading and normalize error from facade streams', () => {
    loading$.next(true);
    error$.next({ message: 'boom' });

    expect(component.loading()).toBe(true);
    expect(component.error()).toEqual({ message: 'boom' });

    error$.next(undefined);

    expect(component.error()).toBeNull();
  });

  it('should set selected project only when it matches current route id', () => {
    const matchingProject = { id: 'project-1', name: 'Alpha' } as Project;
    const nonMatchingProject = { id: 'project-2', name: 'Beta' } as Project;

    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));
    selectedProject$.next(nonMatchingProject);

    expect(component.project()).toBeNull();

    selectedProject$.next(matchingProject);

    expect(component.project()).toEqual(matchingProject);
  });

  it('should toggle isPanelOpen when togglePanel is called', () => {
    expect(component.isPanelOpen()).toBe(false);

    component.togglePanel();

    expect(component.isPanelOpen()).toBe(true);

    component.togglePanel();

    expect(component.isPanelOpen()).toBe(false);
  });

  it('should set activeTool to info when info tool is selected and panel opens', () => {
    component.onToolbarToolSelected({ id: 'info' });

    expect(component.activeTool()).toBe('info');
  });

  it('should set activeTool to null when info tool is selected and panel closes', () => {
    component.isPanelOpen.set(true);
    component.activeTool.set('info');

    component.onToolbarToolSelected({ id: 'info' });

    expect(component.activeTool()).toBeNull();
  });

  it('should fetch work packages when project is set', () => {
    const project = { id: 'project-1', name: 'Alpha' } as Project;
    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));
    selectedProject$.next(project);
    fixture.detectChanges();

    expect(workPackagesFacade.getWorkPackagesByProject).toHaveBeenCalledWith(
      'project-1',
      { pagination: { pageNumber: 1, pageSize: 500 } }
    );
  });

  it('should update totalWorkPackages from selector', () => {
    workPackagesFacade.selectTotalWorkPackagesForProject.mockReturnValue(of(42));
    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));
    fixture.detectChanges();

    expect(component.totalWorkPackages()).toBe(42);
  });

  it('should update completedWorkPackages from selector', () => {
    workPackagesFacade.selectCompletedWorkPackagesForProject.mockReturnValue(of(10));
    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));
    fixture.detectChanges();

    expect(component.completedWorkPackages()).toBe(10);
  });

  it('should update activeWorkPackages from selector', () => {
    workPackagesFacade.selectInProgressWorkPackagesForProject.mockReturnValue(of(5));
    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));
    fixture.detectChanges();

    expect(component.activeWorkPackages()).toBe(5);
  });
});
