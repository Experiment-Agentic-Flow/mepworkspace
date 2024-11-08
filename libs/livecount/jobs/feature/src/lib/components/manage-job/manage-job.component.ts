import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
  computed,
} from '@angular/core';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { LivecountDiscriminatorIndustry } from '@hcworkspace/livecount/models/model';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, EstimateStatus, MeasurementSystem, NONE } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { hasInvalidCharactersInName } from '@hcworkspace/shared/platform/projects/utilities/connect-folder-name-validator';
import { TranslocoService } from '@ngneat/transloco';
import { cloneDeep } from 'lodash';
import { take, takeWhile } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { StatusTypes } from '../../containers/jobs/configuration/project-jobs-page-config';

@Component({
  selector: 'mep-manage-job',
  templateUrl: './manage-job.component.html',
  styleUrls: ['./manage-job.component.scss'],
})
export class ManageJobComponent implements OnInit, OnDestroy {
  @Input() isPopUpVisible: boolean;
  @Input() projectId: string;
  @Output() close: EventEmitter<boolean> = new EventEmitter();
  @Input() selectedEstimate: Estimate;
  @Input() isNewJob: boolean;
  @Input() isOnAllJobsPage: boolean;

  @ViewChild('name') jobNameInput: ElementRef<HTMLInputElement>;

  isSpinnerVisible$ = this.stateService.isSpinnerVisible$;
  readonly MeasurementSystem = MeasurementSystem;

  jobForm: FormGroup<{
    name: FormControl<string>;
    measurementSystem: FormControl<MeasurementSystem>;
  }>;

  isSubmitted = false;
  availableIndustries: { type: DiscriminatorIndustry; name: string }[] = [];
  currentIndustry: { type: DiscriminatorIndustry; name: string };
  selectedProject: ProjectResponse;
  selectedProjectId: string;
  createNewProjectOption: ProjectResponse;
  projects: ProjectResponse[];
  isAlive: boolean;
  isNoProjectSelected: boolean;

  canSelectMeasurementUnits = computed(() => {
    const region = this.applicationSettingsApi.region();
    return region === 'US' || region === 'CA';
  });
  statusOptions: { id: EstimateStatus; name: string }[];
  selectedStatusId: EstimateStatus;
  user: string;

  constructor(
    private applicationSettingsApi: ApplicationSettingsApi,
    private stateService: StateService,
    private livecountJobsFacade: LivecountJobsFacade,
    private translocoService: TranslocoService,
    public estimatesApi: EstimatesApi,
    private authenticateApi: AuthenticateApi
  ) {
    this.isAlive = true;
    this.jobForm = new FormGroup({
      name: new FormControl('', [Validators.required, this.whitespaceValidator]),
      measurementSystem: new FormControl(this.getDefaultMeasurementSystem(), [Validators.required]),
    });

    this.createNewProjectOption = <any>{
      name: this.translocoService.translateObject('mepEstimates.createNewProject'),
      isCreateNewProjectOption: true,
    };
    this.statusOptions = [
      { id: StatusTypes.None, name: this.translocoService.translate('mepEstimates.status.none') },
      { id: StatusTypes.InProgress, name: this.translocoService.translate('mepEstimates.status.inprogress') },
      { id: StatusTypes.ReadyForEstimating, name: this.translocoService.translate('mepEstimates.status.readyforestimating') },
      { id: StatusTypes.Completed, name: this.translocoService.translate('mepEstimates.status.completed') },
    ];
  }

  ngOnInit(): void {
    this.setAvailableIndustries();
    this.loadPreviousIndustry();

    this.stateService.allUserProjects$.pipe(takeWhile(() => this.isAlive)).subscribe((projects) => {
      const projectsCopy = cloneDeep(projects);
      this.projects = projectsCopy.sort((a, b) => a.name?.localeCompare(b.name));
    });

    this.stateService.hasProjectsFeatureOnLC$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((isTrimbleConnectProjectsFeatureEnabled) => {
        this.isNoProjectSelected =
          isTrimbleConnectProjectsFeatureEnabled && (this.projectId === NO_PROJECT || this.isOnAllJobsPage);
      });

    this.setDefaultStatus();

    this.authenticateApi.userName$.pipe(take(1)).subscribe((userName) => {
      this.user = userName;
    });
  }

  ngOnDestroy(): void {
    this.isAlive = false;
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
    this.selectedProjectId = this.projectId;
    this.setDefaultValues();
    if (!this.isNewJob) {
      this.jobForm.controls.name.setValue(this.selectedEstimate.name);
      const localisedIndustry = this.translocoService.translate(
        `mepEstimates.industry.${this.selectedEstimate.industry.toLowerCase()}`
      );
      this.currentIndustry = { type: this.selectedEstimate.industry, name: localisedIndustry };
      this.availableIndustries = [{ type: this.selectedEstimate.industry, name: localisedIndustry }];
      this.jobForm.controls.measurementSystem.setValue(this.selectedEstimate.measurementSystem);
      this.selectedStatusId = this.statusOptions.find(status => status.id === this.selectedEstimate.status) ? this.selectedEstimate.status : StatusTypes.None;
    }
  }

  onShown() {
    this.jobNameInput.nativeElement.focus();
  }

  onSubmit() {
    this.isSubmitted = true;

    if (this.jobForm.valid) {
      const job: Estimate = this.jobForm.value as Estimate;
      job.name = job.name.trim();
      job.projectId = this.selectedProjectId;
      job.industry = this.currentIndustry.type;
      job.version = 2;
      job.status = this.selectedStatusId;

      if (this.isNoProjectSelected) {
        this.storeSelectedIndustry();
      }

      if (!this.isNewJob) {
        this.mapFormFieldsToSelectedEstimate();
        this.estimatesApi.editEstimate(this.selectedEstimate);
      } else {
        job.estimatorName = this.user;
        if (!!this.selectedProject && this.selectedProject == this.createNewProjectOption) {
          this.livecountJobsFacade.manageJobWithNewProject(job);
        } else {
          this.stateService.createEstimate(job);
        }
      }

      // Needed to fix an issue when creating a Job from the Jobs without a projects page
      // Can be removed with the Jobs without project page
      if (!this.isOnAllJobsPage) {
        this.isNoProjectSelected = false;
      }

      this.close.emit(true);
    }
  }

  mapFormFieldsToSelectedEstimate() {
    this.selectedEstimate.name = this.jobForm.controls.name.value;
    this.selectedEstimate.projectId = this.selectedProjectId;
    this.selectedEstimate.industry = this.currentIndustry.type;
    this.selectedEstimate.version = 2;
    this.selectedEstimate.status = this.selectedStatusId;
    this.selectedEstimate.measurementSystem = this.jobForm.controls.measurementSystem.value;
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }

  private setAvailableIndustries() {
    this.availableIndustries = [];
    LivecountDiscriminatorIndustry.forEach((industry) => {
      const localisedIndustry = this.translocoService.translate(`mepEstimates.industry.${industry.toLowerCase()}`);
      this.availableIndustries.push({ type: industry, name: localisedIndustry });
    });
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

  private setDefaultValues() {
    this.setAvailableIndustries();
    this.loadPreviousIndustry();

    this.jobForm.controls.measurementSystem.setValue(this.getDefaultMeasurementSystem());

    if (this.isNoProjectSelected) {
      this.selectedProject = this.createNewProjectOption;
    } else {
      const selectedProject = this.projects.find((item) => item.id === this.selectedProjectId);
      this.selectedProject = selectedProject;
    }
    this.setDefaultStatus();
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
