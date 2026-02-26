import { forwardRef, signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AbstractControl, FormsModule, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { SelectProjectComponent } from '@hcworkspace/shared/platform/projects/feature';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DxiToolbarItemComponent } from 'devextreme-angular/ui/nested';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { EstimationStatusTypes } from '../../containers/jobs/configuration/project-jobs-page-config';
import { ManageJobComponent } from './manage-job.component';
import { IndustriesApi } from '@hcworkspace/shared/estimating/industries/api';

describe('ManageJobComponent', () => {
  let component: ManageJobComponent;
  let fixture: ComponentFixture<ManageJobComponent>;

  let applicationSettingsApi: ApplicationSettingsApi;
  let authenticateApi: AuthenticateApi;
  let estimatesApi: EstimatesApi;
  let industriesApi: IndustriesApi;
  let livecountJobsFacade: LivecountJobsFacade;
  let stateService: StateService;

  beforeEach(async () => {
    stateService = MockService(StateService, {
      isSpinnerVisible$: EMPTY,
      allEstimates$: EMPTY,
      featureFlagData$: EMPTY,
      hasProjectsFeatureOnLC$: of(true),
      selectedProjectId$: EMPTY,
      allUserProjects$: of([
        { id: 'test', name: 'test' },
        { id: 'test1', name: 'test1' },
      ] as ProjectResponse[]),
      createEstimate: () => { },
    });
    spyOnAllFunctions(stateService);

    livecountJobsFacade = MockService(LivecountJobsFacade, {
      manageJobWithNewProject: () => { },
      updateJobWithNewProject: () => { },
    });
    spyOnAllFunctions(livecountJobsFacade);

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      get region() {
        return signal('US' as const);
      },
    });

    estimatesApi = MockService(EstimatesApi, {
      updateSelectedEstimate: jest.fn() as any,
    });

    authenticateApi = MockService(AuthenticateApi, {
      userName$: of('testUserName'),
    });

    industriesApi = {
      getIndustries: () => [
        { type: Industry.Mechanical, name: 'sharedIndustries.industry.mechanical' },
        { type: Industry.Electrical, name: 'sharedIndustries.industry.electrical' },
        { type: Industry.ICT, name: 'sharedIndustries.industry.ict' },
        { type: Industry.SheetMetal, name: 'sharedIndustries.industry.sheetMetal' },
        { type: Industry.SpecialtyConstruction, name: 'sharedIndustries.industry.specialtyConstruction' },
        { type: Industry.GeneralConstruction, name: 'sharedIndustries.industry.generalConstruction' },
      ],
    };

    await TestBed.configureTestingModule({
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        ReactiveFormsModule.withConfig({ warnOnNgModelWithFormControl: 'never' }),
        NgSelectComponent,
      ],
      declarations: [
        ManageJobComponent,
        MockDirective(SpinnerDirective),
        MockComponent(SelectProjectComponent),
        MockComponent(DxiToolbarItemComponent),
      ],
      providers: [
        { provide: ApplicationSettingsApi, useValue: applicationSettingsApi },
        { provide: StateService, useValue: stateService },
        { provide: LivecountJobsFacade, useFactory: () => livecountJobsFacade },
        {
          provide: NG_VALUE_ACCESSOR,
          useExisting: forwardRef(() => component),
          multi: true,
        },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: AuthenticateApi, useFactory: () => authenticateApi },
        { provide: IndustriesApi, useFactory: () => industriesApi },
        {
          provide: 'EstimationStatusTypes',
          useValue: EstimationStatusTypes,
        },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    const _localStorage = Object.getPrototypeOf(localStorage);
    jest.spyOn(_localStorage, 'getItem').mockImplementation(() => { });
    jest.spyOn(_localStorage, 'setItem').mockImplementation(() => { });
  });

  function createComponent() {
    fixture = TestBed.createComponent(ManageJobComponent);
    component = fixture.componentInstance;
    component.statusOptions = [
      { id: 'None', name: 'None' },
      { id: 'InProgress', name: 'In progress' },
    ];
    fixture.detectChanges();

    component.createNewProjectOption = <any>{
      name: 'createNewProject',
      isCreateNewProjectOption: true,
    };
    component.projectId = 'test';
    component.selectedEstimate = {
      name: 'test',
      measurementSystem: MeasurementSystem.UsScale,
      projectId: 'test',
      industry: Industry.Mechanical,
      status: 'InProgress',
    } as Estimate;
    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('constructor', () => {
    it('should create job form', () => {
      const component = createComponent();

      expect(component.jobForm).toBeTruthy();
    });

    it('should set job name control to empty string', () => {
      const component = createComponent();

      expect(component.jobForm.controls.name.value).toEqual('');
    });

    [
      { region: 'US' as const, measurementSystem: MeasurementSystem.UsScale, canSelectMeasurementUnits: true },
      { region: 'CA' as const, measurementSystem: MeasurementSystem.UsScale, canSelectMeasurementUnits: true },
      { region: 'UK' as const, measurementSystem: MeasurementSystem.MetricScale, canSelectMeasurementUnits: false },
      { region: 'NL' as const, measurementSystem: MeasurementSystem.MetricScale, canSelectMeasurementUnits: false },
      { region: 'BE' as const, measurementSystem: MeasurementSystem.MetricScale, canSelectMeasurementUnits: false },
    ].forEach((testData) => {
      it(`should set measurementSystem to "${testData.measurementSystem}" when region is ${testData.region}`, () => {
        jest.spyOn(applicationSettingsApi, 'region').mockImplementation(signal(testData.region));

        const component = createComponent();

        expect(component.jobForm.controls.measurementSystem.value).toEqual(testData.measurementSystem);
        expect(component.canSelectMeasurementUnits()).toBe(testData.canSelectMeasurementUnits);
      });
    });
  });

  describe('ngOnInit', () => {
    it('should initialise available industries', () => {
      const component = createComponent();

      const _localStorage = Object.getPrototypeOf(localStorage);
      (_localStorage.getItem as jest.Mock).mockReturnValue(
        JSON.stringify({ name: 'sharedIndustries.industry.electrical', type: Industry.Electrical })
      );

      component.ngOnInit();
      expect(component.currentIndustry).toEqual({
        name: 'sharedIndustries.industry.electrical',
        type: Industry.Electrical,
      });
      expect(component.availableIndustries).toEqual([
        { name: 'sharedIndustries.industry.mechanical', type: Industry.Mechanical },
        { name: 'sharedIndustries.industry.electrical', type: Industry.Electrical },
        { name: 'sharedIndustries.industry.ict', type: Industry.ICT },
        { name: 'sharedIndustries.industry.sheetMetal', type: Industry.SheetMetal },
        { name: 'sharedIndustries.industry.specialtyConstruction', type: Industry.SpecialtyConstruction },
        { name: 'sharedIndustries.industry.generalConstruction', type: Industry.GeneralConstruction },
      ]);
    });

    it('should set default status value', () => {
      const component = createComponent();
      component.ngOnInit();
      expect(component.selectedStatusId).toEqual('None');
    });

    [
      {
        isTrimbleConnectProjectsFeatureEnabled: true,
        projectId: NO_PROJECT,
        isOnAllJobsPage: false,
        expectedShowDropdown: true,
      },
      {
        isTrimbleConnectProjectsFeatureEnabled: false,
        projectId: 'testProjectId',
        isOnAllJobsPage: true,
        expectedShowDropdown: false,
      },
      {
        isTrimbleConnectProjectsFeatureEnabled: true,
        projectId: NO_PROJECT,
        isOnAllJobsPage: true,
        expectedShowDropdown: true,
      },
    ].forEach((testData) => {
      it('should set project dropdown visibility correctly, depending on the feature flag', () => {
        const component = createComponent();
        stateService.hasProjectsFeatureOnLC$ = of(testData.isTrimbleConnectProjectsFeatureEnabled);
        component.isOnAllJobsPage = testData.isOnAllJobsPage;
        component.projectId = testData.projectId;

        component.ngOnInit();

        expect(component.isTrimbleConnectProjectsFeatureEnabled).toEqual(testData.expectedShowDropdown);
      });
    });

    it('should set user from authenticateApi', () => {
      const expectedUserName = 'testUserName';
      const component = createComponent();
      authenticateApi.userName$ = of(expectedUserName);

      component.ngOnInit();

      expect(component.user).toEqual(expectedUserName);
    });
  });

  describe('closePopUp', () => {
    it('should emit close event', () => {
      const component = createComponent();
      jest.spyOn(component.close, 'emit').mockImplementation(() => { });

      component.closePopUp();

      expect(component.close.emit).toHaveBeenCalledWith(true);
    });
    it('should set default status value', () => {
      const component = createComponent();
      component.closePopUp();
      expect(component.selectedStatusId).toEqual('None');
    });
  });

  describe('onShown', () => {
    it('should focus job name input', () => {
      const component = createComponent();
      component.isPopUpVisible = true;
      fixture.detectChanges();

      jest.spyOn(component.jobNameInput.nativeElement, 'focus').mockImplementation(() => { });

      component.onShown();

      expect(component.jobNameInput.nativeElement.focus).toHaveBeenCalled();
    });
  });

  describe('onShowing', () => {
    let translocoServiceMock: TranslocoService;

    beforeEach(() => {
      translocoServiceMock = TestBed.inject(TranslocoService);
    });

    it('should set default values', () => {
      const component = createComponent();
      component.isNewJob = true;

      const _localStorage = Object.getPrototypeOf(localStorage);
      (_localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify({ name: 'test', type: Industry.Mechanical }));

      component.onShowing();

      expect(component.jobForm.controls.measurementSystem.value).toEqual(MeasurementSystem.UsScale);
      expect(component.currentIndustry).toEqual({ name: 'test', type: Industry.Mechanical });
    });

    it('should pre populate the values of selected estimate when edit icon is clicked', () => {
      const component = createComponent();
      component.isNewJob = false;
      component.selectedEstimate = {
        name: 'test',
        measurementSystem: MeasurementSystem.UsScale,
        projectId: 'test',
        industry: Industry.Mechanical,
        status: 'InProgress',
      } as Estimate;

      component.onShowing();

      expect(component.jobForm.controls.name.value).toEqual('test');
      expect(component.selectedStatusId).toEqual('InProgress');
      expect(component.jobForm.controls.measurementSystem.value).toEqual(MeasurementSystem.UsScale);
      expect(component.selectedProjectId).toEqual('test');
    });

    it('should change the value of selected estimate status as "None" if the pre populated value of status is unknown', () => {
      const component = createComponent();
      component.isNewJob = false;
      component.selectedEstimate = {
        name: 'test',
        measurementSystem: MeasurementSystem.UsScale,
        projectId: 'test',
        industry: Industry.Mechanical,
        status: 'Draft',
      } as Estimate;

      component.onShowing();

      expect(component.selectedStatusId).toEqual(EstimationStatusTypes.None);
    });

    it('should initialize industry for a non-new job', () => {
      jest.spyOn(industriesApi, 'getIndustries').mockReturnValue(
        [
          { type: Industry.Mechanical, name: 'mechanical' },
          { type: Industry.Electrical, name: 'electrical' },
          { type: Industry.ICT, name: 'ict' },
          { type: Industry.SheetMetal, name: 'sheetMetal' },
          { type: Industry.SpecialtyConstruction, name: 'specialtyConstruction' },
        ]
      );
      const component = createComponent();
      component.isNewJob = false;
      component.selectedEstimate = {
        name: 'test',
        measurementSystem: MeasurementSystem.UsScale,
        projectId: 'test',
        industry: Industry.Electrical,
        status: 'InProgress',
      } as Estimate;

      component.onShowing();

      expect(component.currentIndustry).toEqual({ type: Industry.Electrical, name: 'electrical' });
      expect(component.availableIndustries).toEqual([{ type: Industry.Electrical, name: 'electrical' }]);
    });

    it('should set measurement system from the selected estimate for a non-new job', () => {
      const component = createComponent();
      component.isNewJob = false;

      jest.spyOn(applicationSettingsApi, 'region').mockImplementation(signal('UK'));
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.MetricScale);

      component.selectedEstimate = {
        name: 'test',
        measurementSystem: MeasurementSystem.UsScale,
        projectId: 'test',
        industry: Industry.Mechanical,
        status: 'InProgress',
      } as Estimate;

      component.onShowing();

      expect(component.jobForm.controls.measurementSystem.value).toEqual(MeasurementSystem.UsScale);
    });

    describe('when isTrimbleConnectProjectsFeatureEnabled is true', () => {
      beforeEach(() => {
        stateService.allUserProjects$ = of([
          { id: 'project-id', name: 'project-name' },
          { id: 'another-project-id', name: 'another-project-name' },
        ] as ProjectResponse[]);
      });

      describe('isTrimbleConnectProjectsFeatureEnabled property', () => {
        let component: ManageJobComponent;

        beforeEach(() => {
          component = createComponent();
        });

        it('should hide dropdown when feature is not enabled', () => {
          stateService.hasProjectsFeatureOnLC$ = of(false);

          component.ngOnInit();

          expect(component.isTrimbleConnectProjectsFeatureEnabled).toBe(false);
        });

        it('should show dropdown when feature is enabled', () => {
          stateService.hasProjectsFeatureOnLC$ = of(true);

          component.ngOnInit();

          expect(component.isTrimbleConnectProjectsFeatureEnabled).toBe(true);
        });
      });

      it('should initialize project from user projects list when project exists in user projects', () => {
        const component = createComponent();
        stateService.hasProjectsFeatureOnLC$ = of(true);
        component.isNewJob = false;
        component.selectedEstimate = {
          name: 'test',
          projectId: 'project-id',
          industry: Industry.Mechanical,
          measurementSystem: MeasurementSystem.UsScale,
          status: 'InProgress',
        } as Estimate;

        component.ngOnInit();
        component.onShowing();

        expect(component.selectedProjectId).toEqual('project-id');
        expect(component.selectedProject).toEqual({ id: 'project-id', name: 'project-name' } as ProjectResponse);
      });

      it('should show "not invited to project" message when project is not in user projects', () => {
        const component = createComponent();
        stateService.hasProjectsFeatureOnLC$ = of(true);
        component.isNewJob = false;
        component.selectedEstimate = {
          name: 'test',
          projectId: 'unknown-project-id',
          industry: Industry.Mechanical,
          measurementSystem: MeasurementSystem.UsScale,
          status: 'InProgress',
        } as Estimate;

        jest.spyOn(translocoServiceMock, 'translate').mockReturnValue('Not invited to project');

        component.ngOnInit();
        component.onShowing();

        expect(component.selectedProjectId).toEqual('unknown-project-id');
        expect(component.selectedProject).toEqual({
          id: 'unknown-project-id',
          name: 'Not invited to project',
        } as ProjectResponse);
      });

      it('should set project as create new project option when projectId is NO_PROJECT', () => {
        const component = createComponent();
        stateService.hasProjectsFeatureOnLC$ = of(true);
        component.isNewJob = false;
        component.selectedEstimate = {
          name: 'test',
          projectId: NO_PROJECT,
          industry: Industry.Mechanical,
          measurementSystem: MeasurementSystem.UsScale,
          status: 'InProgress',
        } as Estimate;

        component.ngOnInit();
        component.onShowing();
        expect(component.selectedProjectId).toEqual(NO_PROJECT);
        expect(component.selectedProject).toEqual(component.createNewProjectOption);
      });

      it('should set the project to undefined when project dropdown is not shown', () => {
        const component = createComponent();
        stateService.hasProjectsFeatureOnLC$ = of(false);
        component.isNewJob = false;
        component.selectedEstimate = {
          name: 'test',
          projectId: 'project-id',
          industry: Industry.Mechanical,
          measurementSystem: MeasurementSystem.UsScale,
          status: 'InProgress',
        } as Estimate;

        component.ngOnInit();
        component.onShowing();

        expect(component.selectedProjectId).toEqual('project-id');
        expect(component.selectedProject).toBeUndefined();
      });

      it('should set project to null when selectedProjectId is null', () => {
        const component = createComponent();

        stateService.hasProjectsFeatureOnLC$ = of(true);
        component.isNewJob = false;
        component.selectedEstimate = {
          name: 'test',
          projectId: null,
          industry: Industry.Mechanical,
          measurementSystem: MeasurementSystem.UsScale,
          status: 'InProgress',
        } as Estimate;

        component.ngOnInit();
        component.onShowing();

        expect(component.selectedProjectId).toBeNull();
        expect(component.selectedProject).toBeNull();
      });

      it('should set selectedProject to createNewProjectOption when creating a new job with no project selected', () => {
        const component = createComponent();
        stateService.hasProjectsFeatureOnLC$ = of(true);
        component.isNewJob = true;
        component.projectId = NO_PROJECT;
        component.isOnAllJobsPage = false;

        component.ngOnInit();
        component.onShowing();

        expect(component.selectedProject).toEqual(component.createNewProjectOption);
      });

      it('should set selectedProject to createNewProjectOption when creating a new job on all jobs page', () => {
        const component = createComponent();
        stateService.hasProjectsFeatureOnLC$ = of(true);
        component.isNewJob = true;
        component.projectId = 'some-project-id';
        component.isOnAllJobsPage = true;

        component.ngOnInit();
        component.onShowing();

        expect(component.selectedProject).toEqual(component.createNewProjectOption);
      });

      it('should set selectedProject from projects list when creating a new job with an existing project', () => {
        const component = createComponent();
        stateService.hasProjectsFeatureOnLC$ = of(true);
        component.isNewJob = true;
        component.projectId = 'project-id';
        component.isOnAllJobsPage = false;

        component.ngOnInit();
        component.onShowing();

        expect(component.selectedProjectId).toEqual('project-id');
        expect(component.selectedProject).toEqual({ id: 'project-id', name: 'project-name' } as ProjectResponse);
      });
    });

    it('should reset form to default values when switching from edit to create mode', () => {
      const component = createComponent();
      stateService.hasProjectsFeatureOnLC$ = of(true);
      component.ngOnInit();

      component.isNewJob = false;
      component.selectedEstimate = {
        name: 'Existing Job Name',
        measurementSystem: MeasurementSystem.MetricScale,
        projectId: 'existing-project-id',
        industry: Industry.Electrical,
        status: 'InProgress',
      } as Estimate;

      component.onShowing();

      expect(component.jobForm.controls.name.value).toEqual('Existing Job Name');
      expect(component.jobForm.controls.measurementSystem.value).toEqual(MeasurementSystem.MetricScale);

      // Switch to create mode
      component.isNewJob = true;
      component.projectId = 'project-id';
      component.isOnAllJobsPage = false;

      component.onShowing();

      expect(component.jobForm.controls.name.value).toEqual('');
      expect(component.jobForm.controls.measurementSystem.value).toEqual(MeasurementSystem.UsScale);
      expect(component.selectedProjectId).toEqual('project-id');
      expect(component.isSubmitted).toBe(false);
    });
  });

  describe('onSubmit', () => {
    it('should set isSubmitted to true', () => {
      const component = createComponent();
      component.isSubmitted = false;

      component.onSubmit();

      expect(component.isSubmitted).toBe(true);
    });

    it('should not proceed when form is invalid', () => {
      const component = createComponent();
      component.jobForm.controls.name.setValue('');
      jest.spyOn(component.close, 'emit');
      jest.spyOn(stateService, 'createEstimate');
      jest.spyOn(estimatesApi, 'updateSelectedEstimate');

      component.onSubmit();

      expect(component.isSubmitted).toBe(true);
      expect(component.close.emit).not.toHaveBeenCalled();
      expect(stateService.createEstimate).not.toHaveBeenCalled();
      expect(estimatesApi.updateSelectedEstimate).not.toHaveBeenCalled();
    });

    it('should trim job name', () => {
      const component = createComponent();
      component.jobForm.controls.name.setValue('  test with spaces  ');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      component.isNewJob = true;
      component.user = 'testUserName';

      component.onSubmit();

      expect(stateService.createEstimate).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'test with spaces',
        })
      );
    });

    it('should set selected status', () => {
      const component = createComponent();
      jest.spyOn(component.close, 'emit').mockImplementation(() => { });
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      component.isNewJob = true;
      component.user = 'testUserName';

      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.selectedStatusId = 'InProgress';
      component.onSubmit();

      expect(component.close.emit).toHaveBeenCalledWith(true);
      expect(stateService.createEstimate).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'InProgress',
        })
      );
    });

    it('should store selected industry when job is submitted with TC projects enabled and no project selected', () => {
      const component = createComponent();
      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      stateService.hasProjectsFeatureOnLC$ = of(true);
      component.projectId = NO_PROJECT;
      component.isOnAllJobsPage = true;
      component.isNewJob = true;
      component.user = 'testUserName';

      component.ngOnInit();

      const _localStorage = Object.getPrototypeOf(localStorage);
      jest.spyOn(_localStorage, 'setItem');

      component.onSubmit();

      expect(_localStorage.setItem).toHaveBeenCalledWith(
        'lastIndustrySelected',
        JSON.stringify(component.currentIndustry)
      );
    });

    it('should call createEstimate on state service', () => {
      const component = createComponent();

      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      component.isNewJob = true;

      stateService.hasProjectsFeatureOnLC$ = of(true);

      const existingProjectId = 'existing-project-id';
      component.projectId = existingProjectId;
      component.ngOnInit();
      expect(component.user).toEqual('testUserName');

      component.selectedProjectId = existingProjectId;
      component.selectedProject = { id: existingProjectId, name: 'Existing Project' } as ProjectResponse;
      component.selectedStatusId = 'None';

      jest.clearAllMocks();

      component.onSubmit();

      expect(stateService.createEstimate).toHaveBeenCalledTimes(1);
      expect(stateService.createEstimate).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'test',
          measurementSystem: MeasurementSystem.UsScale,
          projectId: existingProjectId,
          industry: Industry.Mechanical,
          version: 2,
          status: 'None',
          estimatorName: 'testUserName',
        })
      );
    });

    it('should set specific projectId when creating new job in an existing project', () => {
      const component = createComponent();
      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      component.selectedProjectId = 'existing-project-id';
      component.isNewJob = true;
      component.user = 'testUserName';

      component.onSubmit();

      expect(stateService.createEstimate).toHaveBeenCalledWith(
        expect.objectContaining({
          projectId: 'existing-project-id',
        })
      );
    });

    it('should call updateSelectedEstimate when editing', () => {
      const component = createComponent();
      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      component.isNewJob = false;
      component.selectedEstimate = {
        name: 'test',
        measurementSystem: MeasurementSystem.UsScale,
        projectId: 'test',
        industry: Industry.Mechanical,
        status: 'InProgress',
      } as Estimate;

      component.onSubmit();

      expect(estimatesApi.updateSelectedEstimate).toHaveBeenCalledWith(component.selectedEstimate);
    });

    it('should call mapFormFieldsToSelectedEstimate when editing', () => {
      const component = createComponent();
      component.jobForm.controls.name.setValue('updated name');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.MetricScale);
      component.currentIndustry = { name: 'test', type: Industry.Electrical };
      component.selectedProjectId = 'updated-project-id';
      component.selectedStatusId = 'InProgress';
      component.isNewJob = false;
      component.selectedEstimate = {
        id: '123',
        name: 'original name',
        measurementSystem: MeasurementSystem.UsScale,
        projectId: 'original-project-id',
        industry: Industry.Mechanical,
        status: 'None',
      } as Estimate;

      component.onSubmit();

      expect(component.selectedEstimate).toEqual({
        id: '123',
        name: 'updated name',
        measurementSystem: MeasurementSystem.MetricScale,
        projectId: 'updated-project-id',
        industry: Industry.Electrical,
        version: 2,
        status: 'InProgress',
      } as Estimate);
    });

    it('should call updateJobWithNewProject when editing and creating new project', () => {
      const component = createComponent();
      component.isNewJob = false;
      component.selectedEstimate = {
        id: 'existing-estimate-id',
        name: 'test',
        measurementSystem: MeasurementSystem.UsScale,
        projectId: 'original-project-id',
      } as Estimate;
      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      component.selectedProject = component.createNewProjectOption;
      // Set a different selectedProjectId to ensure it doesn't overwrite NO_PROJECT
      component.selectedProjectId = 'should-not-be-used';
      component.user = 'testUserName';

      jest.spyOn(livecountJobsFacade, 'updateJobWithNewProject');

      component.onSubmit();

      expect(livecountJobsFacade.updateJobWithNewProject).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'existing-estimate-id',
          name: 'test',
          projectId: NO_PROJECT,
        })
      );
      // Verify that selectedProjectId didn't overwrite the NO_PROJECT value (tests includeProjectId=false branch)
      expect(component.selectedEstimate.projectId).toEqual(NO_PROJECT);
      expect(component.selectedEstimate.projectId).not.toEqual('should-not-be-used');
    });

    it('should manage job creation after creating a new project', () => {
      const component = createComponent();
      component.isNewJob = true;
      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      component.selectedProject = component.createNewProjectOption;
      component.user = 'testUserName';
      component.onSubmit();

      const estimate = {
        name: 'test',
        measurementSystem: MeasurementSystem.UsScale,
        projectId: undefined,
        industry: Industry.Mechanical,
        version: 2,
        status: 'None',
        estimatorName: 'testUserName',
      } as Estimate;

      expect(livecountJobsFacade.manageJobWithNewProject).toHaveBeenCalledExactlyOnceWith(estimate);
    });

    it('should emit close event and return early when creating a new project', () => {
      const component = createComponent();
      component.isNewJob = true;
      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      component.selectedProject = component.createNewProjectOption;
      component.user = 'testUserName';

      jest.spyOn(component.close, 'emit');
      jest.spyOn(estimatesApi, 'updateSelectedEstimate');
      jest.spyOn(stateService, 'createEstimate');

      component.onSubmit();

      expect(component.close.emit).toHaveBeenCalledWith(true);
      expect(estimatesApi.updateSelectedEstimate).not.toHaveBeenCalled();
      expect(stateService.createEstimate).not.toHaveBeenCalled();
    });

    it('should emit close event and return early when editing', () => {
      const component = createComponent();
      component.isNewJob = false;
      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      component.selectedEstimate = {
        id: '123',
        name: 'original name',
      } as Estimate;

      jest.spyOn(component.close, 'emit');
      jest.spyOn(estimatesApi, 'updateSelectedEstimate');
      jest.spyOn(stateService, 'createEstimate');

      component.onSubmit();

      expect(component.close.emit).toHaveBeenCalledWith(true);
      expect(estimatesApi.updateSelectedEstimate).toHaveBeenCalled();
      expect(stateService.createEstimate).not.toHaveBeenCalled();
    });
  });

  describe('onSelectionChanged', () => {
    it(`should set selected projects and Id and don't call 'setErrors' on jobName when name is valid against special characters`, () => {
      const component = createComponent();
      component.jobForm.controls.name.setValue('job name');
      component.jobForm.controls.name.setErrors(null);
      const estimateNameControlErrorsSpy = jest.spyOn(component.jobForm.controls.name, 'setErrors');

      component.onSelectionChanged({ id: 'test' });

      expect(component.selectedProject).toEqual({ id: 'test' } as ProjectResponse);
      expect(component.selectedProjectId).toEqual('test');
      expect(estimateNameControlErrorsSpy).not.toHaveBeenCalled();
    });

    it(`should set selected projects and Id and call 'setErrors' with 'invalidCharactersInName' on jobName when name is invalid against special characters`, () => {
      const component = createComponent();
      const projectResponse = (<any>{ id: 'test', isCreateNewProjectOption: true }) as ProjectResponse;
      component.createNewProjectOption = projectResponse;
      component.jobForm.controls.name.setValue('invalid| name');
      component.jobForm.controls.name.setErrors(null);
      const estimateNameControlErrorsSpy = jest.spyOn(component.jobForm.controls.name, 'setErrors');

      component.onSelectionChanged(projectResponse);

      expect(component.selectedProjectId).toEqual('test');
      expect(estimateNameControlErrorsSpy).toHaveBeenCalledWith({ invalidCharactersInName: true });
    });
  });

  describe('onCreateNewProjectOptionClicked', () => {
    it(`should set selected projects and Id and don't call 'setErrors' on jobName when name is valid against special characters`, () => {
      const component = createComponent();
      component.jobForm.controls.name.setValue('job name');
      component.jobForm.controls.name.setErrors(null);
      const estimateNameControlErrorsSpy = jest.spyOn(component.jobForm.controls.name, 'setErrors');

      component.onCreateNewProjectOptionClicked();

      expect(component.selectedProject).toEqual({
        name: 'createNewProject',
        isCreateNewProjectOption: true,
      });
      expect(component.selectedProjectId).toBeUndefined();
      expect(estimateNameControlErrorsSpy).not.toHaveBeenCalled();
    });

    it(`should set selected projects and Id and call 'setErrors' with 'invalidCharactersInName' on jobName when name is invalid against special characters`, () => {
      const component = createComponent();
      const projectResponse = (<any>{ id: 'test', isCreateNewProjectOption: true }) as ProjectResponse;
      component.createNewProjectOption = projectResponse;
      component.jobForm.controls.name.setValue('invalid >job name');
      component.jobForm.controls.name.setErrors(null);
      const estimateNameControlErrorsSpy = jest.spyOn(component.jobForm.controls.name, 'setErrors');

      component.onCreateNewProjectOptionClicked();

      expect(component.selectedProject).toEqual({
        id: 'test',
        isCreateNewProjectOption: true,
      });
      expect(component.selectedProjectId).toBeUndefined();
      expect(estimateNameControlErrorsSpy).toHaveBeenCalledWith({ invalidCharactersInName: true });
    });
  });

  describe('whitespaceValidator', () => {
    it('should return whitespace error if value is whitespace', () => {
      const component = createComponent();
      const control = { value: ' ' };

      const result = component.whitespaceValidator(control as AbstractControl);

      expect(result).toEqual({ whitespace: true });
    });

    it('should return null if value is not whitespace', () => {
      const component = createComponent();
      const control = { value: 'test' };

      const result = component.whitespaceValidator(control as AbstractControl);

      expect(result).toEqual(null);
    });
  });

  describe('onNameChanged', () => {
    describe('- validateInvalidCharactersInEstimateName', () => {
      [null, undefined, { someError: true }].forEach((previousError) => {
        [
          { selectedProject: { isCreateNewProjectOption: true }, name: 'valid name' },
          { selectedProject: { isCreateNewProjectOption: false }, name: 'valid name' },
          { selectedProject: null, name: 'valid name' },
          { selectedProject: undefined, name: 'valid name' },
        ].forEach((testData) => {
          it(`should not call 'setErrors' on name control when:
            "selectedProject.isCreateNewProjectOption" = ${testData.selectedProject?.isCreateNewProjectOption},
            "jobName" = ${testData.name}
            and doesn't exist previous error with key 'invalidCharactersInName'`, () => {
            const component = createComponent();

            component.createNewProjectOption = (<any>testData.selectedProject) as ProjectResponse;
            component.selectedProject = component.createNewProjectOption;
            component.jobForm.controls.name.setValue(testData.name);
            component.jobForm.controls.name.setErrors(previousError);
            const jobNameControlErrorSpy = jest.spyOn(component.jobForm.controls.name, 'setErrors');

            component.onNameChanged();

            expect(jobNameControlErrorSpy).not.toHaveBeenCalled();
          });
        });
      });

      [
        { selectedProject: { isCreateNewProjectOption: true }, name: 'valid name' },
        { selectedProject: { isCreateNewProjectOption: false }, name: 'valid name' },
        { selectedProject: null, name: 'invalid/ name' },
        { selectedProject: undefined, name: 'invalid name/' },
      ].forEach((testData) => {
        it(`should call 'setErrors' on name control when:
        "selectedProject.isCreateNewProjectOption" = ${testData.selectedProject?.isCreateNewProjectOption},
        "jobName" = ${testData.name}
        and exists previous error with key 'invalidCharactersInName'`, () => {
          const component = createComponent();

          component.createNewProjectOption = (<any>testData.selectedProject) as ProjectResponse;
          component.selectedProject = component.createNewProjectOption;
          component.jobForm.controls.name.setValue(testData.name);
          component.jobForm.controls.name.setErrors({ invalidCharactersInName: true });
          const jobNameControlErrorSpy = jest.spyOn(component.jobForm.controls.name, 'setErrors');

          component.onNameChanged();

          expect(jobNameControlErrorSpy).toHaveBeenCalledWith(null);
        });
      });

      it(`should set 'invalidCharactersInName' error on name when new project must be created and name is invalid against special characters`, () => {
        const component = createComponent();
        component.createNewProjectOption = (<any>{ isCreateNewProjectOption: true }) as ProjectResponse;

        component.selectedProject = component.createNewProjectOption;
        component.jobForm.controls.name.setValue('job n<ame');
        component.jobForm.controls.name.setErrors({ invalidCharactersInName: true });
        const jobNameControlErrorSpy = jest.spyOn(component.jobForm.controls.name, 'setErrors');

        component.onNameChanged();

        expect(jobNameControlErrorSpy).toHaveBeenCalledWith({ invalidCharactersInName: true });
      });
    });
  });

  describe('get() showErrorForWhitespaceInvalidJobName', () => {
    [{ required: true }, { whitespace: true }].forEach((error) => {
      it('should show error when name has whitespace or is null or empty and submit was pressed', () => {
        const component = createComponent();

        component.isSubmitted = true;
        component.jobForm.controls.name.setErrors(error);

        expect(component.showErrorForWhitespaceInvalidJobName).toBe(true);
      });
    });

    [{ required: true }, { whitespace: true }].forEach((error) => {
      it('should not show error when name in invalid and submit was not pressed', () => {
        const component = createComponent();

        component.jobForm.controls.name.setErrors(error);
        component.isSubmitted = false;

        expect(component.showErrorForWhitespaceInvalidJobName).toBeFalsy();
      });
    });

    it(`should not show error when name error type is different than required or whitespace`, () => {
      const component = createComponent();

      component.isSubmitted = true;
      component.jobForm.controls.name.setErrors({ otherE: true });

      expect(component.showErrorForWhitespaceInvalidJobName).toBeFalsy();
    });
  });

  describe('get() showErrorForInvalidCharactersInJobName', () => {
    it('name should show error when name has invalidCharactersInName and submit was pressed', () => {
      const component = createComponent();

      component.isSubmitted = true;
      component.jobForm.controls.name.setErrors({ invalidCharactersInName: true });

      expect(component.showErrorForInvalidCharactersInJobName).toBe(true);
    });

    it('nam should not show error when name in invalid and submit was not pressed', () => {
      const component = createComponent();

      component.jobForm.controls.name.setErrors({ invalidCharactersInName: true });
      component.isSubmitted = false;

      expect(component.showErrorForInvalidCharactersInJobName).toBeFalsy();
    });

    it(`name should not show error when name error type is different than 'invalidCharactersInName'`, () => {
      const component = createComponent();

      component.isSubmitted = true;
      component.jobForm.controls.name.setErrors({ whitespace: true });

      expect(component.showErrorForInvalidCharactersInJobName).toBeFalsy();
    });
  });

  describe('mapFormFieldsToSelectedEstimate', () => {
    it('should map form field values to selected estimate when user clicked save button in edit popup', () => {
      const component = createComponent();
      component.isNewJob = false;
      component.selectedEstimate = {
        id: 'existing-id',
        name: 'original name',
        measurementSystem: MeasurementSystem.MetricScale,
        projectId: 'original-project-id',
        industry: Industry.Electrical,
        status: 'None',
      } as Estimate;

      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      component.selectedStatusId = 'InProgress';
      component.selectedProjectId = 'test-project-id';

      component.onSubmit();

      expect(component.selectedEstimate.name).toEqual('test');
      expect(component.selectedEstimate.measurementSystem).toEqual(MeasurementSystem.UsScale);
      expect(component.selectedEstimate.industry).toEqual(Industry.Mechanical);
      expect(component.selectedEstimate.status).toEqual('InProgress');
      expect(component.selectedEstimate.version).toEqual(2);
      expect(component.selectedEstimate.projectId).toEqual('test-project-id');
    });

    it('should set projectId to NO_PROJECT when selectedProject is createNewProjectOption', () => {
      const component = createComponent();
      component.isNewJob = false;
      component.selectedEstimate = {
        id: 'existing-id',
        name: 'original name',
        measurementSystem: MeasurementSystem.MetricScale,
        projectId: 'original-project-id',
        industry: Industry.Electrical,
        status: 'None',
      } as Estimate;

      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      component.selectedStatusId = 'InProgress';
      component.selectedProjectId = 'test-project-id';
      component.selectedProject = component.createNewProjectOption;

      component.onSubmit();

      expect(component.selectedEstimate.projectId).toEqual(NO_PROJECT);
    });

    it('should not overwrite projectId when includeProjectId parameter is false (when creating new project)', () => {
      const component = createComponent();
      component.isNewJob = false;
      component.selectedEstimate = {
        id: 'existing-id',
        name: 'original name',
        measurementSystem: MeasurementSystem.MetricScale,
        projectId: 'original-project-id',
        industry: Industry.Electrical,
        status: 'None',
      } as Estimate;

      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      component.selectedStatusId = 'InProgress';
      component.selectedProjectId = 'different-project-id';
      // Set to createNewProjectOption - this triggers isCreatingNewProject=true, which means includeProjectId=false
      component.selectedProject = component.createNewProjectOption;

      component.onSubmit();

      // When includeProjectId is false (because isCreatingNewProject=true),
      // projectId should be set to NO_PROJECT and NOT overwritten by selectedProjectId
      expect(component.selectedEstimate.name).toEqual('test');
      expect(component.selectedEstimate.industry).toEqual(Industry.Mechanical);
      expect(component.selectedEstimate.measurementSystem).toEqual(MeasurementSystem.UsScale);
      expect(component.selectedEstimate.projectId).toEqual(NO_PROJECT);
      expect(component.selectedEstimate.projectId).not.toEqual('different-project-id');
    });

    it('should set projectId when includeProjectId is true and selectedProject is not createNewProjectOption', () => {
      const component = createComponent();
      component.isNewJob = false;
      component.selectedEstimate = {
        id: 'existing-id',
        name: 'original name',
        measurementSystem: MeasurementSystem.MetricScale,
        projectId: 'original-project-id',
        industry: Industry.Electrical,
        status: 'None',
      } as Estimate;

      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      component.selectedStatusId = 'InProgress';
      component.selectedProjectId = 'new-project-id';
      component.selectedProject = { id: 'new-project-id', name: 'New Project' } as ProjectResponse;

      component.onSubmit();

      expect(component.selectedEstimate.projectId).toEqual('new-project-id');
      expect(component.selectedEstimate.name).toEqual('test');
      expect(component.selectedEstimate.measurementSystem).toEqual(MeasurementSystem.UsScale);
    });

    it('should use default includeProjectId parameter value of true when not specified', () => {
      const component = createComponent();
      component.isNewJob = false;
      component.selectedEstimate = {
        id: 'existing-id',
        name: 'original name',
        measurementSystem: MeasurementSystem.MetricScale,
        projectId: 'original-project-id',
        industry: Industry.Electrical,
        status: 'None',
      } as Estimate;

      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: Industry.Mechanical };
      component.selectedStatusId = 'InProgress';
      component.selectedProjectId = 'new-project-id';
      component.selectedProject = { id: 'new-project-id', name: 'New Project' } as ProjectResponse;

      // Call the private method without parameters to test default value
      (component as any).mapFormFieldsToSelectedEstimate();

      expect(component.selectedEstimate.projectId).toEqual('new-project-id');
      expect(component.selectedEstimate.name).toEqual('test');
      expect(component.selectedEstimate.industry).toEqual(Industry.Mechanical);
    });
  });
});
