import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import {
  ManageProjectComponent,
  ProjectsComponent as SharedProjectsComponent
} from '@hcworkspace/shared/platform/projects/feature';
import { NO_PROJECT, ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { defaultLinkToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoTestingModule } from '@ngneat/transloco';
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
      imports: [RouterTestingModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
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

  describe('setAdditionalGridToolbarItems()', () => {
    it('should set the toolbar items', () => {
      const expectedToolbarItems: MEPToolbarItem[] = [
        {
          ...defaultLinkToolbarItem,
          text: 'en.liveCountProjects.jobsWithoutProject',
          id: 'jobsWithoutProjectsLink',
          url: '/jobs',
          location: 'after',
        },
      ];

      const result = component.toolbarItems;

      expect(result.length).toEqual(1);
      expect(result[0]).toEqual(jasmine.objectContaining(expectedToolbarItems[0]));
    });

    it(`should set "${NO_PROJECT}" in state when click on button "Jobs without projects"`, () => {
      const projectsFacade: ProjectsFacade = TestBed.inject(ProjectsFacade);
      const selectProjectSpy = spyOn(projectsFacade, 'selectProject');
      component.toolbarItems[0].itemClicked({});

      expect(selectProjectSpy).toHaveBeenCalledOnceWith(NO_PROJECT);
    });
  });
});
