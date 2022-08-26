import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';
import {
  ManageProjectComponent as SharedManageProjectComponent,
  ProjectsComponent as SharedProjectsComponent,
} from '@hcworkspace/shared/projects/feature';
import { MockComponent, MockService } from 'ng-mocks';

import { ManageProcurementProjectComponent } from '../../../components/manage-procurement-project/manage-procurement-project.component';
import { ProjectsComponent } from './projects.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('ProjectsComponent', () => {
  beforeEach(async () => {
    const routerStub: Router = <any>{
      navigateByUrl() {},
    };

    const projectsFacadeStub = <any>{
      selectProject() {},
      clearSelectedProjectUsers() {},
      getProject() {},
    };

    await TestBed.configureTestingModule({
      declarations: [
        ProjectsComponent,
        MockComponent(SharedProjectsComponent),
        MockComponent(SharedManageProjectComponent),
        MockComponent(ManageProcurementProjectComponent),
      ],
      providers: [
        { provide: SharedProjectsDesktopUiProjectsFacade, useFactory: () => MockService(SharedProjectsDesktopUiProjectsFacade, projectsFacadeStub) },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
      ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('onChildGridRowDblClick', () => {
    it('should call selectProject on the projectsFacade and navigate to projects/{projectId}', () => {
      const projectsFacade = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      projectsFacade.selectProject = jasmine.createSpy('selectProject');

      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      const routerStub = <Router>TestBed.inject(Router);
      const routeSpy = spyOn(routerStub, 'navigateByUrl');

      const expected = 'test';
      const fakeEvent = { data: { id: expected } };

      component.onChildGridRowDblClick(fakeEvent);

      expect(projectsFacade.selectProject).toHaveBeenCalledWith(expected);
      expect(routeSpy).toHaveBeenCalledWith(`/projects/${expected}`);
    });
  });

  describe('onCloseManageProjectPopup', () => {
    it('should set isManageProjectPopupVisible to false and clear selected project users', () => {
      const projectsFacade = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      const clearSelectedProjectUsersSpy = spyOn(projectsFacade, 'clearSelectedProjectUsers').and.callFake(() => {});

      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      component.projectsGrid = <any>{ isManageProjectPopUpVisible: true };

      component.onCloseManageProjectPopup();

      expect(component.projectsGrid.isManageProjectPopUpVisible).toEqual(false);
      expect(clearSelectedProjectUsersSpy).toHaveBeenCalled();
    });
  });

  describe('onEditClick', () => {
    it('should dispatch an action from the facade to get the project', () => {
      const projectsFacade = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      const getProjectSpy = spyOn(projectsFacade, 'getProject').and.callFake(() => {});
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;

      const clickEvent = { projectId: 'test' };
      component.onEditClick(clickEvent);

      expect(getProjectSpy).toHaveBeenCalledWith(clickEvent as any);
      expect(getProjectSpy).toHaveBeenCalled();
    });
  });
});
