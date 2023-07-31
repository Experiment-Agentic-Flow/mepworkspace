import { Directive, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectModel, ProjectResponse, ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultLinkToolbarItem, MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService, MockDirective } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { StateService as ProjectSharedFeatureStateServiceInterface } from '../../application-services/state.service';
import { ProjectsGridConfig } from './configuration/projects-grid.config';
import { ProjectsComponent } from './projects.component';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;

  const router: Router = <any>{
    navigateByUrl() {},
  };

  const allUserProjects = [
    {
      name: 'Westminster Building',
      startDate: new Date(2021, 6, 4),
      endDate: new Date(2021, 7, 4),
      lastVisited: new Date(2021, 6, 25),
      modifiedOn: new Date(2021, 6, 20),
      createdOn: new Date(2021, 6, 20),
      modifiedBy: 'Ken Adams',
    },
    {
      name: 'Project 1',
      startDate: new Date(2021, 4, 3),
      endDate: new Date(2021, 7, 4),
      lastVisited: new Date(2021, 6, 25),
      modifiedOn: new Date(2021, 6, 21),
      createdOn: new Date(2021, 6, 21),
      modifiedBy: 'Ken Adams',
    },
    {
      name: 'Project 2',
      startDate: new Date(2020, 11, 4),
      endDate: new Date(2021, 3, 31),
      lastVisited: new Date(2021, 6, 25),
      modifiedOn: new Date(2021, 6, 22),
      createdOn: new Date(2021, 6, 22),
      modifiedBy: 'Ken Adams',
    },
    {
      name: 'Project 3',
      startDate: new Date(2021, 2, 28),
      endDate: new Date(2021, 7, 4),
      lastVisited: new Date(2021, 6, 25),
      modifiedOn: new Date(2021, 6, 23),
      createdOn: new Date(2021, 6, 23),
      modifiedBy: 'Ken Adams',
    },
    {
      name: 'Project 4',
      startDate: new Date(2021, 5, 19),
      endDate: new Date(2021, 7, 4),
      lastVisited: new Date(2021, 6, 25),
      modifiedOn: new Date(2021, 6, 24),
      createdOn: new Date(2021, 6, 24),
      modifiedBy: 'Ken Adams',
    },
  ];

  @Directive({ selector: '[mepSpinner]' })
  class MepSpinnerDirectiveStub {
    @Input() mepSpinner;
    @Input() mepSpinnerSize;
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
      accountId$: of('ACC_123456'),
      estimatesForProjectStatus$: of(ProjectStatus.Undefined),
      userId$: of('asdf42'),
      deleteAllEstimatesForProject(projectId) {},
      clearSelectedEstimate() {},
      hasEstimatesWithoutAProject$: of(true),
      isProjectAddressVisible$: of(false),
    };

    const projectsFacadeStub = <any>{
      loadCustomerProjects() {},
      setCustomersConnectLicenseId() {},
      get allUserProjects$() {
        return of(allUserProjects);
      },
      projectStatus$: of(ProjectStatus.Undefined),
      selectedProject$: EMPTY,
      deleteProject() {},
      deleteAddress() {},
      loadAddress() {},
      selectProject() {},
      loadUsersForProject() {},
      clearSelectedProjectUsers() {},
    };

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        ProjectsComponent,
        MepSpinnerDirectiveStub,
        MockComponent(MEPGridComponent),
        MockComponent(MepToolbarComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: ProjectsGridConfig, useFactory: () => projectsGridConfigStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: ProjectSharedFeatureStateServiceInterface, useFactory: () => stateServiceStub },
        { provide: Router, useFactory: () => router },
        {
          provide: MepDialogService,
          useFactory: () => MockService(MepDialogService, { deleteConfirmation() {} } as any),
        },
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

  describe('gridOptions configurations', () => {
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
          searchPanel: {
            visible: true,
            width: 240,
            placeholder: 'projects.searchProject',
          },
        })
      );
    });

    it('should configure the ToolBar on the Grid', () => {
      expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
        jasmine.objectContaining({
          template: 'deleteAction',
          location: 'after',
          disableItem$: component.toolbarItemDisabled$,
          tooltipText$: component.deleteTooltipText$,
        })
      );
      expect(component.gridOptions.toolbarOptions.items[1]).toEqual(
        jasmine.objectContaining({
          template: 'editAction',
          location: 'after',
          disableItem$: component.toolbarItemDisabled$,
          tooltipText$: component.editTooltipText$,
        })
      );
      expect(component.gridOptions.toolbarOptions.items[2]).toEqual(
        jasmine.objectContaining({
          template: 'createAction',
          location: 'after',
        })
      );
    });

    it('should configure the ToolBar on the Grid and add @Input additionalGridToolbarItems', () => {
      component.additionalGridToolbarItems = [
        {
          ...defaultLinkToolbarItem,
          id: 'estimatesWithoutProjectsLink',
          url: '/estimates/noproject',
          location: 'after',
          hideItem$: of(false),
        },
      ];
      component.ngOnInit();

      expect(component.gridOptions.toolbarOptions.visible).toEqual(true);
      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
        jasmine.objectContaining({
          template: 'linkAction',
          location: 'after',
          url: '/estimates/noproject',
          id: 'estimatesWithoutProjectsLink',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[1]).toEqual(
        jasmine.objectContaining({
          template: 'deleteAction',
          location: 'after',
          disableItem$: component.toolbarItemDisabled$,
          tooltipText$: component.deleteTooltipText$,
        })
      );
      expect(component.gridOptions.toolbarOptions.items[2]).toEqual(
        jasmine.objectContaining({
          template: 'editAction',
          location: 'after',
          disableItem$: component.toolbarItemDisabled$,
          tooltipText$: component.editTooltipText$,
        })
      );
      expect(component.gridOptions.toolbarOptions.items[3]).toEqual(
        jasmine.objectContaining({
          template: 'createAction',
          location: 'after',
        })
      );
    });

    describe('onToolbarPreparing', () => {
      it('should add the search panel to the beginning of the toolbar', () => {
        const args = <any>{ toolbarOptions: { items: [{ location: 'before', name: 'searchPanel' }] } };

        component.gridOptions.onToolbarPreparing(args);
        fixture.detectChanges();

        expect(args.toolbarOptions.elementAttr.id).toEqual('projectsListsGrid');
        expect(args.toolbarOptions.items[0]).toEqual({ location: 'before', name: 'searchPanel' });
      });
    });

    it('should set the datasource to the test data in projectsFacadeStub', () => {
      expect(component.gridOptions.dataSource[0].name).toEqual('Westminster Building');
      expect(component.gridOptions.dataSource[1].name).toEqual('Project 1');
      expect(component.gridOptions.dataSource[2].name).toEqual('Project 2');
      expect(component.gridOptions.dataSource[3].name).toEqual('Project 3');
      expect(component.gridOptions.dataSource[4].name).toEqual('Project 4');
    });

    it('should have the spinner disabled by default', () => {
      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);

      expect(mepGrid.isLoadPanelDisabled).toEqual(true);
    });

    it('should configure the pager and paging on the Grid from the SX 2.0 project', () => {
      fixture = TestBed.createComponent(ProjectsComponent);

      let component = fixture.componentInstance;
      component.customGridOptions = {
        pager: {
          allowedPageSizes: [25, 50, 100],
          visible: true,
          showPageSizeSelector: true,
        },
        paging: {
          enabled: true,
          pageIndex: 0,
          pageSize: 25,
        },
      };

      fixture.detectChanges();

      expect(component.gridOptions).toEqual(
        jasmine.objectContaining({
          paging: {
            enabled: true,
            pageIndex: 0,
            pageSize: 25,
          },
          pager: {
            allowedPageSizes: [25, 50, 100],
            visible: true,
            showPageSizeSelector: true,
          },
        })
      );
    });

    it('should configure only the default pageSize on the Grid from the MEP Estimation project', () => {
      expect(component.gridOptions).toEqual(
        jasmine.objectContaining({
          paging: {
            pageSize: 100,
          },
        })
      );
    });
  });

  describe('Toolbar Item', () => {
    it('Create Project item should set isManageProjectPopUpVisible and isNewProject to true', () => {
      component.isManageProjectPopUpVisible = false;
      component.isNewProject = false;
      component.gridOptions.toolbarOptions.items[2].itemClicked('test');
      expect(component.isManageProjectPopUpVisible).toEqual(true);
      expect(component.isNewProject).toEqual(true);
    });

    it('Edit item should call editProject to true', () => {
      component.isManageProjectPopUpVisible = false;
      const editSpy = spyOn(component, 'editProject');
      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'editAction');
      item.itemClicked('test');
      expect(editSpy).toHaveBeenCalled();
    });

    it('Delete item should call deleteProject with the selectedProject', () => {
      component.isManageProjectPopUpVisible = false;
      component.selectedProject = { id: '123456' } as ProjectModel;
      const deleteSpy = spyOn(component, 'deleteProject').and.returnValue();

      const item = component.gridOptions.toolbarOptions.items.find((x) => x.template === 'deleteAction');
      item.itemClicked('test');

      expect(deleteSpy).toHaveBeenCalledWith(component.selectedProject);
    });
  });

  describe('editProject', () => {
    it('should set isNewProject to false and isManageProjectPopUpVisible to true', () => {
      component.isManageProjectPopUpVisible = false;
      component.isNewProject = true;
      component.selectedProject = <any>{ id: 'test' };
      const emitSpy = spyOn(component.editClickEvent, 'emit');

      component.editProject();

      expect(emitSpy).toHaveBeenCalled();
      expect(component.isManageProjectPopUpVisible).toBe(true);
      expect(component.isNewProject).toBe(false);
    });
  });

  describe('deleteProject', () => {
    it('should call deleteConfirmation', async () => {
      const dialogService = TestBed.inject(MepDialogService);
      const deleteSpy = spyOn(dialogService, 'deleteConfirmation').and.returnValue({
        afterClosed$: of(false),
      });

      component.deleteProject(<any>'123456');

      await fixture.whenStable();

      expect(deleteSpy).toHaveBeenCalled();
    });

    it('should call deleteProject on the facade passing the project id if confirmation is true and set isDataLoaded to false and projectIdDeleting to the project id', async () => {
      const dialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });
      const projectsFacade = TestBed.inject(ProjectsFacade);
      const projectsFacadeSpy = spyOn(projectsFacade, 'deleteProject');
      component.isDataLoaded = true;

      component.deleteProject(<any>{ id: '123456' });
      await fixture.whenStable();

      expect(projectsFacadeSpy).toHaveBeenCalledWith('123456');
      expect(component.isDataLoaded).toEqual(false);
      expect(component.projectIdDeleting).toEqual('123456');
    });

    it('should not call deleteProject on the facade or set isDataLoaded to false if confirmation is false ', async () => {
      const dialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(false) });
      const projectsFacade = TestBed.inject(ProjectsFacade);
      const projectsFacadeSpy = spyOn(projectsFacade, 'deleteProject');
      component.isDataLoaded = true;

      component.deleteProject(<any>{ id: '123456' });

      await fixture.whenStable();

      expect(projectsFacadeSpy).not.toHaveBeenCalled();
      expect(component.isDataLoaded).toEqual(true);
    });

    it('should delete the address when project is deleted and isProjectAddressVisible is true', async () => {
      const dialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'deleteConfirmation').and.returnValue({ afterClosed$: of(true) });

      const projectsFacade = TestBed.inject(ProjectsFacade);
      const projectsFacadeSpy = spyOn(projectsFacade, 'deleteProject');
      const addressFacadeSpy = spyOn(projectsFacade, 'deleteAddress');

      component.addressUuid = '1';
      component.isDataLoaded = component.isProjectAddressVisible = true;
      component.deleteProject(<any>{ id: '123456' });
      await fixture.whenStable();

      expect(projectsFacadeSpy).toHaveBeenCalledWith('123456');
      expect(addressFacadeSpy).toHaveBeenCalledWith('1');
      expect(component.isDataLoaded).toEqual(false);
      expect(component.projectIdDeleting).toEqual('123456');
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
      const testProjectArray = [
        {
          id: 'testId',
        },
      ] as ProjectModel[];
      component.onProjectSelected(testProjectArray);

      expect(component.selectedProject.id).toEqual('testId');
    });

    it('should set the addressUuid with the value of selectedProject', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      const projectResponse = {
        id: 'testId',
        address: {
          text: 'addressId',
        },
      } as ProjectResponse;

      const projectArray = [
        {
          id: 'testId',
        },
      ] as ProjectModel[];

      projectsFacade.selectedProject$ = of(projectResponse);
      component.onProjectSelected(projectArray);

      expect(component.selectedProject.id).toEqual('testId');
      expect(component.addressUuid).toEqual('addressId');
    });

    it('should load address when isProjectAddressVisible is true', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      const addressFacadeSpy = spyOn(projectsFacade, 'loadAddress');

      component.isProjectAddressVisible = true;
      component.addressUuid = '123';

      const testProjectArray = [
        {
          id: 'testId',
        },
      ] as ProjectModel[];
      component.onProjectSelected(testProjectArray);

      expect(addressFacadeSpy).toHaveBeenCalledWith('123');
    });
  });

  describe('current user rights on current Selected Project', () => {
    it('ADMIN - should enable the delete and edit buttons and set the tooltip on the delete and edit buttons to blank', () => {
      component.selectedProject = null;
      const testProjectArray = [
        {
          id: 'testId',
          currentUserRole: 'ADMIN',
        },
      ] as ProjectModel[];
      component.toolbarItemDisabled$.next(true);
      component.deleteTooltipText$.next('test delete');
      component.editTooltipText$.next('test edit');

      component.onProjectSelected(testProjectArray);

      expect(component.selectedProject.id).toEqual('testId');
      expect(component.toolbarItemDisabled$.value).toEqual(false);
      expect(component.deleteTooltipText$.value).toEqual('');
      expect(component.editTooltipText$.value).toEqual('');
    });

    it('USER - should disable the delete and edit buttons and set the tooltip on the delete and edit buttons', () => {
      component.selectedProject = null;
      const testProjectArray = [
        {
          id: 'testId',
          currentUserRole: 'USER',
        },
      ] as ProjectModel[];
      component.toolbarItemDisabled$.next(false);
      component.deleteTooltipText$.next('');
      component.editTooltipText$.next('');

      component.onProjectSelected(testProjectArray);

      expect(component.selectedProject.id).toEqual('testId');
      expect(component.toolbarItemDisabled$.value).toEqual(true);
      expect(component.deleteTooltipText$.value).toEqual('projects.dontHavePermissionToDeleteTheProject');
      expect(component.editTooltipText$.value).toEqual('projects.dontHavePermissionToEditTheProject');
    });
  });

  describe('setToolbarItems', () => {
    it('should configure the ToolBar', () => {
      component.setEmptyGridToolbarItems();

      expect(component.toolbarItems[0]).toEqual(
        jasmine.objectContaining({
          template: 'createAction',
          location: 'after',
        })
      );
    });

    it('should configure the toolBar and add @Input additionalEmptyGridToolbarItems', () => {
      component.additionalEmptyGridToolbarItems = [
        {
          ...defaultLinkToolbarItem,
          id: 'estimatesWithoutProjectsLink',
          url: '/estimates/noproject',
          location: 'after',
          hideItem$: of(false),
        },
      ];
      component.setEmptyGridToolbarItems();

      expect(component.toolbarItems[0]).toEqual(
        jasmine.objectContaining({
          template: 'linkAction',
          location: 'after',
          url: '/estimates/noproject',
          id: 'estimatesWithoutProjectsLink',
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

      component.setEmptyGridToolbarItems();

      expect(translateSpy).toHaveBeenCalledWith('projects.createProject');
    });

    it('should call getCreateText on setToolbarItems call', () => {
      const getSpy = spyOn(component, 'getCreateText');

      component.setEmptyGridToolbarItems();

      expect(getSpy).toHaveBeenCalledTimes(1);
    });

    it('should call createProject on itemClicked', () => {
      const getSpy = spyOn(component, 'createProject');

      component.setEmptyGridToolbarItems();
      component.toolbarItems[0].itemClicked('test');

      expect(getSpy).toHaveBeenCalledTimes(1);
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
    it("should get the current user's userId (uuid) from the users license", () => {
      const fixture = TestBed.createComponent(ProjectsComponent);

      fixture.detectChanges();

      expect(component.currentUserId).toBe('asdf42');
    });

    it('should call setLoadingDone() if there are no projects', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      spyOnProperty(projectsFacade, 'allUserProjects$').and.returnValue(of([]));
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

    it('should not set hasProjects to true if projects does not have a length greater than 0 and call clear selectedItem', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      spyOnProperty(projectsFacade, 'allUserProjects$').and.returnValue(of([]));
      const clearSpy = spyOn(component, 'clearSelectedItem').and.returnValue();
      component.hasProjects = false;

      fixture.detectChanges();
      component.ngOnInit();

      expect(clearSpy).toHaveBeenCalled();
      expect(component.hasProjects).toBeFalsy();
    });

    it('should not set hasProjects to true if projects is null', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      spyOnProperty(projectsFacade, 'allUserProjects$').and.returnValue(of(null));
      component.hasProjects = false;

      fixture.detectChanges();
      component.ngOnInit();

      expect(component.hasProjects).toBeFalsy();
    });
  });

  describe('delete project failed', () => {
    it('should set isDataLoaded to true and projectIdDeleting to null ', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.projectStatus$ = of(ProjectStatus.DeleteProjectFailed);
      component.projectIdDeleting = '56789';
      component.isDataLoaded = false;

      fixture.detectChanges();
      component.ngOnInit();

      expect(component.isDataLoaded).toBe(true);
      expect(component.projectIdDeleting).toBeNull();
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
            deselectAll() {},
          },
        },
      };
      const gridSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');
      component.selectedProject = <any>{ id: 'test' };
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
    it('should output rowDbClickEvent', () => {
      const fakeEvent = { value: true };

      component.rowDbClickEvent.subscribe((value) => {
        expect(value).toEqual(fakeEvent);
      });

      component.onRowDblClick(fakeEvent);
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
});
