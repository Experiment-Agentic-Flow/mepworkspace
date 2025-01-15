import { CommonModule } from '@angular/common';
import { forwardRef, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AbstractControl, FormsModule, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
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
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxiToolbarItemComponent } from 'devextreme-angular/ui/nested';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { EstimationStatusTypes } from '../../containers/jobs/configuration/project-jobs-page-config';
import { ManageJobComponent } from './manage-job.component';

describe('ManageJobComponent', () => {
  let component: ManageJobComponent;
  let fixture: ComponentFixture<ManageJobComponent>;

  let applicationSettingsApi: ApplicationSettingsApi;
  let stateService: StateService;
  let livecountJobsFacade: LivecountJobsFacade;
  let estimatesApi: EstimatesApi;
  let authenticateApi: AuthenticateApi;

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
      createEstimate: () => {},
    });
    spyOnAllFunctions(stateService);

    livecountJobsFacade = MockService(LivecountJobsFacade, {
      manageJobWithNewProject: () => {},
    });
    spyOnAllFunctions(livecountJobsFacade);

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      get region() {
        return signal('US' as const);
      },
    });

    estimatesApi = MockService(EstimatesApi, {
      editEstimate: jest.fn() as any,
    });

    authenticateApi = MockService(AuthenticateApi, {
      userName$: of('userName'),
    });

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
      ],
      declarations: [
        ManageJobComponent,
        MockDirective(SpinnerDirective),
        MockComponent(NgSelectComponent),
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
      ],
    }).compileComponents();

    const _localStorage = Object.getPrototypeOf(localStorage);
    jest.spyOn(_localStorage, 'getItem').mockImplementation(() => {});
    jest.spyOn(_localStorage, 'setItem').mockImplementation(() => {});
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
      industry: DiscriminatorIndustry.Mechanical,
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
        JSON.stringify({ name: 'mepEstimates.industry.electrical', type: DiscriminatorIndustry.Electrical })
      );

      component.ngOnInit();
      expect(component.currentIndustry).toEqual({
        name: 'mepEstimates.industry.electrical',
        type: DiscriminatorIndustry.Electrical,
      });
      expect(component.availableIndustries).toEqual([
        { name: 'mepEstimates.industry.mechanical', type: DiscriminatorIndustry.Mechanical },
        { name: 'mepEstimates.industry.electrical', type: DiscriminatorIndustry.Electrical },
        { name: 'mepEstimates.industry.ict', type: DiscriminatorIndustry.ICT },
        { name: 'mepEstimates.industry.sheetmetal', type: DiscriminatorIndustry.SheetMetal },
        { name: 'mepEstimates.industry.specialtyconstruction', type: DiscriminatorIndustry.SpecialtyConstruction },
        { name: 'mepEstimates.industry.generalconstruction', type: DiscriminatorIndustry.GeneralConstruction },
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
        expectedStatus: true,
      },
      {
        isTrimbleConnectProjectsFeatureEnabled: true,
        projectId: 'testProjectId',
        isOnAllJobsPage: true,
        expectedStatus: true,
      },
      {
        isTrimbleConnectProjectsFeatureEnabled: true,
        projectId: NO_PROJECT,
        isOnAllJobsPage: true,
        expectedStatus: true,
      },
      {
        isTrimbleConnectProjectsFeatureEnabled: true,
        projectId: 'testProjectId',
        isOnAllJobsPage: false,
        expectedStatus: false,
      },
      {
        isTrimbleConnectProjectsFeatureEnabled: false,
        projectId: NO_PROJECT,
        isOnAllJobsPage: false,
        expectedStatus: false,
      },
      {
        isTrimbleConnectProjectsFeatureEnabled: false,
        projectId: 'testProjectId',
        isOnAllJobsPage: true,
        expectedStatus: false,
      },
      {
        isTrimbleConnectProjectsFeatureEnabled: false,
        projectId: NO_PROJECT,
        isOnAllJobsPage: true,
        expectedStatus: false,
      },
      {
        isTrimbleConnectProjectsFeatureEnabled: false,
        projectId: 'testProjectId',
        isOnAllJobsPage: false,
        expectedStatus: false,
      },
    ].forEach((testData) => {
      it('should set isNoProjectSelected status correctly', () => {
        const component = createComponent();
        stateService.hasProjectsFeatureOnLC$ = of(testData.isTrimbleConnectProjectsFeatureEnabled);
        component.isOnAllJobsPage = testData.isOnAllJobsPage;
        component.projectId = testData.projectId;

        component.ngOnInit();

        expect(component.isNoProjectSelected).toEqual(testData.expectedStatus);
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
      jest.spyOn(component.close, 'emit').mockImplementation(() => {});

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

      jest.spyOn(component.jobNameInput.nativeElement, 'focus').mockImplementation(() => {});

      component.onShown();

      expect(component.jobNameInput.nativeElement.focus).toHaveBeenCalled();
    });
  });

  describe('onShowing', () => {
    it('should set default values and selected project as create new project on no project id', () => {
      const component = createComponent();
      component.projectId = NO_PROJECT;
      component.isNoProjectSelected = true;
      component.availableIndustries = [{ name: 'test', type: DiscriminatorIndustry.Mechanical }];
      component.isNewJob = true;

      const _localStorage = Object.getPrototypeOf(localStorage);
      (_localStorage.getItem as jest.Mock).mockReturnValue(
        JSON.stringify({ name: 'test', type: DiscriminatorIndustry.Mechanical })
      );

      component.onShowing();

      expect(component.selectedProjectId).toEqual(NO_PROJECT);
      expect(component.selectedProject).toEqual(component.createNewProjectOption);
      expect(component.jobForm.controls.measurementSystem.value).toEqual(MeasurementSystem.UsScale);
    });

    it('should set the selected project from the projects list when project id is different from NO_PROJECT', () => {
      stateService.allUserProjects$ = of([
        { id: 'project-id', name: 'project-name' },
        { id: 'another-project-id', name: 'another-project-name' },
      ] as ProjectResponse[]);
      const component = createComponent();
      component.projectId = 'project-id';
      component.isNewJob = true;

      component.onShowing();

      expect(component.selectedProjectId).toEqual('project-id');
      expect(component.selectedProject).toEqual({ id: 'project-id', name: 'project-name' } as ProjectResponse);
      expect(component.jobForm.controls.measurementSystem.value).toEqual(MeasurementSystem.UsScale);
    });

    it('should pre populate the values of selected estimate when edit icon is clicked', () => {
      const component = createComponent();
      component.isNewJob = false;
      component.selectedEstimate = {
        name: 'test',
        measurementSystem: MeasurementSystem.UsScale,
        projectId: 'test',
        industry: DiscriminatorIndustry.Mechanical,
        status: 'InProgress',
      } as Estimate;

      component.onShowing();

      expect(component.jobForm.controls.name.value).toEqual('test');
      expect(component.selectedStatusId).toEqual('InProgress');
      expect(component.jobForm.controls.measurementSystem.value).toEqual(MeasurementSystem.UsScale);
    });

    it('should change the value of selected estimate status as "None" if the pre populated value of status is unknown', () => {
      const component = createComponent();
      component.isNewJob = false;
      component.selectedEstimate = {
        name: 'test',
        measurementSystem: MeasurementSystem.UsScale,
        projectId: 'test',
        industry: DiscriminatorIndustry.Mechanical,
        status: 'Draft',
      } as Estimate;

      component.onShowing();

      expect(component.selectedStatusId).toEqual(EstimationStatusTypes.None);
    });
  });

  describe('onSubmit', () => {
    it('should set isSubmitted to true', () => {
      const component = createComponent();
      component.isSubmitted = false;

      component.onSubmit();

      expect(component.isSubmitted).toBe(true);
    });

    it('should call createEstimate on state service', () => {
      const component = createComponent();
      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: DiscriminatorIndustry.Mechanical };
      component.isNoProjectSelected = true;
      component.isNewJob = true;
      component.user = 'testUserName';

      const expectedEstimate = {
        name: 'test',
        measurementSystem: MeasurementSystem.UsScale,
        projectId: undefined,
        industry: DiscriminatorIndustry.Mechanical,
        version: 2,
        status: 'None',
        estimatorName: 'testUserName',
      } as Estimate;

      component.onSubmit();

      expect(stateService.createEstimate).toHaveBeenCalledTimes(1);
      expect(stateService.createEstimate).toHaveBeenCalledWith(expectedEstimate);
    });

    it('should call editEstimate when editing', () => {
      const component = createComponent();
      const estimate: Estimate = { id: '123', name: 'Updated Estimate' } as Estimate;
      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: DiscriminatorIndustry.Mechanical };
      component.isNewJob = false;
      component.selectedEstimate = {
        name: 'test',
        measurementSystem: MeasurementSystem.UsScale,
        projectId: 'test',
        industry: DiscriminatorIndustry.Mechanical,
        status: 'InProgress',
      } as Estimate;

      component.onSubmit();

      expect(estimatesApi.editEstimate).toHaveBeenCalledWith(component.selectedEstimate);
    });

    it('should emit close event', () => {
      const component = createComponent();
      jest.spyOn(component.close, 'emit').mockImplementation(() => {});
      component.currentIndustry = { name: 'test', type: DiscriminatorIndustry.Mechanical };

      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);

      component.onSubmit();

      expect(component.close.emit).toHaveBeenCalledWith(true);
    });

    it('should reset job form', () => {
      const component = createComponent();
      jest.spyOn(component.close, 'emit').mockImplementation(() => {});
      component.currentIndustry = { name: 'test', type: DiscriminatorIndustry.Mechanical };

      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);

      component.onSubmit();

      expect(component.close.emit).toHaveBeenCalledWith(true);
    });

    it('should not submit twice', () => {
      const component = createComponent();
      component.isSubmitted = true;

      component.onSubmit();

      expect(component.isSubmitted).toBe(true);
    });

    it('should manage job creation after creating a new project', () => {
      const component = createComponent();
      component.isNewJob = true;
      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: DiscriminatorIndustry.Mechanical };
      component.selectedProject = component.createNewProjectOption;
      component.user = 'testUserName';
      component.onSubmit();

      const estimate = {
        name: 'test',
        measurementSystem: MeasurementSystem.UsScale,
        projectId: undefined,
        industry: DiscriminatorIndustry.Mechanical,
        version: 2,
        status: 'None',
        estimatorName: 'testUserName',
      } as Estimate;

      expect(livecountJobsFacade.manageJobWithNewProject).toHaveBeenCalledExactlyOnceWith(estimate);
    });
    it('should set selected status ', () => {
      const component = createComponent();
      jest.spyOn(component.close, 'emit').mockImplementation(() => {});
      component.currentIndustry = { name: 'test', type: DiscriminatorIndustry.Mechanical };

      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.selectedStatusId = 'InProgress';
      component.onSubmit();
      let createdJob = component.jobForm.value as Estimate;
      expect(component.close.emit).toHaveBeenCalledWith(true);
      expect(createdJob.status).toEqual('InProgress');
    });

    [
      { isOnAllJobsPage: true, isNoProjectSelected: true, expectedIsNoProjectSelected: true },
      { isOnAllJobsPage: false, isNoProjectSelected: true, expectedIsNoProjectSelected: false },
      { isOnAllJobsPage: true, isNoProjectSelected: false, expectedIsNoProjectSelected: false },
      { isOnAllJobsPage: false, isNoProjectSelected: false, expectedIsNoProjectSelected: false },
    ].forEach((testData) => {
      it('should set isNoProjectSelected correctly', () => {
        const component = createComponent();
        component.isOnAllJobsPage = testData.isOnAllJobsPage;
        component.isNoProjectSelected = testData.isNoProjectSelected;
        component.jobForm.controls.name.setValue('test');
        component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
        component.currentIndustry = { name: 'test', type: DiscriminatorIndustry.Mechanical };
        component.selectedProject = component.createNewProjectOption;

        component.onSubmit();

        expect(component.isNoProjectSelected).toEqual(testData.expectedIsNoProjectSelected);
      });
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
      } as any);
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
      } as any);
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
      component.jobForm.controls.name.setValue('test');
      component.jobForm.controls.measurementSystem.setValue(MeasurementSystem.UsScale);
      component.currentIndustry = { name: 'test', type: DiscriminatorIndustry.Mechanical };
      component.selectedStatusId = 'InProgress';

      component.mapFormFieldsToSelectedEstimate();

      expect(component.selectedEstimate.name).toEqual('test');
      expect(component.selectedEstimate.measurementSystem).toEqual(MeasurementSystem.UsScale);
      expect(component.selectedEstimate.industry).toEqual(DiscriminatorIndustry.Mechanical);
      expect(component.selectedEstimate.status).toEqual('InProgress');
      expect(component.selectedEstimate.version).toEqual(2);
    });
  });
});
