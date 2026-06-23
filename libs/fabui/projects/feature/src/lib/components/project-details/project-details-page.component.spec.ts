import { Component, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project } from '@hcworkspace/fabui/projects/models';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { ProjectDetailsPageComponent } from './project-details-page.component';

@Component({
  selector: 'fabui-project-details',
  standalone: true,
  template: '',
})
class MockProjectDetailsComponent {}

@Component({
  selector: 'fabui-project-summary',
  standalone: true,
  template: '',
})
class MockProjectSummaryComponent {}

@Component({
  selector: 'fabui-panel-toolbar-layout',
  standalone: true,
  template: '<ng-content />',
})
class MockFabuiPanelToolbarLayoutComponent {}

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
  let pickListFacade: { getPickList: jest.Mock; picklist$: typeof EMPTY };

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

    pickListFacade = {
      getPickList: jest.fn(),
      picklist$: EMPTY,
    };

    TestBed.overrideComponent(ProjectDetailsPageComponent, {
      set: {
        imports: [MockProjectDetailsComponent, MockProjectSummaryComponent, MockFabuiPanelToolbarLayoutComponent],
      },
    });

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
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
        { provide: PickListFacade, useValue: pickListFacade },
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
    const layout = fixture.debugElement.query(By.css('fabui-panel-toolbar-layout'));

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

  it('should set activeTool to info and open panel when info tool is selected', () => {
    component.onToolbarToolSelected({ id: 'info' });

    expect(component.activeTool()).toBe('info');
    expect(component.isPanelOpen()).toBe(true);
  });

  it('should clear activeTool and close panel when null tool is selected', () => {
    component.isPanelOpen.set(true);
    component.activeTool.set('info');

    component.onToolbarToolSelected(null);

    expect(component.activeTool()).toBeNull();
    expect(component.isPanelOpen()).toBe(false);
  });

  xit('should fetch work packages when project is set', () => {
    // TODO: Implement when WorkPackagesFacade is integrated
    const project = { id: 'project-1', name: 'Alpha' } as Project;
    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));
    selectedProject$.next(project);
    fixture.detectChanges();

    expect(workPackagesFacade.getWorkPackagesByProject).toHaveBeenCalledWith(
      'project-1',
      { pagination: { pageIndex: 1, pageSize: 500 } }
    );
  });

  xit('should update totalWorkPackages from selector', () => {
    // TODO: Implement when WorkPackagesFacade is integrated
    workPackagesFacade.selectTotalWorkPackagesForProject.mockReturnValue(of(42));
    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));
    fixture.detectChanges();

    expect(component.totalWorkPackages()).toBe(42);
  });

  xit('should update completedWorkPackages from selector', () => {
    // TODO: Implement when WorkPackagesFacade is integrated
    workPackagesFacade.selectCompletedWorkPackagesForProject.mockReturnValue(of(10));
    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));
    fixture.detectChanges();

    expect(component.completedWorkPackages()).toBe(10);
  });

  xit('should update activeWorkPackages from selector', () => {
    // TODO: Implement when WorkPackagesFacade is integrated
    workPackagesFacade.selectInProgressWorkPackagesForProject.mockReturnValue(of(5));
    paramMap$.next(convertToParamMap({ projectId: 'project-1' }));
    fixture.detectChanges();

    expect(component.activeWorkPackages()).toBe(5);
  });

  it('should call pickListFacade.getPickList with Status on init', () => {
    expect(pickListFacade.getPickList).toHaveBeenCalledWith(['Status']);
  });

  it('should return empty mappedPickLists when no picklists are loaded', () => {
    expect(component.mappedPickLists()).toEqual({});
  });

  it('should have toolbarTools containing info', () => {
    expect(component.toolbarTools()).toEqual(['info']);
  });

  it('should set activeTabIndex to 0 when tab is dashboard', () => {
    queryParamMap$.next(convertToParamMap({ tab: 'dashboard' }));

    expect(component.activeTabIndex()).toBe(0);
  });

  it('should set activeTabIndex to 1 when tab is work-packages', () => {
    queryParamMap$.next(convertToParamMap({ tab: 'work-packages' }));

    expect(component.activeTabIndex()).toBe(1);
  });

  it('should default activeTabIndex to 0 for unknown tab values', () => {
    queryParamMap$.next(convertToParamMap({ tab: 'unknown' }));

    expect(component.activeTabIndex()).toBe(0);
  });

  it('should navigate with tab=dashboard when onTabChange is called with 0', () => {
    const router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate');
    component.onTabChange(0);

    expect(router.navigate).toHaveBeenCalledWith([], {
      relativeTo: expect.anything(),
      queryParams: { tab: 'dashboard' },
      queryParamsHandling: 'merge',
    });
  });

  it('should navigate with tab=work-packages when onTabChange is called with 1', () => {
    const router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate');
    component.onTabChange(1);

    expect(router.navigate).toHaveBeenCalledWith([], {
      relativeTo: expect.anything(),
      queryParams: { tab: 'work-packages' },
      queryParamsHandling: 'merge',
    });
  });

  it('should navigate with tab=dashboard when onTabChange is called with unknown index', () => {
    const router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate');
    component.onTabChange(99);

    expect(router.navigate).toHaveBeenCalledWith([], {
      relativeTo: expect.anything(),
      queryParams: { tab: 'dashboard' },
      queryParamsHandling: 'merge',
    });
  });

  it('should open panel when openPanel is called', () => {
    component.openPanel();

    expect(component.isPanelOpen()).toBe(true);
  });

  it('should close panel when closePanel is called', () => {
    component.isPanelOpen.set(true);
    component.closePanel();

    expect(component.isPanelOpen()).toBe(false);
  });
});
