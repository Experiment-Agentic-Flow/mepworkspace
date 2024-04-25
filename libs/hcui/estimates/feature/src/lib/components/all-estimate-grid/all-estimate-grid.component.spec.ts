import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { EstimateGridComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ManageEstimateComponent } from '../manage-estimate/manage-estimate.component';
import { HcuiAllEstimateGridComponent } from './all-estimate-grid.component';
import { AllEstimateGridConfig } from './configuration/all-estimate-grid-config';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

describe('HcuiAllEstimateGridComponent', () => {
  let component: HcuiAllEstimateGridComponent;
  let fixture: ComponentFixture<HcuiAllEstimateGridComponent>;
  let activatedRoute: ActivatedRoute;
  let dialogServiceStub: MepDialogService;
  let estimatesFacade: HcuiEstimatesFacade;
  let stateService: StateService;
  let projectsApi: ProjectsApi;

  beforeEach(() => {
    const gridConfigFactoryStub = {
      options: <any>{
        editing: {
          mode: undefined,
        },
        scrolling: {
          showScrollbar: undefined,
        },
        paging: {
          pageSize: undefined,
        },
        onContentReady: undefined,
        columns: [
          {
            dataField: 'name',
          },
        ],
        stateStoring: { storageKey: '' },
        toolbarOptions: {
          elementAttr: '',
          visible: false,
          items: [],
        },
        sorting: {
          mode: undefined,
        },
      },
    };
    activatedRoute = MockService(ActivatedRoute);

    stateService = MockService(StateService);
    spyOnAllFunctions(stateService);
    stateService.userId$ = of('test');

    estimatesFacade = MockService(HcuiEstimatesFacade);
    spyOnAllFunctions(estimatesFacade);
    estimatesFacade.allEstimatesInfo$ = of([
      { id: 'id-1', name: 'First Estimate' },
      { id: 'id-2', name: 'Estimate 2' },
    ] as Estimate[]);
    estimatesFacade.selectedEstimate$ = of(null);
    estimatesFacade.selectedEstimateId$ = of(null);
    estimatesFacade.selectedEstimateLoaded$ = of(false);
    estimatesFacade.selectedEstimateProjectId$ = of(null);
    estimatesFacade.loaded$ = of(false);

    dialogServiceStub = MockService(MepDialogService, {
      customDialog: () => ({
        afterClosed$: EMPTY,
      }),
    });

    projectsApi = MockService(ProjectsApi);
    projectsApi.deletedProjectsIds$ = of([]);
    projectsApi.resetSelectedProject = jasmine.createSpy('resetSelectedProject');

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
      ],
      declarations: [
        HcuiAllEstimateGridComponent,
        MockComponent(EstimateGridComponent),
        MockComponent(MepToolbarComponent),
        MockDirective(SpinnerDirective),
        MockComponent(ManageEstimateComponent),
      ],
      providers: [
        { provide: AllEstimateGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacade },
        { provide: StateService, useFactory: () => stateService },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              data: {},
            },
          },
        },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        { provide: ProjectsApi, useFactory: () => projectsApi },
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(HcuiAllEstimateGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should allow sorting on multiple columns', () => {
      initComponent();
      component.isDataLoaded = true;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(EstimateGridComponent))
        .componentInstance as EstimateGridComponent;
      expect(mepGrid.gridOptions.sorting.mode).toEqual('multiple');
    });

    it('should provide a storage key for saving grid state that is unique to the user and all estimates grid', () => {
      const stateservice = TestBed.inject(StateService);
      stateservice.userId$ = of('user-id-1');

      initComponent();

      expect(component.gridOptions.stateStoring.storageKey).toEqual('all-estimates-user-state-user-id-1');
    });

    it('should show the mep-estimate-grid when isDataLoaded is true', () => {
      initComponent();
      component.isDataLoaded = true;
      fixture.detectChanges();

      const element = fixture.debugElement.nativeElement.querySelector('#mepEstimateGrid');
      expect(element).toBeTruthy();
    });

    it('should not show the mep-estimate-grid when isDataLoaded is false', () => {
      initComponent();
      component.isDataLoaded = false;
      fixture.detectChanges();

      const element = fixture.debugElement.nativeElement.querySelector('#mepEstimateGrid');
      expect(element).toBeNull();
    });

    it('should show the spinner when isDataLoaded  is false', () => {
      initComponent();
      component.isDataLoaded = false;
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(spinner.mepSpinner).toEqual(true);
      expect(spinner.mepSpinnerSize).toEqual('large');
      expect(spinner.mepSpinnerPosition).toEqual('centre');
    });
  });

  describe('ngOnInit', () => {
    it('should clear the selected estimate', () => {
      initComponent();

      expect(estimatesFacade.clearSelectedEstimate).toHaveBeenCalledTimes(1);
    });

    it('should clear the selected project', () => {
      initComponent();

      expect(projectsApi.resetSelectedProject).toHaveBeenCalledTimes(1);
    });

    it('should set allEstimates from HcuiEstimatesFacade and isDataLoaded on true if are loaded', () => {
      stateService.userId$ = of('test-user-id');

      const estimatesInfo = [
        { id: 'id-1', name: 'First Estimate' },
        { id: 'id-2', name: 'Estimate 2' },
      ] as EstimateInfo[];

      estimatesFacade.allEstimatesInfo$ = of(estimatesInfo);
      estimatesFacade.loaded$ = of(true);

      initComponent();
      expect(component.allEstimates.length).toEqual(estimatesInfo.length);
      expect(component.isDataLoaded).toBeTruthy();
    });

    it('allEstimates is empty and isDataLoaded is false when estimates are not loaded', () => {
      estimatesFacade.allEstimatesInfo$ = of([]);
      estimatesFacade.loaded$ = of(false);

      initComponent();

      expect(component.allEstimates.length).toEqual(0);
      expect(component.isDataLoaded).toBeFalsy();
    });

    it('should set user based on active route data', () => {
      const expectedUserName = 'test-name';
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      activatedRoute.snapshot.data.user = expectedUserName;

      stateService.userId$ = of('test-user-id');

      initComponent();

      expect(component.user).toEqual(expectedUserName);
    });

    describe('manage estimate dialog', () => {
      it('should show edit estimate dialog and selected estimate data in it if isOnManageEstimate is true', () => {
        const selectedEstimate = { id: 'id-1', name: 'First Estimate', projectId: 'project-id' } as Estimate;
        estimatesFacade.selectedEstimate$ = of(selectedEstimate);
        estimatesFacade.isOnManageEstimate$ = of(true);

        initComponent();

        expect(component.estimateViewModel).toEqual(selectedEstimate);
        expect(component.projectId).toEqual(selectedEstimate.projectId);
        expect(component.isManageEstimatePopUpVisible).toBeTruthy();
      });

      it('should not show edit estimate dialog and selected estimate data in it if isOnManageEstimate is false', () => {
        const selectedEstimate = { id: 'id-1', name: 'First Estimate', projectId: 'project-id' } as Estimate;
        estimatesFacade.selectedEstimate$ = of(selectedEstimate);
        estimatesFacade.isOnManageEstimate$ = of(false);

        initComponent();

        expect(component.estimateViewModel).toEqual(undefined);
        expect(component.projectId).toEqual(undefined);
        expect(component.isManageEstimatePopUpVisible).toBeFalsy();
      });

      it('should not show edit estimate dialog with loaded estimate data if no estimate has been loaded on edit', () => {
        initComponent();

        expect(component.estimateViewModel).toEqual(undefined);
        expect(component.projectId).toEqual(undefined);
        expect(component.isManageEstimatePopUpVisible).toBeFalsy();
      });

      it('should set NO_PROJECT when project id is null for the edited estimate', () => {
        const selectedEstimate = { id: 'id-1', name: 'First Estimate', projectId: null } as Estimate;
        estimatesFacade.selectedEstimate$ = of(selectedEstimate);
        estimatesFacade.isOnManageEstimate$ = of(true);

        initComponent();

        expect(component.estimateViewModel).toEqual(selectedEstimate);
        expect(component.projectId).not.toEqual(selectedEstimate.projectId);
        expect(component.projectId).toEqual(NO_PROJECT);
        expect(component.isManageEstimatePopUpVisible).toBeTruthy();
      });

      [true, false].forEach((value) =>
        it(`should have isPopUpVisible attribute (${value}) when isManageEstimatePopUpVisible is (${value})`, () => {
          initComponent();
          component.isManageEstimatePopUpVisible = value;
          fixture.detectChanges();

          const manageEstimatePopup = fixture.debugElement.query(By.directive(ManageEstimateComponent)).nativeElement;
          const isPopUpVisible = manageEstimatePopup.getAttribute('ng-reflect-is-pop-up-visible');

          expect(isPopUpVisible).toEqual(value.toString());
        })
      );
    });
  });

  describe('onCreateEstimate', () => {
    it('Should set "isNewEstimate" to true when creating an estimate', () => {
      initComponent();
      component.isNewEstimate = false;

      component.onCreateEstimate();

      expect(component.isNewEstimate).toBeTruthy();
    });

    it('Should initialize new "HcuiEstimateViewModel" with user for estimator name', () => {
      const expectedUserName = 'test-name';
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      activatedRoute.snapshot.data.user = expectedUserName;
      initComponent();

      component.onCreateEstimate();

      expect(component.estimateViewModel.estimatorName).toEqual(expectedUserName);
    });

    it('Should set "isCreateEstimatePopUpVisible" to true when creating an estimate', () => {
      initComponent();
      component.isManageEstimatePopUpVisible = false;

      component.onCreateEstimate();

      expect(component.isManageEstimatePopUpVisible).toBeTruthy();
    });
  });

  describe('onEditEstimate', () => {
    it('should call selectEstimate from estimatesFacade in order to load the estimate data in manage estimate dialog', () => {
      initComponent();
      const estimate = new HcuiEstimateViewModel('test-user');

      component.onEditEstimate(estimate);

      expect(estimatesFacade.selectEstimate).toHaveBeenCalledOnceWith(estimate.id);
    });

    it('should call setIsOnManageEstimate to set isOnManageEstimate on true', () => {
      initComponent();
      const estimate = new HcuiEstimateViewModel('test-user');

      component.onEditEstimate(estimate);

      expect(estimatesFacade.setIsOnManageEstimate).toHaveBeenCalledOnceWith(true);
    });
  });

  describe('onClosePopup', () => {
    it('should set isManageEstimatePopUpVisible to false', () => {
      initComponent();
      component.isManageEstimatePopUpVisible = true;

      component.onClosePopup();

      expect(component.isManageEstimatePopUpVisible).toBeFalsy();
    });

    it('should set isNewEstimate to false', () => {
      initComponent();
      component.isNewEstimate = true;

      component.onClosePopup();

      expect(component.isNewEstimate).toBeFalsy();
    });

    it('should clear the previously managed estimate by calling estimatesFacade.clearSelectedEstimate', () => {
      initComponent();

      component.onClosePopup();

      expect(estimatesFacade.clearSelectedEstimate).toHaveBeenCalledTimes(2);
    });

    it('should call setIsOnManageEstimate to set isOnManageEstimate on false', () => {
      initComponent();

      component.onClosePopup();

      expect(estimatesFacade.setIsOnManageEstimate).toHaveBeenCalledOnceWith(false);
    });
  });

  describe('deletedProjectsIds$', () => {
    it('should show estimate unavailable dialog when the user tries to open an estimate whose project has been deleted in Connect', () => {
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({ afterClosed$: of(true) });
      projectsApi.deletedProjectsIds$ = of(['id1', 'id2']);
      estimatesFacade.selectedEstimateProjectId$ = of('id1');
      estimatesFacade.isOnManageEstimate$ = of(false);

      initComponent();

      expect(dialogServiceStub.customDialog).toHaveBeenCalledWith({
        isCloseDisabled: false,
        dialogHeight: 'auto',
        dialogMinHeight: '120px',
        title: 'mepEstimates.estimateUnavailable.title',
        message: 'mepEstimates.estimateUnavailable.message',
        primaryButtonText: 'mepEstimates.estimateUnavailable.okButtonMessage',
        dialogWidth: '475px',
        useInnerHTML: true,
      } as MEPDialogOptions);
    });

    it('should clear selected estimate after the user closes the dialog', () => {
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({ afterClosed$: of(true) });
      projectsApi.deletedProjectsIds$ = of(['id1', 'id2']);
      estimatesFacade.selectedEstimateProjectId$ = of('id1');
      estimatesFacade.isOnManageEstimate$ = of(false);

      initComponent();

      expect(estimatesFacade.clearSelectedEstimate).toHaveBeenCalled();
    });

    it('should not show estimate unavailable dialog when the user tries to open an estimate with valid project in Connect', () => {
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({ afterClosed$: of(true) });
      projectsApi.deletedProjectsIds$ = of(['id1', 'id2']);
      estimatesFacade.selectedEstimateProjectId$ = of('id3');

      initComponent();

      expect(dialogServiceStub.customDialog).not.toHaveBeenCalled();
    });

    it('should not check  if showEstimateUnavailableDialog has to be shown if no selectedEstimateProjectId', () => {
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({ afterClosed$: of(true) });
      projectsApi.deletedProjectsIds$ = of(['id1', 'id2']);
      estimatesFacade.selectedEstimateProjectId$ = of(null);

      initComponent();

      expect(dialogServiceStub.customDialog).not.toHaveBeenCalled();
    });

    it('should not check  if showEstimateUnavailableDialog has to be shown if isOnManageEstimate is true', () => {
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({ afterClosed$: of(true) });
      projectsApi.deletedProjectsIds$ = of(['id1', 'id2']);
      estimatesFacade.isOnManageEstimate$ = of(true);

      initComponent();

      expect(dialogServiceStub.customDialog).not.toHaveBeenCalled();
    });

    it('selectedEstimateProjectId$ should only emit once if the selected estimate project id stays the same',(done) => {
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({ afterClosed$: of(true) }).and.callThrough();

      const deletedProjectsIds = new BehaviorSubject<string[]>([]);
      projectsApi.deletedProjectsIds$ = deletedProjectsIds.asObservable();
      const selectedEstimateProjectId = new BehaviorSubject<string | null>(null);
      estimatesFacade.selectedEstimateProjectId$= selectedEstimateProjectId.asObservable();
      const isOnManageEstimate= new BehaviorSubject<boolean>(false);
      estimatesFacade.isOnManageEstimate$= isOnManageEstimate.asObservable();

      initComponent();

      deletedProjectsIds.next(['id1', 'id2']);
      selectedEstimateProjectId.next('id1');
      isOnManageEstimate.next(false);

      deletedProjectsIds.next(['id1', 'id2', 'id3']);
      selectedEstimateProjectId.next('id1');
      isOnManageEstimate.next(false);

      deletedProjectsIds.next(['id1', 'id2', 'id3']);
      selectedEstimateProjectId.next('id2');
      isOnManageEstimate.next(false);

      setTimeout(() => {
        expect(dialogServiceStub.customDialog).toHaveBeenCalledTimes(3);
        done();
      }, 0);
    });
  });

  describe('onRowDblClick', () => {
    it('should open estimate unavailable dialog if the user successively reopens an estimate whose project has been deleted from Connect', () => {
      const estimate = {
        id: '123587',
      } as HcuiEstimateViewModel;
      spyOn(dialogServiceStub, 'customDialog').and.returnValue({ afterClosed$: of(true) });
      projectsApi.deletedProjectsIds$ = of(['id1', 'id2']);
      estimatesFacade.selectedEstimateProjectId$ = of('id1');
      estimatesFacade.isOnManageEstimate$ = of(false);

      initComponent();
      component.selectedEstimateId = estimate.id;
      fixture.detectChanges();

      component.onRowDblClick(estimate);

      expect(dialogServiceStub.customDialog).toHaveBeenCalledWith({
        isCloseDisabled: false,
        dialogHeight: 'auto',
        dialogMinHeight: '120px',
        title: 'mepEstimates.estimateUnavailable.title',
        message: 'mepEstimates.estimateUnavailable.message',
        primaryButtonText: 'mepEstimates.estimateUnavailable.okButtonMessage',
        dialogWidth: '475px',
        useInnerHTML: true,
      } as MEPDialogOptions);
      expect(dialogServiceStub.customDialog).toHaveBeenCalledTimes(2);
      expect(estimatesFacade.selectEstimate).not.toHaveBeenCalled();
    });

    it('should set selectedEstimateId in the component if the user opens an estimate for the first time or successively reopens an estimate whose project exists in Connect', () => {
      const expectedEstimate = {
        id: '123587',
      } as HcuiEstimateViewModel;
      initComponent();

      component.onRowDblClick(expectedEstimate);

      expect(component.selectedEstimateId).toEqual(expectedEstimate.id);
    });

    it('should trigger a getEstimateData action if the user opens an estimate for the first time or opens again the previously opened estimate whose project exists in Connect ', () => {
      const expectedEstimate = {
        id: '123587',
      } as HcuiEstimateViewModel;

      initComponent();

      component.onRowDblClick(expectedEstimate);

      expect(estimatesFacade.selectEstimate).toHaveBeenCalledOnceWith(expectedEstimate.id);
    });
  });
});
