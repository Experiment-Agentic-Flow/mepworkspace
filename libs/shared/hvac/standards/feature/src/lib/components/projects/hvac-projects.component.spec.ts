import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  ManageProjectComponent as SharedManageProjectComponent,
  ProjectsComponent as SharedProjectsComponent,
} from '@hcworkspace/shared/platform/projects/feature';
import { MockComponent, MockService } from 'ng-mocks';

import { HvacProjectsComponent } from './hvac-projects.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { AdditionalProjectFieldsComponent } from './additional-project-fields/additional-project-fields.component';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';

describe('ProjectsComponent', () => {
  const projectsGridStub = <any>{
    toolbarItemDisabled$: of('toolbarItemDisabled'),
    createProject: () => { },
    editProject: () => { },
    setEmptyGridToolbarItems: () => { },
    gridOptions: {
      toolbarOptions: {
        items: [
          {
            template: 'createAction',
            itemClicked: (e) => { },
          },
          {
            template: 'editAction',
            itemClicked: (e) => { },
          },
        ],
      },
    },
  };

  const projectsFacadeStub = <any>{
    selectProject() { },
    clearSelectedProjectUsers() { },
    getProject() { },
    selectedProjectId$: of('selectedProjectId'),
    allUserProjects$: of(['allUserProjects']),
  };

  let hvacFacade: HvacStandardsFacade;

  beforeEach(async () => {
   // hvacFacade = MockService(HvacStandardsFacade);

    const routerStub: Router = <any>{
      navigate() { },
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
      imports: [HvacProjectsComponent,
        MockComponent(SharedProjectsComponent),
        MockComponent(SharedManageProjectComponent),
        MockComponent(AdditionalProjectFieldsComponent),],
      providers: [
        {
          provide: ProjectsFacade,
          useFactory: () => MockService(ProjectsFacade, projectsFacadeStub),
        },
        { provide: HvacStandardsFacade, useValue: hvacFacade },
        { provide: Router, useFactory: () => MockService(Router, routerStub) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: SharedProjectsComponent, useFactory: () => projectsGridStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    TestBed.overrideComponent(HvacProjectsComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA]
      }
    });

    jest.spyOn(hvacFacade, 'loadStandards').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createPressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'createStandard').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'deleteDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'deletePressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editDimension').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editGauge').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editMaterial').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editPressureClass').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'editStandard').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadDimensions').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadMaterials').mockImplementation(() => { });
    jest.spyOn(hvacFacade, 'loadPressureClasses').mockImplementation(() => { });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(HvacProjectsComponent);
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
      projectsFacade = TestBed.inject(ProjectsFacade);
      projectsGrid = TestBed.inject(SharedProjectsComponent);
      fixture = TestBed.createComponent(HvacProjectsComponent);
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
      const setSpy = jest.spyOn(component, 'setProjectToolbarItems');
      fixture.detectChanges();

      expect(setSpy).toHaveBeenCalledTimes(1);
    });

    it('should call setTooltips', () => {
      const projectsGridStub = <any>{
        toolbarItemDisabled$: of(true),
      };
      component.projectsGrid = projectsGridStub;
      const setSpy = jest.spyOn(component, 'setTooltips');
      fixture.detectChanges();

      expect(setSpy).toHaveBeenCalled();
    });

    it('should overwrite projectsGrid.setToolbarOrder', () => {
      const setSpy = jest.spyOn(component, 'setToolbarOrder');
      fixture.detectChanges();

      component.projectsGrid.setToolbarOrder();

      expect(setSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Toolbar Items', () => {
    let projectsFacade;
    let fixture;
    let component;
    let projectsGrid;

    beforeEach(() => {
      projectsFacade = TestBed.inject(ProjectsFacade);
      projectsGrid = TestBed.inject(SharedProjectsComponent);
      fixture = TestBed.createComponent(HvacProjectsComponent);
      component = fixture.componentInstance;
      component.projectsGrid = projectsGrid;
      component.projectsFacade = projectsFacade;
    });

    it('should call editProject when edit button clicked', () => {
      component.projectsGrid = projectsGridStub;

      const editSpy = jest.spyOn(projectsGridStub, 'editProject');

      component.setProjectToolbarItems();
      component.setToolbarOrder();

      const item = component.toolbarItems.find((x) => x.template === 'editAction');
      item.itemClicked(null);

      expect(editSpy).toHaveBeenCalled();
    });

    it('should call selectProject when select project button is clicked', () => {
      fixture.detectChanges();

      const selectSpy = jest.spyOn(component, 'selectProject');

      component.setProjectToolbarItems();
      component.setToolbarOrder();

      const item = component.toolbarItems.find((x) => x.template === 'selectAction');
      item.itemClicked(null);

      expect(selectSpy).toHaveBeenCalled();
    });

    [
      true,
      false
    ].forEach((scenario) => {
      it(`should set selectProject to ${scenario} when isNoProjectSelected$ is ${scenario}`, () => {
        fixture.detectChanges();
        component.isNoProjectSelected$.next(scenario);

        component.setProjectToolbarItems();
        component.setToolbarOrder();

        const item = component.toolbarItems.find((x) => x.template === 'selectAction');

        expect(item.disableItem$.value).toBe(scenario);
      });
    })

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
      const fixture = TestBed.createComponent(HvacProjectsComponent);
      const component = fixture.componentInstance;
      const selectSpy = jest.spyOn(component, 'selectProject');

      component.onChildGridRowDblClick(null);

      expect(selectSpy).toHaveBeenCalled();
    });
  });

  describe('onCloseManageProjectPopup', () => {
    it('should set isManageProjectPopupVisible to false and clear selected project users', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      const clearSelectedProjectUsersSpy = jest.spyOn(projectsFacade, 'clearSelectedProjectUsers').mockImplementation(() => { });

      const fixture = TestBed.createComponent(HvacProjectsComponent);
      const component = fixture.componentInstance;
      component.projectsGrid = <any>{ isManageProjectPopUpVisible: true };

      component.onCloseManageProjectPopup();

      expect(component.projectsGrid.isManageProjectPopUpVisible).toEqual(false);
      expect(clearSelectedProjectUsersSpy).toHaveBeenCalled();
    });
  });

  describe('onEditClick', () => {
    it('should dispatch an action from the facade to get the project', () => {
      const projectsFacade = TestBed.inject(ProjectsFacade);
      const getProjectSpy = jest.spyOn(projectsFacade, 'getProject').mockImplementation(() => { });
      const fixture = TestBed.createComponent(HvacProjectsComponent);
      const component = fixture.componentInstance;

      const clickEvent = { projectId: 'test' };
      component.onEditClick(clickEvent);

      expect(getProjectSpy).toHaveBeenCalledWith(clickEvent as any);
      expect(getProjectSpy).toHaveBeenCalled();
    });
  });

  describe('selectProject', () => {
    it('should dispatch an action from the facade to select the project', () => {
      const routerStub = <Router>TestBed.inject(Router);
      const routeSpy = jest.spyOn(routerStub, 'navigate');
      const fixture = TestBed.createComponent(HvacProjectsComponent);
      const component = fixture.componentInstance;
      component.selectedProjectId = 'test';

      component.selectProject();

      expect(hvacFacade.setSelectedProject).toHaveBeenCalledWith('test');
      expect(routeSpy).toHaveBeenCalledWith(['projects', 'test', 'standards']);
    });
  });

  describe('setTooltips', () => {
    it('should translate the strings as expected if toolbarItemDisabled and isNoProjectSelected are true', () => {
      const fixture = TestBed.createComponent(HvacProjectsComponent);
      const component = fixture.componentInstance;
      const translateService = TestBed.inject(TranslocoService);
      let counter = 0;
      const translateSpy = jest.spyOn(translateService, 'translate').mockImplementation(() => {
        return `call ${counter++}` as any;
      });

      component.toolbarItemDisabled$.next(true);
      component.isNoProjectSelected$.next(true);

      component.setTooltips();

      //TODO: fix these 
      // expect(translateSpy.calls.argsFor(0)[0]).toEqual('hvacStandards.projects.tooltips.editProjectDisabled');
      //  expect(translateSpy.calls.argsFor(1)[0]).toEqual('hvacStandards.projects.tooltips.selectProjectDisabled');

      expect(component.editTooltipText$.value).toEqual('call 0');
      expect(component.selectTooltipText$.value).toEqual('call 1');
    });

    it('should translate the strings as expected if toolbarItemDisabled and isNoProjectSelected are false', () => {
      const fixture = TestBed.createComponent(HvacProjectsComponent);
      const component = fixture.componentInstance;
      const translateService = TestBed.inject(TranslocoService);
      let counter = 0;
      const translateSpy = jest.spyOn(translateService, 'translate').mockImplementation(() => {
        return `call ${counter++}` as any;
      });

      component.toolbarItemDisabled$.next(false);
      component.isNoProjectSelected$.next(false);

      component.setTooltips();

      //TODO: fix these
      // expect(translateSpy.calls.argsFor(0)[0]).toEqual('hvacStandards.projects.tooltips.editProject');
      //expect(translateSpy.calls.argsFor(1)[0]).toEqual('hvacStandards.projects.tooltips.selectProject');

      expect(component.editTooltipText$.value).toEqual('call 0');
      expect(component.selectTooltipText$.value).toEqual('call 1');
    });

    it('should translate the strings as expected if toolbarItemDisabled is true and isNoProjectSelected is false', () => {
      const fixture = TestBed.createComponent(HvacProjectsComponent);
      const component = fixture.componentInstance;
      const translateService = TestBed.inject(TranslocoService);
      let counter = 0;
      const translateSpy = jest.spyOn(translateService, 'translate').mockImplementation(() => {
        return `call ${counter++}` as any;
      });

      component.toolbarItemDisabled$.next(true);
      component.isNoProjectSelected$.next(false);

      component.setTooltips();

      //TODO: fix these
      // expect(translateSpy.calls.argsFor(0)[0]).toEqual('hvacStandards.projects.tooltips.editProjectDisabled');
      // expect(translateSpy.calls.argsFor(1)[0]).toEqual('hvacStandards.projects.tooltips.selectProject');

      expect(component.editTooltipText$.value).toEqual('call 0');
      expect(component.selectTooltipText$.value).toEqual('call 1');
    });

    it('should translate the strings as expected if toolbarItemDisabled is false and isNoProjectSelected is true', () => {
      const fixture = TestBed.createComponent(HvacProjectsComponent);
      const component = fixture.componentInstance;
      const translateService = TestBed.inject(TranslocoService);
      let counter = 0;
      const translateSpy = jest.spyOn(translateService, 'translate').mockImplementation(() => {
        return `call ${counter++}` as any;
      });

      component.toolbarItemDisabled$.next(false);
      component.isNoProjectSelected$.next(true);

      component.setTooltips();

      // TODO: Fix these in Jest 
      //expect(translateSpy.calls.argsFor(0)[0]).toEqual('hvacStandards.projects.tooltips.editProject');
      //expect(translateSpy.calls.argsFor(1)[0]).toEqual('hvacStandards.projects.tooltips.selectProjectDisabled');

      expect(component.editTooltipText$.value).toEqual('call 0');
      expect(component.selectTooltipText$.value).toEqual('call 1');
    });
  });
});
