import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import {
  ManageProjectComponent,
  ProjectsComponent as SharedProjectsComponent,
} from '@hcworkspace/shared/platform/projects/feature';
import { NO_PROJECT, ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { defaultLinkToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs/internal/observable/of';
import { ProjectsComponent } from './projects.component';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;
  let featureFlagsApi: FeatureFlagsApi;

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

    featureFlagsApi = MockService(FeatureFlagsApi, {
      featureFlagData$: of({ LC_AllJobsPage: false } as FeatureToggleData),
    });

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [ProjectsComponent, MockComponent(SharedProjectsComponent), MockComponent(ManageProjectComponent)],
      providers: [
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: Router, useFactory: () => router },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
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

  describe('setAdditionalGridToolbarItems()', () => {
    it('should set the toolbar items when LC_AllJobsPage FF is false', () => {
      const expectedToolbarItems: MEPToolbarItem[] = [
        {
          ...defaultLinkToolbarItem,
          text: 'liveCountProjects.jobsWithoutProject',
          id: 'jobsWithoutProjectsLink',
          url: '/jobs',
          location: 'after',
        },
      ];
      createComponent();

      const result = component.toolbarItems;

      expect(result.length).toEqual(1);
      expect(result[0]).toEqual(expect.objectContaining(expectedToolbarItems[0]));
    });

    it('should not set the toolbar items when LC_AllJobsPage FF is true', () => {
      const expectedToolbarItems: MEPToolbarItem[] = [];
      featureFlagsApi.featureFlagData$ = of({ LC_AllJobsPage: true } as FeatureToggleData);
      createComponent();

      const result = component.toolbarItems;

      expect(result.length).toEqual(0);
      expect(result).toEqual(expectedToolbarItems);
    });

    it(`should set "${NO_PROJECT}" in state when click on button "Jobs without projects"`, () => {
      const projectsFacade: ProjectsFacade = TestBed.inject(ProjectsFacade);
      const selectProjectSpy = jest.spyOn(projectsFacade, 'selectProject');
      createComponent();

      component.toolbarItems[0].itemClicked({});

      expect(selectProjectSpy).toHaveBeenCalledExactlyOnceWith(NO_PROJECT);
    });
  });
});
