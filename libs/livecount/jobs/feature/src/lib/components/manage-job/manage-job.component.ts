import {
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  computed,
  inject,
} from '@angular/core';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, EstimateStatus, MeasurementSystem, NONE } from '@hcworkspace/shared/estimating/estimates/model';
import { IndustriesApi } from '@hcworkspace/shared/estimating/industries/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { hasInvalidCharactersInName } from '@hcworkspace/shared/platform/projects/utilities/connect-folder-name-validator';
import { TranslocoService } from '@jsverse/transloco';
import { cloneDeep } from 'lodash';
import { take } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { EstimationStatusTypes } from '../../containers/jobs/configuration/project-jobs-page-config';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-manage-job',
  templateUrl: './manage-job.component.html',
  styleUrls: ['./manage-job.component.scss'],
  standalone: false,
})
export class ManageJobComponent implements OnInit {
  @Input() isPopUpVisible: boolean;
  @Input() projectId: string;
  @Output() close: EventEmitter<boolean> = new EventEmitter();
  @Input() selectedEstimate: Estimate;
  @Input() isNewJob: boolean;
  @Input() isOnAllJobsPage: boolean;
  @Input() isProjectSelectionEnabled = false;

  @ViewChild('name') jobNameInput: ElementRef<HTMLInputElement>;

  isSpinnerVisible$ = this.stateService.isSpinnerVisible$;
  readonly MeasurementSystem = MeasurementSystem;

  jobForm: FormGroup<{
    name: FormControl<string>;
    measurementSystem: FormControl<MeasurementSystem>;
  }>;

  isSubmitted = false;
  availableIndustries: { type: Industry; name: string }[] = [];
  currentIndustry: { type: Industry; name: string };
  selectedProject: ProjectResponse;
  selectedProjectId: string;
  createNewProjectOption: ProjectResponse;
  projects: ProjectResponse[];

  canSelectMeasurementUnits = computed(() => {
    const region = this.applicationSettingsApi.region();
    return region === 'US' || region === 'CA';
  });
  statusOptions: { id: EstimateStatus; name: string }[];
  selectedStatusId: EstimateStatus;
  user: string;

  private isNoProjectSelected: boolean;
  private isTrimbleConnectProjectsFeatureEnabled = false;
  get showProjectDropdown(): boolean {
    return this.isTrimbleConnectProjectsFeatureEnabled && this.isProjectSelectionEnabled;
  }

  private readonly destroy: DestroyRef = inject(DestroyRef);

  constructor(
    private applicationSettingsApi: ApplicationSettingsApi,
    private stateService: StateService,
    private livecountJobsFacade: LivecountJobsFacade,
    private translocoService: TranslocoService,
    public estimatesApi: EstimatesApi,
    private authenticateApi: AuthenticateApi,
    private industriesApi: IndustriesApi
  ) {
    this.jobForm = new FormGroup({
      name: new FormControl('', [Validators.required, this.whitespaceValidator]),
      measurementSystem: new FormControl(this.getDefaultMeasurementSystem(), [Validators.required]),
    });

    this.createNewProjectOption = <any>{
      name: this.translocoService.translateObject('mepEstimates.createNewProject'),
      isCreateNewProjectOption: true,
    };
    this.statusOptions = Object.values(EstimationStatusTypes).map((statusType) => ({
      id: statusType,
      name: this.translocoService.translate(`mepEstimates.status.${statusType.toLowerCase()}`),
    }));
  }

  ngOnInit(): void {
    this.setAvailableIndustries();
    this.loadPreviousIndustry();

    this.stateService.allUserProjects$.pipe(takeUntilDestroyed(this.destroy)).subscribe((projects) => {
      const projectsCopy = cloneDeep(projects);
      this.projects = projectsCopy.sort((a, b) => a.name?.localeCompare(b.name));
    });

    this.stateService.hasProjectsFeatureOnLC$
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe((isTrimbleConnectProjectsFeatureEnabled) => {
        this.isTrimbleConnectProjectsFeatureEnabled = isTrimbleConnectProjectsFeatureEnabled;
        this.isNoProjectSelected =
          isTrimbleConnectProjectsFeatureEnabled && (this.projectId === NO_PROJECT || this.isOnAllJobsPage);
      });

    this.setDefaultStatus();

    this.authenticateApi.userName$.pipe(take(1)).subscribe((userName) => {
      this.user = userName;
    });
  }

