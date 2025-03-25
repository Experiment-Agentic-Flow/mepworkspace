import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateToCreate, HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimateGridComponent } from '@hcworkspace/shared/estimating/estimates/feature';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SnackbarComponent } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ManageEstimateComponent } from '../manage-estimate/manage-estimate.component';
import { HcuiAllEstimateGridComponent } from './all-estimate-grid.component';
import { AllEstimateGridConfig } from './configuration/all-estimate-grid-config';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ApplicationSettings, Region } from '@hcworkspace/shared/application-settings/model';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { Guid } from 'guid-typescript';

describe('HcuiAllEstimateGridComponent', () => {
  let component: HcuiAllEstimateGridComponent;
  let fixture: ComponentFixture<HcuiAllEstimateGridComponent>;
  let estimatesFacade: HcuiEstimatesFacade;
  let stateService: StateService;
  let projectsApi: ProjectsApi;
  let authenticateApi: AuthenticateApi;
  let router: Router;
  let applicationSettingsApi: ApplicationSettingsApi;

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

    authenticateApi = MockService(AuthenticateApi);
    authenticateApi.userId = signal('test');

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
    estimatesFacade.isInvalidMcaaToken = signal(false);
    estimatesFacade.copyEstimateTakeoffStatus$ = EMPTY;

    projectsApi = MockService(ProjectsApi, {
      resetSelectedProject: jest.fn(),
      deletedProjectsIds$: of([]),
    });

    router = MockService(Router);
    router.navigate = jest.fn();

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      applicationSettings: signal({
        region: 'US' as Region,
        tenant: 'tenant',
      } as ApplicationSettings),
    });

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
        MockComponent(SnackbarComponent),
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
        { provide: ProjectsApi, useFactory: () => projectsApi },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: Router, useValue: router },
        { provide: ApplicationSettingsApi, useFactory: () => applicationSettingsApi },
        { provide: ENVIRONMENT_TYPE, useFactory: () => 'test' },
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

  describe('isInvalidMcaaSnackbarVisible ', () => {
    it('should set isInvalidMcaaSnackbarVisible to true when estimatesFacade.isInvalidMcaaToken is true', () => {
      jest.useFakeTimers();
      estimatesFacade.isOnManageEstimate$ = of(false);
      jest.spyOn(estimatesFacade, 'isInvalidMcaaToken').mockImplementation(signal(true));
      initComponent();

      jest.advanceTimersByTime(1000);
      const result = component.isInvalidMcaaSnackbarVisible();
      expect(result).toEqual(true);

      expect(estimatesFacade.setIsOnCopyEstimateTakeoff).toHaveBeenCalledWith(false);

      jest.clearAllTimers();
    });

    it('should set isInvalidMcaaSnackbarVisible to false when estimatesFacade.isInvalidMcaaToken is false', () => {
      jest.useFakeTimers();
      estimatesFacade.isOnManageEstimate$ = of(false);
      jest.spyOn(estimatesFacade, 'isInvalidMcaaToken').mockImplementation(signal(false));
      initComponent();

      const result = component.isInvalidMcaaSnackbarVisible();
      expect(result).toEqual(false);

      expect(estimatesFacade.setIsOnCopyEstimateTakeoff).not.toHaveBeenCalled();
      jest.clearAllTimers();
    });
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
      authenticateApi.userId = signal('user-id-1');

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
      authenticateApi.userId = signal('test-user-id');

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

      authenticateApi.userId = signal('test-user-id');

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

      expect(estimatesFacade.selectEstimate).toHaveBeenCalledWith(estimate.id);
      expect(estimatesFacade.selectEstimate).toHaveBeenCalledTimes(1);
    });

    it('should call setIsOnManageEstimate to set isOnManageEstimate on true', () => {
      initComponent();
      const estimate = new HcuiEstimateViewModel('test-user');

      component.onEditEstimate(estimate);

      expect(estimatesFacade.setIsOnManageEstimate).toHaveBeenCalledWith(true);
      expect(estimatesFacade.setIsOnManageEstimate).toHaveBeenCalledTimes(1);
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

      expect(estimatesFacade.setIsOnManageEstimate).toHaveBeenCalledWith(false);
      expect(estimatesFacade.setIsOnManageEstimate).toHaveBeenCalledTimes(1);
    });
  });

  describe('onRowDblClick', () => {
    it('should trigger selectEstimate from estimatesFacade when the user opens an estimate', () => {
      const expectedEstimate = {
        id: '123587',
      } as HcuiEstimateViewModel;

      initComponent();

      component.onRowDblClick(expectedEstimate);

      expect(estimatesFacade.selectEstimate).toHaveBeenCalledWith(expectedEstimate.id);
      expect(estimatesFacade.selectEstimate).toHaveBeenCalledTimes(1);
    });
  });

  describe('onCopyEstimateWithTakeoff', () => {
    it('should set the estimate to create in the estimates state for the copy of an estimate action', () => {
      const environmentType = TestBed.inject(ENVIRONMENT_TYPE);
      const customerId = 'customerId';
      jest.spyOn(Guid, 'create').mockReturnValue('transactionId' as any);
      jest
        .spyOn(applicationSettingsApi, 'applicationSettings')
        .mockReturnValue({ region: 'US', tenant: customerId } as ApplicationSettings);

      initComponent();
      const estimate = {
        id: 'estimateId',
        name: 'copy estimate',
        industry: 'Electrical',
        region: 'US',
        projectId: 'projectId',
        projectName: 'projectName',
      } as Estimate;

      const expectedCustomerForest = `MepWbsCustomerForest_${customerId}_${environmentType}`;
      const estimateToCreate = {
        transactionId: 'transactionId',
        generateNewProject: false,
        withTakeoff: true,
        estimateViewModel: {
          id: estimate.id,
          name: estimate.name,
          industry: estimate.industry,
          region: estimate.region,
        },
        customerForest: expectedCustomerForest,
        projectInfo: { projectId: estimate.projectId, projectName: estimate.projectName },
      } as EstimateToCreate;

      component.onCopyEstimateWithTakeoff(estimate);

      expect(component.isBusy).toBe(true);
      expect(estimatesFacade.selectEstimate).toHaveBeenCalledWith(estimate.id);
      expect(estimatesFacade.setEstimateToCreateForCopy).toHaveBeenCalledWith(estimateToCreate);
      expect(estimatesFacade.setIsOnCopyEstimateTakeoff).toHaveBeenCalledWith(true);
    });
  });

  describe('copyEstimateTakeoffStatus$', () => {
    it('should set isBusy to false when copyEstimateTakeoffStatus$ emits a value', () => {
      estimatesFacade.copyEstimateTakeoffStatus$ = of({ type: '[Estimates] Copy Estimate Takeoff Success' });

      initComponent();

      expect(component.isBusy).toBe(false);
    });
  });

  describe('onSnackbarAddMcaaTokenClicked', () => {
    it('should call setIsInvalidMcaaToken and setIsOnCopyEstimateTakeoff from estimatesFacade with false value and call router.navigate', () => {
      initComponent();

      component.onSnackbarAddMcaaTokenClicked();

      expect(estimatesFacade.setIsInvalidMcaaToken).toHaveBeenCalledWith(false);
      expect(estimatesFacade.setIsOnCopyEstimateTakeoff).toHaveBeenCalledWith(false);
      expect(router.navigate).toHaveBeenCalledWith(['/mcaaauthentication']);
    });
  });

  describe('onInvalidMcaaSnackbarCloseClicked', () => {
    it('should call setIsInvalidMcaaToken and setIsOnCopyEstimateTakeoff from estimatesFacade with false value', () => {
      initComponent();

      component.onInvalidMcaaSnackbarCloseClicked();

      expect(estimatesFacade.setIsInvalidMcaaToken).toHaveBeenCalledWith(false);
      expect(estimatesFacade.setIsOnCopyEstimateTakeoff).toHaveBeenCalledWith(false);
    });
  });

  describe('ngOnDestroy', () => {
    it('should call setIsInvalidMcaaToken with false value', () => {
      initComponent();

      component.ngOnDestroy();

      expect(estimatesFacade.setIsInvalidMcaaToken).toHaveBeenCalledWith(false);
    });
  });
});
