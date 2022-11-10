import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';
import {
  ManageProjectComponent as SharedManageProjectComponent,
  ProjectsComponent as SharedProjectsComponent,
} from '@hcworkspace/shared/platform/projects/feature';
import { MockComponent, MockService } from 'ng-mocks';

import { ManageProcurementProjectComponent } from '../../../components/manage-procurement-project/manage-procurement-project.component';
import { ProjectsComponent } from './projects.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { DotNetRequestMessageService } from 'web-browser-bridge';

describe('ProjectsComponent', () => {
  const projectsGridStub = <any>{
    toolbarItemDisabled$: of('toolbarItemDisabled'),
    createProject: () => {},
    editProject: () => {},
    setEmptyGridToolbarItems: () => {},
    gridOptions: {
      toolbarOptions: {
        items: [
          {
            template: 'createAction',
            itemClicked: (e) => {},
          },
          {
            template: 'editAction',
            itemClicked: (e) => {},
          },
        ],
      },
    },
  };

  const projectsFacadeStub = <any>{
    selectProject() {},
    clearSelectedProjectUsers() {},
    getProject() {},
    selectedProjectId$: of('selectedProjectId'),
    allUserProjects$: of(['allUserProjects']),
  };

  beforeEach(async () => {
    const routerStub: Router = <any>{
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

    await TestBed.configureTestingModule({
      declarations: [
        ProjectsComponent,
        MockComponent(SharedProjectsComponent),
        MockComponent(SharedManageProjectComponent),
        MockComponent(ManageProcurementProjectComponent),
      ],
      providers: [
        {
          provide: SharedProjectsDesktopUiProjectsFacade,
          useFactory: () => MockService(SharedProjectsDesktopUiProjectsFacade, projectsFacadeStub),
        },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: SharedProjectsComponent, useFactory: () => projectsGridStub },
        { provide: DotNetRequestMessageService, useFactory: () => MockService(DotNetRequestMessageService) },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ProjectsComponent);
    const component = fixture.componentInstance;
    component.projectsGrid = projectsGridStub;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('On init', () => {
    let projectsFacade;
    let fixture;
    let component;
    let projectsGrid;

    beforeEach(() => {
      projectsFacade = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      projectsGrid = TestBed.inject(SharedProjectsComponent);
      fixture = TestBed.createComponent(ProjectsComponent);
      component = fixture.componentInstance;
      component.projectsGrid = projectsGrid;
      component.projectsFacade = projectsFacade;
    });

    [
      [true, false, true],
      [false, true, false],
      [false, false, false],
      [true, true, true],
    ].forEach((scenario) => {
      it('toolbarItemDisabled$ should be set with projectsGrid.toolbarItemDisabled$', () => {
        const projectsGridStub = <any>{
          toolbarItemDisabled$: of(scenario[0]),
        };
        component.projectsGrid = projectsGridStub;
        component.toolbarItemDisabled$ = new BehaviorSubject(scenario[1]);
        fixture.detectChanges();

        expect(component.toolbarItemDisabled$.value).toBe(scenario[2]);
      });
    });

    [
      [null, true],
      [undefined, true],
      ["", true],
      ["test", false]
    ].forEach((scenario) => {
      it('isNoProjectSelected$ should be set with the boolean inverse of selectedProjectId', () => {
        const projectsFacadeStub = <any>{
          selectedProjectId$: of(scenario[0]),
          allUserProjects$: <any>of([])
        };
        component.projectsFacade = projectsFacadeStub;
        fixture.detectChanges();

        expect(component.isNoProjectSelected$.value).toBe(scenario[1]);
      });
    });

    it('should call setProjectToolbarItems', () => {
      const setSpy = spyOn(component, 'setProjectToolbarItems');
      fixture.detectChanges();

      expect(setSpy).toHaveBeenCalledTimes(1);
    });

    it('should call setTooltips', () => {
      const projectsGridStub = <any>{
        toolbarItemDisabled$: of(true),
      };
      component.projectsGrid = projectsGridStub;
      const setSpy = spyOn(component, 'setTooltips');
      fixture.detectChanges();

      expect(setSpy).toHaveBeenCalled();
    });

    it('should overwrite projectsGrid.setToolbarOrder', () => {
      const setSpy = spyOn(component, 'setToolbarOrder');
      fixture.detectChanges();

      component.projectsGrid.setToolbarOrder();

      expect(setSpy).toHaveBeenCalledTimes(1);
    });

    it('should call setEmptyGridToolbarItems if there are no projects', () => {
      projectsFacade.allUserProjects$ = <any>of([]);
      const setSpy = spyOn(component, 'setEmptyGridToolbarItems');
      fixture.detectChanges();

      expect(setSpy).toHaveBeenCalledTimes(1);
    });

    it('should not call setEmptyGridToolbarItems if there are projects', () => {
      projectsFacade.allUserProjects$ = <any>of(['test']);
      const setSpy = spyOn(component, 'setEmptyGridToolbarItems');
      fixture.detectChanges();

      expect(setSpy).not.toHaveBeenCalled();
    });
  });

  describe('Toolbar Items', () => {
    let projectsFacade;
    let fixture;
    let component;
    let projectsGrid;

    beforeEach(() => {
      projectsFacade = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      projectsGrid = TestBed.inject(SharedProjectsComponent);
      fixture = TestBed.createComponent(ProjectsComponent);
      component = fixture.componentInstance;
      component.projectsGrid = projectsGrid;
      component.projectsFacade = projectsFacade;
    });

    it('should call editProject when edit button clicked', () => {
      component.projectsGrid = projectsGridStub;

      const editSpy = spyOn(projectsGridStub, 'editProject');

      component.setProjectToolbarItems();
      component.setToolbarOrder();

      const item = component.toolbarItems.find((x) => x.template === 'editAction');
      item.itemClicked(null);

      expect(editSpy).toHaveBeenCalled();
    });

    it('should call selectProject when select project button is clicked', () => {
      fixture.detectChanges();

      const selectSpy = spyOn(component, 'selectProject').and.callThrough();

      component.setProjectToolbarItems();
      component.setToolbarOrder();

      const item = component.toolbarItems.find((x) => x.template === 'selectAction');
      item.itemClicked(null);

      expect(selectSpy).toHaveBeenCalled();
    });

    it('should call create when create project is clicked', () => {
      component.projectsGrid = projectsGridStub;

      const createSpy = spyOn(projectsGridStub, 'createProject');

      component.setProjectToolbarItems();
      component.setToolbarOrder();

      const item = component.toolbarItems.find((x) => x.template === 'createAction');
      item.itemClicked(null);

      expect(createSpy).toHaveBeenCalled();
    });

    it('should call create when create project is clicked on empty projects grid', () => {
      component.projectsGrid = projectsGridStub;

      const createSpy = spyOn(component, 'createProject');

      component.setProjectToolbarItems();
      component.setEmptyGridToolbarItems();

      const item = component.projectsGrid.toolbarItems.find((x) => x.template === 'createAction');
      item.itemClicked(null);

      expect(createSpy).toHaveBeenCalled();
    });

    it('should enable selectProject when a project is selected', () => {
      fixture.detectChanges();
      component.isNoProjectSelected$.next(false);

      component.setProjectToolbarItems();
      component.setToolbarOrder();

      const item = component.toolbarItems.find((x) => x.template === 'selectAction');

      expect(item.disableItem$.value).toBe(false);
    });

    it('should disable selectProject when no project is selected', () => {
      fixture.detectChanges();
      component.isNoProjectSelected$.next(true);

      component.setProjectToolbarItems();
      component.setToolbarOrder();

      const item = component.toolbarItems.find((x) => x.template === 'selectAction');

      expect(item.disableItem$.value).toBe(true);
    });

    it('should set the tooltipText for editItem and selectItem', () => {
      component.projectsGrid = projectsGridStub;

      component.editTooltipText$.next('edit');
      component.selectTooltipText$.next('select');

      component.setProjectToolbarItems();
      component.setToolbarOrder();

      const editAction = component.toolbarItems.find((x) => x.template === 'editAction');
      const selectAction = component.toolbarItems.find((x) => x.template === 'selectAction');

      expect(editAction.tooltipText$.value).toEqual('edit');
      expect(selectAction.tooltipText$.value).toEqual('select');
    });
  });

  describe('onChildGridRowDblClick', () => {
    it('should call selectProject on the component', () => {
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      const selectSpy = spyOn(component, 'selectProject');

      component.onChildGridRowDblClick(null);

      expect(selectSpy).toHaveBeenCalled();
    });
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

    it('should send the OnStartProjectEdit message and set the token', () => {
      const projectsFacade = TestBed.inject(SharedProjectsDesktopUiProjectsFacade);
      const messageHandler = TestBed.inject(DotNetRequestMessageService);
      const onEditSpy = spyOn(messageHandler, 'sendRequest').and.returnValue('test');
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;

      const clickEvent = { projectId: 'test' };
      component.onEditClick(clickEvent);

      expect(component.token).toEqual('test');
      expect(onEditSpy).toHaveBeenCalledWith('OnStartProjectEdit');
    });
  });

  describe('createProject', () => {
    it('should dispatch an action from the grid to create the project', () => {
      const projectsGrid = TestBed.inject(SharedProjectsComponent);
      const createProjectSpy = spyOn(projectsGrid, 'createProject');
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      component.projectsGrid = projectsGrid;

      component.createProject();

      expect(createProjectSpy).toHaveBeenCalled();
    });

    it('should send the OnStartProjectCreate message and set the token', () => {
      const projectsGrid = TestBed.inject(SharedProjectsComponent);
      const messageHandler = TestBed.inject(DotNetRequestMessageService);
      const createProjectSpy = spyOn(projectsGrid, 'createProject').and.callFake(() => {});
      const onCreateSpy = spyOn(messageHandler, 'sendRequest').and.returnValue('test');
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;

      component.createProject();

      expect(component.token).toEqual('test');
      expect(onCreateSpy).toHaveBeenCalledWith('OnStartProjectCreate');
    });
  });

  describe('selectProject', () => {
    it('should send the OnProjectSelected message with the selectedProjectId', () => {
      const messageHandler = TestBed.inject(DotNetRequestMessageService);
      const selectSpy = spyOn(messageHandler, 'sendRequest');
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      component.selectedProjectId = 'test';

      component.selectProject();

      expect(selectSpy).toHaveBeenCalledWith('OnProjectSelected', ['test']);
    });
  });

  describe('setTooltips', () => {
    it('should translate the strings as expected if toolbarItemDisabled and isNoProjectSelected are true', () => {
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      const translateService = TestBed.inject(TranslocoService);
      let counter = 0;
      const translateSpy = spyOn(translateService, 'translate').and.callFake(() => {
        return `call ${counter++}` as any;
      });

      component.toolbarItemDisabled$.next(true);
      component.isNoProjectSelected$.next(true);

      component.setTooltips();

      expect(translateSpy.calls.argsFor(0)[0]).toEqual('procurementProjects.editProjectDisabledTooltip');
      expect(translateSpy.calls.argsFor(1)[0]).toEqual('procurementProjects.selectProjectTooltip');

      expect(component.editTooltipText$.value).toEqual('call 0');
      expect(component.selectTooltipText$.value).toEqual('call 1');
    });

    it('should translate the strings as expected if toolbarItemDisabled and isNoProjectSelected are false', () => {
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      const translateService = TestBed.inject(TranslocoService);
      let counter = 0;
      const translateSpy = spyOn(translateService, 'translate').and.callFake(() => {
        return `call ${counter++}` as any;
      });

      component.toolbarItemDisabled$.next(false);
      component.isNoProjectSelected$.next(false);

      component.setTooltips();

      expect(translateSpy.calls.argsFor(0)[0]).toEqual('procurementProjects.editProjectTooltip');
      expect(translateSpy.calls.argsFor(1)[0]).toEqual('procurementProjects.selectProject');

      expect(component.editTooltipText$.value).toEqual('call 0');
      expect(component.selectTooltipText$.value).toEqual('call 1');
    });

    it('should translate the strings as expected if toolbarItemDisabled is true and isNoProjectSelected is false', () => {
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      const translateService = TestBed.inject(TranslocoService);
      let counter = 0;
      const translateSpy = spyOn(translateService, 'translate').and.callFake(() => {
        return `call ${counter++}` as any;
      });

      component.toolbarItemDisabled$.next(true);
      component.isNoProjectSelected$.next(false);

      component.setTooltips();

      expect(translateSpy.calls.argsFor(0)[0]).toEqual('procurementProjects.editProjectDisabledTooltip');
      expect(translateSpy.calls.argsFor(1)[0]).toEqual('procurementProjects.selectProject');

      expect(component.editTooltipText$.value).toEqual('call 0');
      expect(component.selectTooltipText$.value).toEqual('call 1');
    });

    it('should translate the strings as expected if toolbarItemDisabled is false and isNoProjectSelected is true', () => {
      const fixture = TestBed.createComponent(ProjectsComponent);
      const component = fixture.componentInstance;
      const translateService = TestBed.inject(TranslocoService);
      let counter = 0;
      const translateSpy = spyOn(translateService, 'translate').and.callFake(() => {
        return `call ${counter++}` as any;
      });

      component.toolbarItemDisabled$.next(false);
      component.isNoProjectSelected$.next(true);

      component.setTooltips();

      expect(translateSpy.calls.argsFor(0)[0]).toEqual('procurementProjects.editProjectTooltip');
      expect(translateSpy.calls.argsFor(1)[0]).toEqual('procurementProjects.selectProjectTooltip');

      expect(component.editTooltipText$.value).toEqual('call 0');
      expect(component.selectTooltipText$.value).toEqual('call 1');
    });
  });
});