  closePopUp() {
    this.close.emit(true);
    this.isPopUpVisible = false;
    this.isSubmitted = false;
    this.jobForm.reset();
    this.currentIndustry = null;
    this.setDefaultStatus();
  }

  onShowing() {
    this.isSubmitted = false;
    this.setDefaultValues();
    if (this.isNewJob) {
      if (this.isNoProjectSelected) {
        this.selectedProject = this.createNewProjectOption;
      } else {
        this.selectedProjectId = this.projectId;
        this.selectedProject = this.projects.find((item) => item.id === this.selectedProjectId);
      }
    } else {
      this.populateFormForEdit();
    }
  }

  private setDefaultValues() {
    this.setAvailableIndustries();
    this.loadPreviousIndustry();

    this.jobForm.controls.measurementSystem.setValue(this.getDefaultMeasurementSystem());

    this.setDefaultStatus();
  }

  private populateFormForEdit() {
    this.jobForm.controls.name.setValue(this.selectedEstimate.name);
    const localisedIndustry = this.translocoService.translate(
      `mepEstimates.industry.${this.selectedEstimate.industry.toLowerCase()}`
    );
    this.currentIndustry = { type: this.selectedEstimate.industry, name: localisedIndustry };
    this.availableIndustries = [{ type: this.selectedEstimate.industry, name: localisedIndustry }];
    this.jobForm.controls.measurementSystem.setValue(this.selectedEstimate.measurementSystem);
    this.selectedStatusId = EstimationStatusTypes[this.selectedEstimate.status] ?? EstimationStatusTypes.None;
    this.selectedProjectId = this.selectedEstimate.projectId;

    if (this.showProjectDropdown) {
      this.initializeSelectedProjectForEdit();
    }
  }

  private initializeSelectedProjectForEdit() {
    if (!this.selectedProjectId) {
      this.selectedProject = null;
      return;
    }

    if (this.selectedProjectId === NO_PROJECT) {
      this.selectedProject = this.createNewProjectOption;
      return;
    }

    const userProject = this.projects.find((item) => item.id === this.selectedProjectId);

    if (userProject) {
      this.selectedProject = userProject;
    } else {
      // User doesn't have access to this project
      this.selectedProject = {
        id: this.selectedProjectId,
        name: this.translocoService.translate('mepEstimates.notInvitedToProject'),
      } as ProjectResponse;
    }
  }

  onShown() {
    this.jobNameInput.nativeElement.focus();
  }

  onSubmit() {
    this.isSubmitted = true;

    if (!this.jobForm.valid) {
      return;
    }

    const job = this.buildJobFromForm();
    const isCreatingNewProject = !!this.selectedProject && this.selectedProject === this.createNewProjectOption;

    if (this.isNewJob) {
      this.handleNewJobSubmission(job, isCreatingNewProject);
    } else {
      this.handleExistingJobUpdate(isCreatingNewProject);
    }

    this.close.emit(true);
  }

  private buildJobFromForm(): Estimate {
    const job: Estimate = {
      ...this.jobForm.value,
      name: this.jobForm.value.name.trim(),
      projectId: this.selectedProjectId,
      industry: this.currentIndustry.type,
      version: 2,
      status: this.selectedStatusId,
      estimatorName: this.user,
    } as Estimate;

    if (this.isNoProjectSelected) {
      this.storeSelectedIndustry();
    }

    return job;
  }

  private handleNewJobSubmission(job: Estimate, isCreatingNewProject: boolean): void {
    if (isCreatingNewProject) {
      this.livecountJobsFacade.manageJobWithNewProject(job);
    } else {
      this.stateService.createEstimate(job);
    }
  }

