import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ManageEstimateComponent } from '@hcworkspace/hcui/estimates/feature';
import { HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ManageProjectComponent, ProjectsComponent } from '@hcworkspace/shared/platform/projects/feature';
import { ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import {
  defaultLinkToolbarItem,
  defaultSecondaryButtonToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';

import { StateService } from '../../application-services/state.service';
import { ProjectsComponent as ProjectsHcuiComponent } from './projects.component';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';

describe('ProjectsComponent', () => {
  let component: ProjectsHcuiComponent;
  let fixture: ComponentFixture<ProjectsHcuiComponent>;

  beforeEach(waitForAsync(() => {
    const router: Router = <any>{
      navigateByUrl() {},
    };

    const translocoServiceStub: TranslocoService = <any>{
      translateObject() {
        return {};
      },
      translate(item) {
        return item;
      },
      getActiveLang() {
        return '';
      },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    const activatedRouteStub: ActivatedRoute = <any>{
      snapshot: {
        data: {
          get user() {
            return 'testUser';
          },
        },
      },
    };
    const stateServiceStub = <any>{
      estimatesForProjectStatus$: of(ProjectStatus.Undefined),
      clearSelectedEstimate() {},
      hasEstimatesWithoutAProject$: of(true),
      userId$: EMPTY,
      featureDuplicateEstimate$: EMPTY,
      disconnectDuplicateEstimateHub() {},
      duplicateEstimateHubConnection() {}
    };

    const projectsFacadeStub = <any>{
      projectStatus$: of(ProjectStatus.Undefined),
      selectedProjectId$: of(),
      deleteProject() {},
      selectProject() {},
      clearSelectedProjectUsers() {},
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        RouterTestingModule
      ],
      declarations: [
        ProjectsHcuiComponent,
        MockComponent(ProjectsComponent),
        MockDirective(SpinnerDirective),
        MockComponent(ManageEstimateComponent),
        MockComponent(ManageProjectComponent),
      ],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: Router, useFactory: () => router },
        { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProjectsHcuiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Construction', () => {
    it('should set the toolbar items', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translationSpy = spyOn(translocoService, 'translate').and.returnValues(
        'No projects link',
        'Create Estimate'
      );
      fixture = TestBed.createComponent(ProjectsHcuiComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const expectedToolbarItems = [
        {
          ...defaultSecondaryButtonToolbarItem,
          id: 'createEstimateFromProjectsPage',
          text: 'Create Estimate',
          itemClicked: (action: MEPToolbarItem) => {
            component.createEstimate();
          },
        },
        {
          ...defaultLinkToolbarItem,
          text: 'No projects link',
          id: 'estimatesWithoutProjectsLink',
          url: '/estimates/noproject',
          location: 'after',
          hideItem$: new BehaviorSubject(false),
        },
      ];

      expect(component.toolbarItems[0].id).toEqual(expectedToolbarItems[0].id);
      expect(component.toolbarItems[1].id).toEqual(expectedToolbarItems[1].id);
      expect(translationSpy).toHaveBeenCalled();
    });

    it('should set hideEstimatesWithoutAProjectLink$ to true when stateService.hasEstimatesWithoutAProject$ emits false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.hasEstimatesWithoutAProject$ = of(false);

      fixture.detectChanges();
      component.ngOnInit();

      expect(component.hideEstimatesWithoutAProjectLink$.value).toEqual(true);
    });

    it('should set hideEstimatesWithoutAProjectLink$ to false when stateService.hasEstimatesWithoutAProject$ emits true', () => {
      const stateService = TestBed.inject(StateService);
      stateService.hasEstimatesWithoutAProject$ = of(true);

      fixture.detectChanges();
      component.ngOnInit();

      expect(component.hideEstimatesWithoutAProjectLink$.value).toEqual(false);
    });

    it('should clear the selected estimate', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'clearSelectedEstimate');

      fixture.detectChanges();
      component.ngOnInit();

      expect(stateService.clearSelectedEstimate).toHaveBeenCalled();
    });

    it('should set user data', () => {
      const expectedUser = 'testUser';

      fixture = TestBed.createComponent(ProjectsHcuiComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.user).toEqual(expectedUser);
    });
  });

  describe('ngOnInit - ProjectStatus.DeleteProjectSuccess', () => {
    it('should set isDataLoaded=false if projectId is truthy', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.projectStatus$ = of(ProjectStatus.DeleteProjectSuccess);
      projectsFacade.selectedProjectId$ = of('56789');

      component.isDataLoaded = true;

      component.ngOnInit();

      expect(component.isDataLoaded).toBeFalsy();
    });

    it('should not change the value of isDataLoaded if projectId is not truthy', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.projectStatus$ = of(ProjectStatus.DeleteProjectSuccess);
      projectsFacade.selectedProjectId$ = of(null);
      component.isDataLoaded = true;

      fixture.detectChanges();
      component.ngOnInit();

      expect(component.isDataLoaded).toBeTruthy();
    });
  });

  describe('delete estimates for project is successful', () => {
    it('should set isDataLoaded to true if component is done loading', () => {
      const stateService = TestBed.inject(StateService);
      stateService.estimatesForProjectStatus$ = of(DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess);
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of('1234569');

      component.isDataLoaded = false;

      fixture.detectChanges();
      component.ngOnInit();

      expect(component.isDataLoaded).toEqual(true);
    });
  });

  describe('onRowDblClick', () => {
    it('should call selectProject on the projectsFacade and navigate to {projectId}/estimates', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectProject = jasmine.createSpy('selectProject');

      const fixture = TestBed.createComponent(ProjectsHcuiComponent);
      const component = fixture.componentInstance;
      const routerStub = <Router>TestBed.inject(Router);
      const routeSpy = spyOn(routerStub, 'navigateByUrl');
      const expected = 'test';
      const fakeEvent = { data: { id: expected } };

      component.onChildGridRowDblClick(fakeEvent);

      expect(projectsFacade.selectProject).toHaveBeenCalledWith(expected);
      expect(routeSpy).toHaveBeenCalledWith(`/${expected}/estimates`);
    });
  });

  describe('setHcuiToolbarItems', () => {
    it('should set the toolbat items', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translationSpy = spyOn(translocoService, 'translate').and.returnValues(
        'No projects link',
        'Create Estimate'
      );

      const expectedToolbarItems = [
        {
          ...defaultSecondaryButtonToolbarItem,
          id: 'createEstimateFromProjectsPage',
          text: 'Create Estimate',
          itemClicked: (action: MEPToolbarItem) => {
            component.createEstimate();
          },
        },
        {
          ...defaultLinkToolbarItem,
          text: 'No projects link',
          id: 'estimatesWithoutProjectsLink',
          url: '/noproject/estimates',
          location: 'after',
          hideItem$: new BehaviorSubject(false),
        },
      ];

      component.setHcuiToolbarItems();
      const result = component.toolbarItems;

      expect(result[0].id).toEqual(expectedToolbarItems[0].id);
      expect(result[1].id).toEqual(expectedToolbarItems[1].id);
      expect(translationSpy).toHaveBeenCalledTimes(2);
    });

    it('should set hideItem$ to true if hideEstimatesWithoutAProjectLink$ emits true', () => {
      component.hideEstimatesWithoutAProjectLink$.next(false);
      component.setHcuiToolbarItems();
      fixture.detectChanges();

      let expected;
      component.toolbarItems[1].hideItem$.subscribe((disabled) => (expected = disabled));
      component.hideEstimatesWithoutAProjectLink$.next(true);

      expect(expected).toEqual(true);
    });

    it('should set hideItem$ to false if hideEstimatesWithoutAProjectLink$ emits false', () => {
      component.hideEstimatesWithoutAProjectLink$.next(true);
      component.setHcuiToolbarItems();
      fixture.detectChanges();

      let expected;
      component.toolbarItems[1].hideItem$.subscribe((disabled) => (expected = disabled));
      component.hideEstimatesWithoutAProjectLink$.next(false);

      expect(expected).toEqual(false);
    });

    it('should call createEstimate on item clicked', () => {
      const createEstimateSpy = spyOn(component, 'createEstimate');
      component.setHcuiToolbarItems();
      fixture.detectChanges();

      component.toolbarItems[0].itemClicked();

      expect(createEstimateSpy).toHaveBeenCalled();
    });
  });

  describe('NgOnDestroy', () => {
    it('should call next on unsubscribe to terminate subscriptions', () => {
      const fixture = TestBed.createComponent(ProjectsHcuiComponent);
      const component = fixture.componentInstance;
      const subSpy = spyOn(component.unsubscribe, 'next');

      component.ngOnDestroy();

      expect(subSpy).toHaveBeenCalled();
    });
  });

  describe('createEstimate', () => {
    it('should set isCreateEstimatePopUpVisible to true', () => {
      component.isCreateEstimatePopUpVisible = false;

      component.createEstimate();

      expect(component.isCreateEstimatePopUpVisible).toBeTruthy();
    });

    it('should set estimateViewModel', () => {
      component.user = 'EstimatorName';
      const expectedUser = new HcuiEstimateViewModel(component.user);

      component.createEstimate();

      expect(component.estimateViewModel).toEqual(expectedUser);
    });
  });

  describe('onClosePopup', () => {
    it('should set isCreateEstimatePopUpVisible to true', () => {
      component.isCreateEstimatePopUpVisible = true;

      component.onClosePopup();

      expect(component.isCreateEstimatePopUpVisible).toBeFalsy();
    });
  });

  describe('onCloseManageProjectPopup', () => {
    it('should set isManageProjectPopupVisible to false and clear selected project users', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      const clearSelectedProjectUsersSpy = spyOn(projectsFacade, 'clearSelectedProjectUsers').and.callFake(() => {});

      const fixture = TestBed.createComponent(ProjectsHcuiComponent);
      const component = fixture.componentInstance;
      component.projectsGrid = <any>{ isManageProjectPopUpVisible: true };

      component.onCloseManageProjectPopup();

      expect(component.projectsGrid.isManageProjectPopUpVisible).toEqual(false);
      expect(clearSelectedProjectUsersSpy).toHaveBeenCalled();
    });
  });

  it('should call duplicateEstimateHubConnection with the userId when featureDuplicateEstimate$ is true', () => {
    const stateService = TestBed.inject(StateService);
    const userId = 'UserId';
    stateService.userId$ = of(userId);
    stateService.featureDuplicateEstimate$ = of(true);
    const duplicateHubConnectionSpy = spyOn(stateService, 'duplicateEstimateHubConnection');

    const fixture = TestBed.createComponent(ProjectsHcuiComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    expect(subject.userId).toEqual(userId);
    expect(duplicateHubConnectionSpy).toHaveBeenCalledOnceWith(userId);
  });

  it('should not call duplicateEstimateHubConnection when featureDuplicateEstimate$ is false', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureDuplicateEstimate$ = of(false);
    const duplicateHubConnectionSpy = spyOn(stateService, 'duplicateEstimateHubConnection');

    const fixture = TestBed.createComponent(ProjectsHcuiComponent);
    fixture.componentInstance;
    fixture.detectChanges();

    expect(duplicateHubConnectionSpy).not.toHaveBeenCalled();
  });

  it('should call disconnectDuplicateEstimateHub with the userId when featureDuplicateEstimate$ is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const userId = 'userId1';
    stateService.userId$ = of(userId);
    stateService.featureDuplicateEstimate$ = of(true);
    const disconnectDuplicateHubSpy = spyOn(stateService, 'disconnectDuplicateEstimateHub');

    const fixture = TestBed.createComponent(ProjectsHcuiComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.ngOnDestroy();

    expect(disconnectDuplicateHubSpy).toHaveBeenCalledOnceWith(userId);
  });

  it('should not call disconnectDuplicateEstimateHub when featureDuplicateEstimate$ is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.featureDuplicateEstimate$ = of(false);
    const disconnectDuplicateHubSpy = spyOn(stateService, 'disconnectDuplicateEstimateHub');

    const fixture = TestBed.createComponent(ProjectsHcuiComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.ngOnDestroy();

    expect(disconnectDuplicateHubSpy).not.toHaveBeenCalled();
  });
});
