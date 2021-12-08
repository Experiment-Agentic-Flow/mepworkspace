import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { ProjectsBaseComponent } from '@hcworkspace/shared/projects/feature';
import { ProjectStatus } from '@hcworkspace/shared/projects/model';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { defaultLinkToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { HcuiStateService } from '../../application-services/state.service';
import { ProjectsHcuiComponent } from './projects.component';

describe('ProjectsComponent', () => {
  let component: ProjectsHcuiComponent;
  let fixture: ComponentFixture<ProjectsHcuiComponent>;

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

  beforeEach(async(() => {
    const stateServiceStub = <any>{
      estimatesForProjectStatus$: of(ProjectStatus.Undefined),
      deleteAllEstimatesForProject(projectId) {},
      clearSelectedEstimate() {},
      hasEstimatesWithoutAProject$: of(true),
    };

    const projectsFacadeStub = <any>{
      projectStatus$: of(ProjectStatus.Undefined),
      selectedProjectId$: of(),
      deleteProject() {},
      selectProject() {},
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ProjectsHcuiComponent, MockComponent(ProjectsBaseComponent), MockComponent(SpinnerDirective)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: HcuiStateService, useFactory: () => stateServiceStub },
        { provide: Router, useFactory: () => router },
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
      const translationSpy = spyOn(translocoService, 'translate').and.returnValue('No projects link');
      fixture = TestBed.createComponent(ProjectsHcuiComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const expectedToolbarItems = [
        {
          ...defaultLinkToolbarItem,
          text: 'No projects link',
          id: 'estimatesWithoutProjectsLink',
          url: '/estimates/noproject',
          location: 'after',
          hideItem$: new BehaviorSubject(false),
        },
      ];

      expect(component.toolbarItems).toEqual(expectedToolbarItems);
      expect(translationSpy).toHaveBeenCalled();
    });

    it('should set hideEstimatesWithoutAProjectLink$ to true when stateService.hasEstimatesWithoutAProject$ emits false', () => {
      const stateService = TestBed.inject(HcuiStateService);
      stateService.hasEstimatesWithoutAProject$ = of(false);

      fixture.detectChanges();
      component.ngOnInit();

      expect(component.hideEstimatesWithoutAProjectLink$.value).toEqual(true);
    });

    it('should set hideEstimatesWithoutAProjectLink$ to false when stateService.hasEstimatesWithoutAProject$ emits true', () => {
      const stateService = TestBed.inject(HcuiStateService);
      stateService.hasEstimatesWithoutAProject$ = of(true);

      fixture.detectChanges();
      component.ngOnInit();

      expect(component.hideEstimatesWithoutAProjectLink$.value).toEqual(false);
    });

    it('should clear the selected estimate', () => {
      const stateService = TestBed.inject(HcuiStateService);
      spyOn(stateService, 'clearSelectedEstimate');

      fixture.detectChanges();
      component.ngOnInit();

      expect(stateService.clearSelectedEstimate).toHaveBeenCalled();
    });

    describe('delete project is successful', () => {
      it('should call deleteAllEstimatesForProject if selectedProjectId is truthy', () => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        projectsFacade.projectStatus$ = of(ProjectStatus.DeleteProjectSuccess);
        projectsFacade.selectedProjectId$ = of('56789');
        const stateService = TestBed.inject(HcuiStateService);
        const deletAllEstimatesSpy = spyOn(stateService, 'deleteAllEstimatesForProject');
        component.isDataLoaded = false;

        fixture.detectChanges();
        component.ngOnInit();

        expect(deletAllEstimatesSpy).toHaveBeenCalledWith('56789');
      });

      it('should not call deleteAllEstimatesForProject if selectedProjectId is falsy', () => {
        const projectsFacade = TestBed.inject(ProjectsFacade);
        projectsFacade.projectStatus$ = of(ProjectStatus.DeleteProjectSuccess);
        projectsFacade.selectedProjectId$ = of(undefined);
        const stateService = TestBed.inject(HcuiStateService);
        const deletAllEstimatesSpy = spyOn(stateService, 'deleteAllEstimatesForProject');
        component.isDataLoaded = false;

        fixture.detectChanges();
        component.ngOnInit();

        expect(deletAllEstimatesSpy).not.toHaveBeenCalled();
        expect(component.isDataLoaded).toBe(false);
      });
    });

    describe('delete estimates for project is successful', () => {
      it('should set isDataLoaded to true if component is done loading', () => {
        const stateService = TestBed.inject(HcuiStateService);
        stateService.estimatesForProjectStatus$ = of(
          DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess
        );
        const projectsFacade = TestBed.inject(ProjectsFacade);
        projectsFacade.selectedProjectId$ = of('1234569');

        component.isDataLoaded = false;

        fixture.detectChanges();
        component.ngOnInit();

        expect(component.isDataLoaded).toEqual(true);
      });
    });

    describe('onRowDblClick', () => {
      it('should call selectProject on the projectsFacade and navigate to estimates/{projectId}', () => {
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
        expect(routeSpy).toHaveBeenCalledWith(`/estimates/${expected}`);
      });
    });

    describe('setHcuiToolbarItems', () => {
      it('should set the toolbat items', () => {
        const translocoService = TestBed.inject(TranslocoService);
        const translationSpy = spyOn(translocoService, 'translate').and.returnValue('No projects link');

        const expectedToolbarItems = [
          {
            ...defaultLinkToolbarItem,
            text: 'No projects link',
            id: 'estimatesWithoutProjectsLink',
            url: '/estimates/noproject',
            location: 'after',
            hideItem$: new BehaviorSubject(false),
          },
        ];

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

        component.setHcuiToolbarItems();
        const result = component.toolbarItems;

        expect(result).toEqual(expectedToolbarItems);
        expect(translationSpy).toHaveBeenCalled();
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

      it('should set hideItem$ to true if hideEstimatesWithoutAProjectLink$ emits true', () => {
        component.hideEstimatesWithoutAProjectLink$.next(false);
        component.setHcuiToolbarItems();
        fixture.detectChanges();

        let expected;
        component.toolbarItems[0].hideItem$.subscribe((disabled) => (expected = disabled));
        component.hideEstimatesWithoutAProjectLink$.next(true);

        expect(expected).toEqual(true);
      });

      it('should set hideItem$ to false if hideEstimatesWithoutAProjectLink$ emits false', () => {
        component.hideEstimatesWithoutAProjectLink$.next(true);
        component.setHcuiToolbarItems();
        fixture.detectChanges();

        let expected;
        component.toolbarItems[0].hideItem$.subscribe((disabled) => (expected = disabled));
        component.hideEstimatesWithoutAProjectLink$.next(false);

        expect(expected).toEqual(false);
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
  });
});
