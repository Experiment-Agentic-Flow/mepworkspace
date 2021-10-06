import { Component, Directive, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ProjectsGridConfig } from './configuration/projects-grid.config';
import { BusyDirective } from '@hcworkspace/utils-common';
import { ProjectsComponent } from './projects.component';
import { MockComponent, MockService } from 'ng-mocks';
import { ManageProjectComponent } from '../../components/manage-project/manage-project.component';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { ProjectsFacade, ProjectsStateService } from '@hcworkspace/hcui/projects/data-access';
import { StateService } from '../../application-services/state.service';
import { ProjectModel, ProjectStatus } from '@hcworkspace/hcui/projects/model';
import { ConfirmationDialog, SpinnerDirective } from '@hcworkspace/shared/ui';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { Router } from '@angular/router';
import { By } from '@angular/platform-browser';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;

  const router: Router = <any>{
    navigateByUrl() { }
  };

  const allUserProjects = [
    {
      name: "Westminster Building",
      startDate: new Date(2021,6,4),
      endDate: new Date(2021,7,4),
      lastVisited: new Date(2021,6,25),
      modifiedOn: new Date(2021,6,20),
      createdOn: new Date(2021,6,20),
      modifiedBy: "Ken Adams"
    },
    {
      name: "Project 1",
      startDate: new Date(2021,4,3),
      endDate: new Date(2021,7,4),
      lastVisited: new Date(2021,6,25),
      modifiedOn: new Date(2021,6,21),
      createdOn: new Date(2021,6,21),
      modifiedBy: "Ken Adams"
    },
    {
      name: "Project 2",
      startDate: new Date(2020,11,4),
      endDate: new Date(2021,3,31),
      lastVisited: new Date(2021,6,25),
      modifiedOn: new Date(2021,6,22),
      createdOn: new Date(2021,6,22),
      modifiedBy: "Ken Adams"
    },
    {
      name: "Project 3",
      startDate: new Date(2021,2,28),
      endDate: new Date(2021,7,4),
      lastVisited: new Date(2021,6,25),
      modifiedOn: new Date(2021,6,23),
      createdOn: new Date(2021,6,23),
      modifiedBy: "Ken Adams"
    },
    {
      name: "Project 4",
      startDate: new Date(2021,5,19),
      endDate: new Date(2021,7,4),
      lastVisited: new Date(2021,6,25),
      modifiedOn: new Date(2021,6,24),
      createdOn: new Date(2021,6,24),
      modifiedBy: "Ken Adams"
    }
  ];
  @Directive({ selector: '[mepBusy]' })
  class BusyStubDirective {
    @Input() mepBusy;
    @Input() mepBusySize;
  }
  const projectsGridConfigStub = {
    getGridOptions() {
      return {
        editing: {
          mode: '',
          refreshMode: '',
        },
        scrolling: {
          showScrollbar: '',
          rowRenderingMode: '',
          mode: '',
        },
        paging: {
          pageSize: 0,
        },
        toolbarOptions: {
          visible: false,
          items: [],
        },
        remoteOperations: false,
        wordWrapEnabled: false,
        hoverStateEnabled: false,
      };
    },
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

  beforeEach(async () => {
    const stateServiceStub = <any>{
      accountId$: of("ACC_123456"),
      get isTrialUser$() {return of(false)},
      estimatesForProjectStatus$: of(ProjectStatus.Undefined),
      userId$: of('asdf42'),
      deleteAllEstimatesForProject(projectId){},
      clearSelectedEstimate() {},
      hasEstimatesWithoutAProject$: of(true)
     }

    const projectsFacadeStub = <any>{
     loadCustomerProjects() {},
     setCustomersConnectLicenseId() {},
     get allUserProjects$() {
      return of(allUserProjects);
     },
     projectStatus$: of(ProjectStatus.Undefined),
     deleteProject(){},
     selectProject(){},
     loadUsersForProject(){},
     clearSelectedProjectUsers(){},
    }

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        ProjectsComponent,
        MockComponent(ManageProjectComponent),
        MockComponent(BusyDirective),
        MockComponent(MEPGridComponent),
        MockComponent(MepToolbarComponent),
        MockComponent(SpinnerDirective)
      ],
      providers: [
        { provide: ProjectsGridConfig, useFactory: () => projectsGridConfigStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: Router, useFactory: () => router },
        { provide: ConfirmationDialog, useFactory: () => MockService(ConfirmationDialog, { deleteConfirmation() {} }) },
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

  describe('constructor', () => {
    it('should configure the Grid Options', () => {
      expect(component.gridOptions).toEqual(
        jasmine.objectContaining({
          editing: {
            mode: 'cell',
            refreshMode: 'repaint',
          },
          scrolling: {
            showScrollbar: 'onHover',
            rowRenderingMode: '',
            mode: '',
          },
          remoteOperations: true,
          paging: {
            pageSize: 100,
          },
          wordWrapEnabled: true,
          hoverStateEnabled: true,
        })
      );
    });

    it('should configure the ToolBar on the Grid', () => {
      expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
        jasmine.objectContaining({
          template: 'linkAction',
          location: 'after',
          url: '/estimates/noproject',
          id: 'estimatesWithoutProjectsLink'
        })
      );
      expect(component.gridOptions.toolbarOptions.items[1]).toEqual(
        jasmine.objectContaining({
          template: 'deleteAction',
          location: 'after',
          disableItem$: component.toolbarItemDisabled$,
          tooltipText$: component.deleteTooltipText$
        })
      );
      expect(component.gridOptions.toolbarOptions.items[2]).toEqual(
        jasmine.objectContaining({
          template: 'editAction',
          location: 'after',
          disableItem$: component.toolbarItemDisabled$,
          tooltipText$: component.editTooltipText$
        })
      );
      expect(component.gridOptions.toolbarOptions.items[3]).toEqual(
        jasmine.objectContaining({
          template: 'createAction',
          location: 'after',
        })
      );

        //DO NOT DELETE - to be reinstated when creating estimates from the project page is implemented
      // expect(component.gridOptions.toolbarOptions.items[2]).toEqual(
      //   jasmine.objectContaining({
      //     template: 'dropDownButtonAction',
      //     location: 'after',
      //     text: 'projects.create',
      //   })
      // );
      // expect(component.gridOptions.toolbarOptions.items[2].items[0]).toEqual(
      //   jasmine.objectContaining({
      //     id: 'projectMenuItem',
      //     text: 'projects.project',
      //   })
      // );
      // expect(component.gridOptions.toolbarOptions.items[2].items[1]).toEqual(
      //   jasmine.objectContaining({
      //     id: 'estimateMenuItem',
      //     text: 'projects.estimate',
      //   })
      // );
    });

    it('should set the datasource to the test data in projectsFacadeStub', () => {
      expect(component.gridOptions.dataSource[0].name).toEqual('Westminster Building');
      expect(component.gridOptions.dataSource[1].name).toEqual('Project 1');
      expect(component.gridOptions.dataSource[2].name).toEqual('Project 2');
      expect(component.gridOptions.dataSource[3].name).toEqual('Project 3');
      expect(component.gridOptions.dataSource[4].name).toEqual('Project 4');
    });

  //DO NOT DELETE - to be reinstated when creating estimates from the project page is implemented
  // describe('DropDownButton Toolbar Item', () => {
  //   it('Project item should set isManageProjectPopUpVisible and isNewProject to true', () => {
  //     component.isManageProjectPopUpVisible = false;
  //     component.isNewProject = false;
  //     component.gridOptions.toolbarOptions.items[2].items[0].itemClicked('test');
  //     expect(component.isManageProjectPopUpVisible).toEqual(true);
  //     expect(component.isNewProject).toEqual(true);
    //   });

  //   it('Estimate item should throw not implemented error', () => {
  //     expect(component.gridOptions.toolbarOptions.items[2].items[1].itemClicked).toThrowError(
  //       'Method not implemented.'
  //     );
  //   });
  // });

  it('Create Project toolbar item should set isManageProjectPopUpVisible and isNewProject to true', () => {
    component.isManageProjectPopUpVisible = false;
    component.isNewProject = false;
    component.gridOptions.toolbarOptions.items[3].itemClicked('test');
    expect(component.isManageProjectPopUpVisible).toEqual(true);
    expect(component.isNewProject).toEqual(true);
  });

  describe('Edit Toolbar Item', () => {
    it('Edit item should call editProject to true', () => {
      component.isManageProjectPopUpVisible = false;
      const editSpy = spyOn(component, 'editProject');
      const item = component.gridOptions.toolbarOptions.items.find(x => x.template === 'editAction');
      item.itemClicked('test');
      expect(editSpy).toHaveBeenCalled();
    });
  });

  describe('Delete Toolbar Item', () => {
    it('Delete item should call deleteProject with the selectedProject', () => {
      component.isManageProjectPopUpVisible = false;
      component.selectedProject = <any>"123456";
      const deleteSpy = spyOn(component, 'deleteProject').and.returnValue();

      const item = component.gridOptions.toolbarOptions.items.find(x => x.template === 'deleteAction');
      item.itemClicked('test');

      expect(deleteSpy).toHaveBeenCalledWith("123456");
    });
  });

  it('onCloseManageProjectPopup sets isManageProjectPopupVisible to false', () => {
    component.isManageProjectPopUpVisible = true;
    component.onCloseManageProjectPopup();
    expect(component.isManageProjectPopUpVisible).toEqual(false);
  });

  describe('editProject', () => {
    it('should set isNewProject to false and isManageProjectPopUpVisible to true', () => {
      component.isManageProjectPopUpVisible = false;
      component.isNewProject = true;

      component.editProject();

      expect(component.isManageProjectPopUpVisible).toBe(true);
      expect(component.isNewProject).toBe(false);
    });
  });

  describe('deleteProject', () => {
    it('should call deleteConfirmation', async () => {
      const confirmationDialogStub = TestBed.inject(ConfirmationDialog);
      const deleteSpy = spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({afterClosed$: of(false)});

      component.deleteProject(<any>"123456");

      await fixture.whenStable();

      expect(deleteSpy).toHaveBeenCalled();
    });

    it('should call deleteProject on the facade paasing the project id if confirmation is true and set isDataLoaded to false and projectIdDeleting to the project id', async () => {
      const confirmationDialogStub = TestBed.inject(ConfirmationDialog);
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({afterClosed$: of(true)});
      const projectsFacade = TestBed.inject(ProjectsFacade);
      const projectsFacadeSpy = spyOn(projectsFacade, "deleteProject");
      component.isDataLoaded = true;

      component.deleteProject(<any>{id: "123456"});
      await fixture.whenStable();

      expect(projectsFacadeSpy).toHaveBeenCalledWith("123456");
      expect(component.isDataLoaded).toEqual(false);
      expect(component.projectIdDeleting).toEqual("123456");
    });

    it('should not call deleteProject on the facade or set isDataLoaded to false if confirmation is false ', async () => {
      const confirmationDialogStub = TestBed.inject(ConfirmationDialog);
      spyOn(confirmationDialogStub, 'deleteConfirmation').and.returnValue({afterClosed$: of(false)});
      const projectsFacade = TestBed.inject(ProjectsFacade);
      const projectsFacadeSpy = spyOn(projectsFacade, "deleteProject");
      component.isDataLoaded = true;

      component.deleteProject(<any>{id: "123456"});

      await fixture.whenStable();

      expect(projectsFacadeSpy).not.toHaveBeenCalled();
      expect(component.isDataLoaded).toEqual(true);
    });

  });


  describe('onProjectSelected', () => {
    it('should do nothing if project is null', () => {
      component.selectedProject = null;
      component.onProjectSelected(null);

      expect(component.selectedProject).toBe(null);
    });

    it('should do nothing if project length is 0', () => {
      component.selectedProject = null;
      const testProjectArray = [] as ProjectModel[];
      component.onProjectSelected(testProjectArray);

      expect(component.selectedProject).toBe(null);
    });

    it('should set selected project if project is not 0', () => {
      component.selectedProject = null;
      const testProjectArray = [{
        id: 'testId'
      }] as ProjectModel[];
      component.onProjectSelected(testProjectArray);

      expect(component.selectedProject.id).toEqual('testId');
    });

    describe('current user rights on current Selected Project',() => {
      it('ADMIN - should enable the delete and edit buttons and set the tooltip on the delete and edit buttons to blank', () => {
        component.selectedProject = null;
        const testProjectArray = [{
          id: 'testId',
          currentUserRole: "ADMIN"
        }] as ProjectModel[];
        component.toolbarItemDisabled$.next(true);
        component.deleteTooltipText$.next("test delete");
        component.editTooltipText$.next("test edit");

        component.onProjectSelected(testProjectArray);
  
        expect(component.selectedProject.id).toEqual('testId');
        expect(component.toolbarItemDisabled$.value).toEqual(false);
        expect(component.deleteTooltipText$.value).toEqual("");
        expect(component.editTooltipText$.value).toEqual("");
      });

      it('USER - should disable the delete and edit buttons and set the tooltip on the delete and edit buttons', () => {
        component.selectedProject = null;
        const testProjectArray = [{
          id: 'testId',
          currentUserRole: "USER"
        }] as ProjectModel[];
        component.toolbarItemDisabled$.next(false);
        component.deleteTooltipText$.next("");
        component.editTooltipText$.next("");

        component.onProjectSelected(testProjectArray);
  
        expect(component.selectedProject.id).toEqual('testId');
        expect(component.toolbarItemDisabled$.value).toEqual(true);
        expect(component.deleteTooltipText$.value).toEqual("projects.dontHavePermissionToDeleteTheProject");
        expect(component.editTooltipText$.value).toEqual("projects.dontHavePermissionToEditTheProject");
      });
    })
     
  });

  describe('setToolbarItems', () => {

    it('should configure the ToolBar', () => {

      component.setToolbarItems();
      expect(component.toolbarItems[0]).toEqual(
        jasmine.objectContaining({
          template: 'linkAction',
          location: 'after',
          url: '/estimates/noproject',
          id: 'estimatesWithoutProjectsLink'
        })
      );
     
      expect(component.toolbarItems[1]).toEqual(
        jasmine.objectContaining({
          template: 'createAction',
          location: 'after',
        })
      );
    });

    it('should call translate for create', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      component.setToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('projects.createProject');
    });

    it('should call getCreateText on setToolbarItems call', () => {
      const getSpy = spyOn(component, 'getCreateText');

      component.setToolbarItems();

      expect(getSpy).toHaveBeenCalledTimes(1);
    });

    it('should call createProject on itemClicked', () => {
      const getSpy = spyOn(component, 'createProject');

      component.setToolbarItems();
      component.toolbarItems[1].itemClicked('test');

      expect(getSpy).toHaveBeenCalledTimes(1);
    });
    
    it('should set hideItem$ to true if hideEstimatesWithoutAProjectLink$ emits true', () => {
      component.hideEstimatesWithoutAProjectLink$.next(false);
      component.setToolbarItems();
      fixture.detectChanges();
      
      let expected;
      component.toolbarItems[0].hideItem$.subscribe((disabled) => (expected = disabled));
      component.hideEstimatesWithoutAProjectLink$.next(true);
     
      expect(expected).toEqual(true);
    });

    it('should set hideItem$ to false if hideEstimatesWithoutAProjectLink$ emits false', () => {
      component.hideEstimatesWithoutAProjectLink$.next(true);
      component.setToolbarItems();
      fixture.detectChanges();
      
      let expected;
      component.toolbarItems[0].hideItem$.subscribe((disabled) => (expected = disabled));
      component.hideEstimatesWithoutAProjectLink$.next(false);
     
      expect(expected).toEqual(false);
    });
  });

  describe('NgOnDestroy', () => {
    it('should call next on unsubscribe to terminate subscriptions', () => {
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      const subSpy = spyOn(component.unsubscribe, 'next');

      component.ngOnDestroy();

      expect(subSpy).toHaveBeenCalled();
    });
  });

  describe('NgOninit', () => {
    it('should get isTrialUser$ from the state service', () => {
      const state = TestBed.inject(StateService);
      const stateSpy = spyOnProperty(state, "isTrialUser$").and.returnValue(of(true));
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();
      fixture.detectChanges();
      const emits = [];
      component.isTrialUser$.subscribe((e) => emits.push(e));

      expect(emits[0]).toBeTruthy();
      expect(stateSpy).toHaveBeenCalled();
    });

    it('should get the current user\'s userId (uuid) from the users license', () => {
      const fixture = TestBed.createComponent(ProjectsComponent);

      fixture.detectChanges();

      expect(component.currentUserId).toBe('asdf42');
    });

    it('should call setLoadingDone() if there are no projects', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      spyOnProperty(projectsFacade, "allUserProjects$").and.returnValue(of([]));
      spyOn(component, 'clearSelectedItem');
      const setSpy = spyOn(component, 'setLoadingDone');

      fixture.detectChanges();
      component.ngOnInit();

      expect(setSpy).toHaveBeenCalled();
    });

    it('should NOT call setLoadingDone() if there are projects', () => {
      spyOn(component, 'clearSelectedItem');
      const setSpy = spyOn(component, 'setLoadingDone');

      fixture.detectChanges();
      component.ngOnInit();

      expect(setSpy).not.toHaveBeenCalled();
    });

    it('should set hasProjects to true if projects has a length greater than 0', () => {
      component.hasProjects = false;

      fixture.detectChanges();
      component.ngOnInit();

      expect(component.hasProjects).toBeTruthy();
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
  });

    it('should not set hasProjects to true if projects does not have a length greater than 0 and call clear selectedItem', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      spyOnProperty(projectsFacade, "allUserProjects$").and.returnValue(of([]));
      const clearSpy = spyOn(component, 'clearSelectedItem').and.returnValue();
      component.hasProjects = false;

      fixture.detectChanges();
      component.ngOnInit();

      expect(clearSpy).toHaveBeenCalled();
      expect(component.hasProjects).toBeFalsy();
    });

    it('should not set hasProjects to true if projects is null', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      spyOnProperty(projectsFacade, "allUserProjects$").and.returnValue(of(null));
      component.hasProjects = false;

      fixture.detectChanges();
      component.ngOnInit();

      expect(component.hasProjects).toBeFalsy();
    });

    describe('delete project is successful', ()=>{
      it('should call deletAllEstimatesForProject if projectIdDeleting is truthy', () => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        projectsFacade.projectStatus$ = of(ProjectStatus.DeleteProjectSuccess);
        const stateService = TestBed.inject(StateService);
        const deletAllEstimatesSpy =  spyOn(stateService, 'deleteAllEstimatesForProject');
        component.projectIdDeleting = "56789";
        component.isDataLoaded = false;

        fixture.detectChanges();
        component.ngOnInit();

        expect(deletAllEstimatesSpy).toHaveBeenCalledWith("56789");
      });

      it('should not call deletAllEstimatesForProject if projectIdDeleting is falsy', () => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        projectsFacade.projectStatus$ = of(ProjectStatus.DeleteProjectSuccess);
        const stateService = TestBed.inject(StateService);
        const deletAllEstimatesSpy =  spyOn(stateService, 'deleteAllEstimatesForProject');
        component.projectIdDeleting = undefined;
        component.isDataLoaded = false;

        fixture.detectChanges();
        component.ngOnInit();

        expect(deletAllEstimatesSpy).not.toHaveBeenCalled();
        expect(component.isDataLoaded).toBe(true);
        expect(component.projectIdDeleting).toBeNull();
      });
    });

    describe('delete project failed', ()=>{
      it('should set isDataLoaded to true and projectIdDeleting to null ', () => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        projectsFacade.projectStatus$ = of(ProjectStatus.DeleteProjectFailed);
        component.projectIdDeleting = "56789"
        component.isDataLoaded = false;

        fixture.detectChanges();
        component.ngOnInit();

        expect(component.isDataLoaded).toBe(true);
        expect(component.projectIdDeleting).toBeNull();
      });
    });

    describe('delete estimates for project is successful', ()=>{
      it('should set isDataLoaded to true if component is done loading, and setprojectIdDeleting to null', () => {
        const stateService = TestBed.inject(StateService);
        stateService.estimatesForProjectStatus$ = of(ProjectStatus.DeleteAllEstimatesForProjectSuccess)

        component.projectIdDeleting = "1234569";
        component.initialLoadDone = true;
        component.isDataLoaded = false;

        fixture.detectChanges();
        component.ngOnInit();

        expect(component.isDataLoaded).toEqual(true);
        expect(component.projectIdDeleting).toBeNull();
      });

      it('should not modify isDataLoaded if component is NOT done loading, and setprojectIdDeleting to null', () => {
        const stateService = TestBed.inject(StateService);
        stateService.estimatesForProjectStatus$ = of(ProjectStatus.DeleteAllEstimatesForProjectSuccess)

        component.projectIdDeleting = "1234569";
        component.initialLoadDone = false;
        component.isDataLoaded = false;

        fixture.detectChanges();
        component.ngOnInit();

        expect(component.isDataLoaded).toEqual(false);
        expect(component.projectIdDeleting).toBeNull();
      });

    });

    describe('delete estimates for project failed', ()=>{
      it('should set isDataLoaded to true if component is done loading, and setprojectIdDeleting to null', () => {
        const stateService = TestBed.inject(StateService);
        stateService.estimatesForProjectStatus$ = of(ProjectStatus.DeleteAllEstimatesForProjectFailed)

        component.projectIdDeleting = "1234569";
        component.initialLoadDone = true;
        component.isDataLoaded = false;

        fixture.detectChanges();
        component.ngOnInit();

        expect(component.isDataLoaded).toEqual(true);
        expect(component.projectIdDeleting).toBeNull();
      });

      it('should not modify isDataLoaded if component is NOT done loading, and setprojectIdDeleting to null', () => {
        const stateService = TestBed.inject(StateService);
        stateService.estimatesForProjectStatus$ = of(ProjectStatus.DeleteAllEstimatesForProjectFailed)

        component.projectIdDeleting = "1234569";
        component.initialLoadDone = false;
        component.isDataLoaded = false;

        fixture.detectChanges();
        component.ngOnInit();

        expect(component.isDataLoaded).toEqual(false);
        expect(component.projectIdDeleting).toBeNull();
      });

    });

    it('should clear the selected estimate', () => {
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'clearSelectedEstimate')

      fixture.detectChanges();
      component.ngOnInit();

      expect(stateService.clearSelectedEstimate).toHaveBeenCalled();
    });
  });

  describe('busy spinner', () => {
    it('should show a large spinner when data is loading', fakeAsync(() => {
      component.isDataLoaded = false;
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(spinner.mepSpinner).toBeTruthy();
      expect(spinner.mepSpinnerSize).toEqual('large');
      expect(spinner.mepSpinnerPosition).toEqual('centre');
    }));

    it('should not show a spinner when data is loaded', fakeAsync(() => {
      component.isDataLoaded = true;
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(spinner.mepSpinner).toBeFalsy();
    }));

  });


  describe('clearSelectedItem', () => {
    it('should deselect on the grid, clear selected project values, and set toolbarItemDisabled to true', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      const deselectProjSpy = spyOn(projectsFacade, 'selectProject');
      const clearProjUsersSpy = spyOn(projectsFacade, 'clearSelectedProjectUsers');
      component.mepGrid = <any>{
        dxGrid: {
          instance: {
            deselectAll(){}
          }
        }
      }
      const gridSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
      component.selectedProject = <any>{id: "test"};
      component.toolbarItemDisabled$.next(false);

      component.clearSelectedItem();

      expect(component.toolbarItemDisabled$.value).toEqual(true);
      expect(gridSpy).toHaveBeenCalled();
      expect(component.selectedProject).toBeUndefined();
      expect(deselectProjSpy).toHaveBeenCalledWith(undefined);
      expect(clearProjUsersSpy).toHaveBeenCalled();
    });
  });

  describe('onRowDblClick', () => {
    it('should call selectProject on the projectsFacade and navigate to estimates/{projectId}', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectProject = jasmine.createSpy('selectProject');

      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      const routerStub = <Router>TestBed.inject(Router);
      const routeSpy = spyOn(routerStub, 'navigateByUrl');
      const expected = "test";
      const fakeEvent = { data: { id: expected } };

      component.onRowDblClick(fakeEvent);

      expect(projectsFacade.selectProject).toHaveBeenCalledWith(expected);
      expect(routeSpy).toHaveBeenCalledWith(`/estimates/${expected}`);
    });
  });

  describe('setLoadingDone', () => {
    it('should hide the spinner if component is not done with its initial load', () => {
      component.isDataLoaded = false;
      component.initialLoadDone = false;

      component.setLoadingDone();
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(component.isDataLoaded).toBe(true);
      expect(component.initialLoadDone).toBe(true);
      expect(spinner.mepSpinner).toBeFalsy();
    });

    it('should do nothing to spinner if the component has completed its initial load', () => {
      component.isDataLoaded = true;
      component.initialLoadDone = true;

      component.setLoadingDone();
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(component.isDataLoaded).toBe(true);
      expect(component.initialLoadDone).toBe(true);
      expect(spinner.mepSpinner).toBeFalsy();
    });
  });

  describe('TrialUser', () => {
    it('should set create tooltip text if isTrialUser is true', () => {
      component.isTrialUser$ = of(true);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      component.getCreateTooltip();

      expect(translateSpy).toHaveBeenCalledWith('projects.createDisabledTooltip');
    });

    it('should not set create tooltip text if isTrialUser is false', () => {
      component.isTrialUser$ = of(false);
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      component.getCreateTooltip();

      expect(translateSpy).not.toHaveBeenCalled();
    });

    it('should not set create tooltip text if isTrialUser is undefined', () => {
      component.isTrialUser$ = of();
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate');

      component.getCreateTooltip();

      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

});
