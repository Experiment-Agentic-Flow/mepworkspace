import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';
import {
  ManageProjectComponent as SharedManageProjectComponent,
  ProjectsComponent as SharedProjectsComponent,
} from '@hcworkspace/shared/projects/feature';
import { MockComponent, MockService } from 'ng-mocks';

import { ManageProcurementProjectComponent } from '../../../components/manage-procurement-project/manage-procurement-project.component';
import { ProjectsComponent } from './projects.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { ProjectsGridConfig } from 'libs/shared/projects/feature/src/lib/components/projects-grid/configuration/projects-grid.config';

describe('ProjectsComponent', () => {
  beforeEach(async () => {
    const routerStub: Router = <any>{
      navigateByUrl() {},
    };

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

    const projectsFacadeStub = <any>{
      selectProject() {},
      clearSelectedProjectUsers() {},
      getProject() {},
    };

    const projectsGridStub = <any>{
      toolbarItemDisabled$: of()
    }

    await TestBed.configureTestingModule({
      declarations: [
        ProjectsComponent,
        MockComponent(SharedProjectsComponent),
        MockComponent(SharedManageProjectComponent),
        MockComponent(ManageProcurementProjectComponent),
      ],
      providers: [
        { provide: SharedProjectsDesktopUiProjectsFacade, useFactory: () => MockService(SharedProjectsDesktopUiProjectsFacade, projectsFacadeStub) },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: SharedProjectsComponent, useFactory: () => projectsGridStub },
        { provide: ProjectsGridConfig, useFactory: () => projectsGridConfigStub },
      ],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    const component = fixture.componentInstance;
    const projectsGridStub = <any>{
      toolbarItemDisabled$: of()
    }
    component.projectsGrid = projectsGridStub;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('Toolbar Items', () => {
    it('should call onEditClick when edit button clicked', () => {
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      const projectsGridStub = <any>{
        createProject: () => {}
      } 
      component.projectsGrid = projectsGridStub; 
      component.isManageProjectPopUpVisible = false;
      const editSpy = spyOn(projectsGridStub, 'onEditClick');
      const item = component.projectsGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'editAction');
      item.itemClicked('test');
      expect(editSpy).toHaveBeenCalled();
    });  

    it('should call selectProject when select project button is clicked', () => {
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      component.isManageProjectPopUpVisible = false;
      const selectSpy = spyOn(component, 'selectProject');
      const item = component.projectsGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'selectAction');
      item.itemClicked('test');
      expect(selectSpy).toHaveBeenCalled();
    });  

    it('should call create when create project is clicked', () => {
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      const foundItem =  {     
        itemClicked: () => {
          component.projectsGrid.createProject()
        } 
      };

      const projectsGridStub = <any>{
        createProject: () => {},
        gridOptions: { 
          toolbarOptions: {
            items: {
              template: 'createProject',
              find: () => {return foundItem; }
            }
          }
        }
      };
   //   spyOn(projectsGridStub.gridOptions.toolbarOptions.items, 'find').and.returnValue('createProject');
      component.projectsGrid = projectsGridStub; 
      component.isManageProjectPopUpVisible = false;
      const createSpy = spyOn(projectsGridStub, 'createProject');
      const item = component.projectsGrid.gridOptions.toolbarOptions.items.find((x) => x.template === 'createAction');
      console.log(item);
      item.itemClicked('test');
      expect(createSpy).toHaveBeenCalled();
    }); 
  });

  describe('onChildGridRowDblClick', () => {
    it('should call selectProject on the projectsFacade with the passed in data', () => {
      const projectsFacade = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      const selectSpy = spyOn(projectsFacade, 'selectProject');
      const testObject = {data: {id: "test"}};

      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;

      component.onChildGridRowDblClick(testObject);

      expect(selectSpy).toHaveBeenCalledWith(testObject.data.id);
    })
  });

  describe('onCloseManageProjectPopup', () => {
    it('should set isManageProjectPopupVisible to false and clear selected project users', () => {
      const projectsFacade = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      const clearSelectedProjectUsersSpy = spyOn(projectsFacade, 'clearSelectedProjectUsers').and.callFake(() => {});

      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      component.projectsGrid = <any>{ isManageProjectPopUpVisible: true };

      component.onCloseManageProjectPopup();

      expect(component.projectsGrid.isManageProjectPopUpVisible).toEqual(false);
      expect(clearSelectedProjectUsersSpy).toHaveBeenCalled();
    });
  });

  describe('onEditClick', () => {
    it('should dispatch an action from the facade to get the project', () => {
      const projectsFacade = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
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
