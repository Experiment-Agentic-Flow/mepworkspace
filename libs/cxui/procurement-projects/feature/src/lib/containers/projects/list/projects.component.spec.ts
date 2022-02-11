import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/projects/feature';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { CxuiProjectsFacade } from '@hcworkspace/cxui/procurement-projects/data-access';
import { MockComponent } from 'ng-mocks';
import { ProjectsComponent } from './projects.component';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;

  const router: Router = <any>{
    navigateByUrl() {},
  };

  const projectsFacadeStub = <any>{};

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProjectsComponent, MockComponent(SharedProjectsComponent)],
      providers: [
        { provide: CxuiProjectsFacade, useFactory: () => projectsFacadeStub },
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

  describe('onChildGridRowDblClick', () => {
    it('should call selectProject on the projectsFacade and navigate to projects/{projectId}', () => {
      const projectsFacade = TestBed.inject(CxuiProjectsFacade);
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
});
