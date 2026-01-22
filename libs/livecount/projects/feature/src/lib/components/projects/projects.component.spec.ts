import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import {
  ManageProjectComponent,
  ProjectsComponent as SharedProjectsComponent,
} from '@hcworkspace/shared/platform/projects/feature';
import { ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs/internal/observable/of';
import { ProjectsComponent } from './projects.component';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;

  beforeEach(async () => {
    const router: Router = <any>{
      navigateByUrl() {},
    };

    const projectsFacadeStub = <any>{
      projectStatus$: of(ProjectStatus.Undefined),
      selectedProjectId$: of(),
      selectProject() {},
      clearSelectedProjectUsers() {},
    };

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
      ],
      declarations: [ProjectsComponent, MockComponent(SharedProjectsComponent), MockComponent(ManageProjectComponent)],
      providers: [
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: Router, useFactory: () => router },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(ProjectsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('onRowDblClick', () => {
    it('should call selectProject on the projectsFacade and navigate to {projectId}/estimates', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectProject = jest.fn();

      const routerStub = <Router>TestBed.inject(Router);
      const routeSpy = jest.spyOn(routerStub, 'navigateByUrl').mockImplementation();
      const expected = 'test';
      const fakeEvent = { data: { id: expected } };
      createComponent();

      component.onChildGridRowDblClick(fakeEvent);

      expect(projectsFacade.selectProject).toHaveBeenCalledWith(expected);
      expect(routeSpy).toHaveBeenCalledWith(`/jobs`);
    });
  });

  describe('onCloseManageProjectPopup', () => {
    it('should set isManageProjectPopupVisible to false and clear selected project users', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      const clearSelectedProjectUsersSpy = jest.spyOn(projectsFacade, 'clearSelectedProjectUsers').mockImplementation();
      createComponent();
      component.projectsGrid = <SharedProjectsComponent>{ isManageProjectPopUpVisible: true };

      component.onCloseManageProjectPopup();

      expect(component.projectsGrid.isManageProjectPopUpVisible).toEqual(false);
      expect(clearSelectedProjectUsersSpy).toHaveBeenCalled();
    });
  });
});
