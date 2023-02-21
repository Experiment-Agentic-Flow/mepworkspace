import { RouterTestingModule } from '@angular/router/testing';
import { MockComponent } from 'ng-mocks';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { of } from 'rxjs/internal/observable/of';
import { ProjectsComponent } from './projects.component';
import { ManageProjectComponent, ProjectsComponent as SharedProjectsComponent} from '@hcworkspace/shared/platform/projects/feature';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';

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
      imports: [RouterTestingModule],
      declarations: [ProjectsComponent, MockComponent(SharedProjectsComponent), MockComponent(ManageProjectComponent)],
      providers: [
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: Router, useFactory: () => router },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onRowDblClick', () => {
    it('should call selectProject on the projectsFacade and navigate to {projectId}/estimates', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectProject = jasmine.createSpy('selectProject');

      const routerStub = <Router>TestBed.inject(Router);
      const routeSpy = spyOn(routerStub, 'navigateByUrl');
      const expected = 'test';
      const fakeEvent = { data: { id: expected } };

      component.onChildGridRowDblClick(fakeEvent);

      expect(projectsFacade.selectProject).toHaveBeenCalledWith(expected);
      expect(routeSpy).toHaveBeenCalledWith(`/jobs`);
    });
  });

  describe('onCloseManageProjectPopup', () => {
    it('should set isManageProjectPopupVisible to false and clear selected project users', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      const clearSelectedProjectUsersSpy = spyOn(projectsFacade, 'clearSelectedProjectUsers').and.callFake(() => {});
      component.projectsGrid = <SharedProjectsComponent>{ isManageProjectPopUpVisible: true };

      component.onCloseManageProjectPopup();

      expect(component.projectsGrid.isManageProjectPopUpVisible).toEqual(false);
      expect(clearSelectedProjectUsersSpy).toHaveBeenCalled();
    });
  });
});
