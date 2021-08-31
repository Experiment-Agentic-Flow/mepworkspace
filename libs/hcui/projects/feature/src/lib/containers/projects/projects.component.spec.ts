import { Directive, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ProjectsGridConfig } from './configuration/projects-grid.config';
import { BusyDirective } from '@hcworkspace/utils-common';
import { ProjectsComponent } from './projects.component';
import { MockComponent } from 'ng-mocks';
import { ManageProjectComponent } from '../../components/manage-project/manage-project.component';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { StateService } from '../../application-services/state.service';
import { ProjectModel } from '@hcworkspace/hcui/projects/model';
import { getTestScheduler, cold } from 'jasmine-marbles';
import { By } from '@angular/platform-browser';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;

  const stateServiceStub = <any>{
   accountId$: of("ACC_123456")
  }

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
    const projectsFacadeStub = <any>{
     loadCustomerProjects() {},
     setCustomersConnectLicenseId() {},
     get allUserProjects$() {
      return of(allUserProjects);
     }
    }

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        ProjectsComponent,
        MockComponent(ManageProjectComponent),
        MockComponent(BusyDirective),
        MockComponent(MEPGridComponent),
      ],
      providers: [
        { provide: ProjectsGridConfig, useFactory: () => projectsGridConfigStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub }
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
          template: 'deleteAction',
          location: 'after',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[1]).toEqual(
        jasmine.objectContaining({
          template: 'editAction',
          location: 'after',
        })
      );
      expect(component.gridOptions.toolbarOptions.items[2]).toEqual(
        jasmine.objectContaining({
          template: 'createAction',
          location: 'after',
        })
      );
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
  });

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
    component.gridOptions.toolbarOptions.items[2].itemClicked('test');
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
  });

  describe('NgOninit', () => {
    it('should get the AccountId from the users license and the call setCustomersConnectLicenseId on the projects facade', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      const projectsFacadeSpy = spyOn(projectsFacade, "setCustomersConnectLicenseId");
      const fixture = TestBed.createComponent(ProjectsComponent);

      fixture.detectChanges();

      expect(projectsFacadeSpy).toHaveBeenCalledWith("ACC_123456");
    });
  });

  describe('OnContentReady', () => {
    it('should prepare no data text on content ready', fakeAsync(() => {
      const grid = document.createElement('div');
      const noDataDiv = document.createElement('div');
      noDataDiv.className = 'dx-datagrid-nodata';
      noDataDiv.innerHTML = 'noDataText';
      grid.append(noDataDiv);

      const noDataContainerDiv = document.createElement('div');
      noDataContainerDiv.id = 'noDataContainer';
      noDataContainerDiv.innerHTML = 'noDataText';
      grid.append(noDataContainerDiv);

      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
        },
      };
      const service: ProjectsFacade = TestBed.inject(ProjectsFacade);
      spyOnProperty(service, 'allUserProjects$').and.returnValue(of([]));

      const fixture = TestBed.createComponent(ProjectsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);
      fixture.detectChanges();

      tick(200);

      expect(noDataContainerDiv.innerText).toEqual('noDataText');
    }));

    it('should not prepare no data text on content ready', fakeAsync(() => {
      const grid = document.createElement('div');
      const noDataDiv = document.createElement('div');
      noDataDiv.className = 'dx-datagrid-nodata-demo';
      noDataDiv.innerHTML = 'noDataText';
      grid.append(noDataDiv);
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
        },
      };
      const service: ProjectsFacade = TestBed.inject(ProjectsFacade);
      spyOnProperty(service, 'allUserProjects$').and.returnValue(of(allUserProjects));

      const fixture = TestBed.createComponent(ProjectsComponent);
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(fixture.debugElement.query(By.css('.dx-datagrid-nodata'))).toEqual(null);
    }));
  });
});