  private handleExistingJobUpdate(isCreatingNewProject: boolean): void {
    this.mapFormFieldsToSelectedEstimate(!isCreatingNewProject);

    if (isCreatingNewProject) {
      this.livecountJobsFacade.updateJobWithNewProject(this.selectedEstimate);
    } else {
      this.estimatesApi.updateSelectedEstimate(this.selectedEstimate);
    }
  }

  private mapFormFieldsToSelectedEstimate(includeProjectId: boolean = true) {
    this.selectedEstimate.name = this.jobForm.controls.name.value.trim();
    this.selectedEstimate.industry = this.currentIndustry.type;
    this.selectedEstimate.version = 2;
    this.selectedEstimate.status = this.selectedStatusId;
    this.selectedEstimate.measurementSystem = this.jobForm.controls.measurementSystem.value;
    if (this.selectedProject === this.createNewProjectOption) {
      this.selectedEstimate.projectId = NO_PROJECT;
    }
    if (includeProjectId) {
      this.selectedEstimate.projectId = this.selectedProjectId;
    }
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }

  private setAvailableIndustries() {
    this.availableIndustries = this.industriesApi.getIndustries().map((industry) => ({
      type: industry.type,
      name: industry.name,
    }));
  }

  private loadPreviousIndustry() {
    const previousIndustryValue = localStorage.getItem('lastIndustrySelected');
    const previousIndustry = previousIndustryValue ? JSON.parse(previousIndustryValue) : undefined;
    if (previousIndustry && this.availableIndustries.findIndex((ai) => ai.type === previousIndustry.type) >= 0) {
      this.currentIndustry = previousIndustry;
    } else {
      this.currentIndustry = this.availableIndustries[0];
    }
  }

  private getDefaultMeasurementSystem() {
    const region = this.applicationSettingsApi.region();
    return region === 'US' || region === 'CA' ? MeasurementSystem.UsScale : MeasurementSystem.MetricScale;
  }

  private setDefaultStatus() {
    this.selectedStatusId = this.statusOptions.filter(
      (status) => status.id.localeCompare(NONE, undefined, { sensitivity: 'accent' }) === 0
    )[0].id;
  }

  onSelectionChanged(event) {
    this.selectedProjectId = event.id;
    this.selectedProject = event;
    this.validateInvalidCharactersInEstimateName();
  }

  onCreateNewProjectOptionClicked() {
    this.selectedProjectId = undefined;
    this.selectedProject = this.createNewProjectOption;
    this.validateInvalidCharactersInEstimateName();
  }

  onNameChanged() {
    this.validateInvalidCharactersInEstimateName();
  }

  private storeSelectedIndustry() {
    localStorage.setItem('lastIndustrySelected', JSON.stringify(this.currentIndustry));
  }

  private validateInvalidCharactersInEstimateName() {
    //invalid characters are not accepted in project name, in Connect.
    //If a new estimate is created in a new project with the same name, invalid characters are also not accepted in the estimate name.
    const jobNameControl = this.jobForm?.controls.name;
    const invalid =
      !!this.selectedProject &&
      this.selectedProject == this.createNewProjectOption &&
      hasInvalidCharactersInName(jobNameControl.value);

    if (invalid) {
      jobNameControl.setErrors({ invalidCharactersInName: invalid });
    }
    //when name is valid against invalid characters, remove 'invalidCharactersInName' error
    //whitespace validator is executed before this method is called from 'onSelectionChanged' so if name has whitespace error, it should not be removed;
    //because we currently show only one error message, only set errors to null when invalidCharactersInName previously existed
    else if (jobNameControl.errors?.invalidCharactersInName) {
      jobNameControl.setErrors(null);
    }
  }

  private isJobNameInvalid() {
    const jobName = this.jobForm?.controls.name;
    return this.isSubmitted && jobName.invalid && jobName.errors;
  }

  public get showErrorForWhitespaceInvalidJobName(): boolean {
    const jobName = this.jobForm?.controls.name;
    return this.isJobNameInvalid() && (jobName.errors?.required || jobName.errors?.whitespace);
  }

  public get showErrorForInvalidCharactersInJobName(): boolean {
    return this.isJobNameInvalid() && this.jobForm?.controls.name.errors?.invalidCharactersInName;
  }
}
