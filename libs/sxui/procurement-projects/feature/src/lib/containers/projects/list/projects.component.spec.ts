import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import {
  ManageProjectComponent as SharedManageProjectComponent,
  ProjectsComponent as SharedProjectsComponent,
} from '@hcworkspace/shared/platform/projects/feature';
import { MockComponent, MockService } from 'ng-mocks';

import { ManageProcurementProjectComponent } from '../../../components/manage-procurement-project/manage-procurement-project.component';
import { ProjectsComponent } from './projects.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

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
        { provide: SxuiProjectsFacade, useFactory: () => MockService(SxuiProjectsFacade, projectsFacadeStub) },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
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
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      projectsFacade.selectProject = jasmine.createSpy('selectProject');

      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      const routerStub = <Router>TestBed.inject(Router);
      const routeSpy = spyOn(routerStub, 'navigateByUrl');

      const expected = 'test';
      const fakeEvent = { data: { id: expected, address: { text: 'address-id' } } };

      component.onChildGridRowDblClick(fakeEvent);

      expect(projectsFacade.selectProject).toHaveBeenCalledWith(expected);
      expect(routeSpy).toHaveBeenCalledWith(`/projects/${expected}`);
    });
  });

  describe('onCloseManageProjectPopup', () => {
    it('should set isManageProjectPopupVisible to false and clear selected project users', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      const clearSelectedProjectUsersSpy = spyOn(projectsFacade, 'clearSelectedProjectUsers').and.callFake(() => {});

      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      component.projectsGrid = <any>{ isManageProjectPopUpVisible: true };

      component.onCloseManageProjectPopup();

      expect(component.projectsGrid.isManageProjectPopUpVisible).toEqual(false);
      expect(clearSelectedProjectUsersSpy).toHaveBeenCalled();
    });
  });

  describe('onOpenManageProjectPopup', () => {
    it('should call bomSelected and loadErpProjectsEvent.emit', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'bomSelected');


      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      spyOn(component.loadErpProjectsEvent, 'emit');
      component.onOpenManageProjectPopup();

      expect(projectsFacade.bomSelected).toHaveBeenCalled();
      expect(component.loadErpProjectsEvent.emit).toHaveBeenCalled();
    });
  });

  describe('onEditClick', () => {
    it('should dispatch an action from the facade to get the project', () => {
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);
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
