import { Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { StateService } from '../../application-services/state.service';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { take, takeWhile } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import cloneDeep from 'lodash/cloneDeep';
import { LivecountJobsFacade } from '@hcworkspace/livecount/jobs/data-access';

@Component({
  selector: 'mep-manage-job',
  templateUrl: './manage-job.component.html',
  styleUrls: ['./manage-job.component.scss'],
})
export class ManageJobComponent implements OnInit, OnDestroy {
  @Input() isPopUpVisible: boolean;
  @Input() projectId: string;
  @Output() close: EventEmitter<boolean> = new EventEmitter();

  @ViewChild('name') jobNameInput: ElementRef<HTMLInputElement>;

  isSpinnerVisible$ = this.stateService.isSpinnerVisible$;
  MeasurementSystemKeys: string[] = Object.keys(MeasurementSystem);

  jobForm: FormGroup<{
    name: FormControl<string>;
    measurementSystem: FormControl<string>;
  }>;

  isSubmitted = false;
  availableIndustries: { type: DiscriminatorIndustry; name: string }[] = [];
  private selectedIndustries = [];
  currentIndustry: { type: DiscriminatorIndustry; name: string };
  selectedProject: ProjectResponse;
  selectedProjectId: string;
  createNewProjectOption: ProjectResponse;
  projects: ProjectResponse[];
  isAlive: boolean;
  isNoProjectSelected: boolean;

  constructor(
    private stateService: StateService,
    private livecountJobsFacade: LivecountJobsFacade,
    private translocoService: TranslocoService
  ) {
    this.isAlive = true;
    this.jobForm = new FormGroup({
      name: new FormControl('', [Validators.required, this.whitespaceValidator]),
      measurementSystem: new FormControl(this.MeasurementSystemKeys[0], [Validators.required]),
    });

    this.createNewProjectOption = <any>{
      name: this.translocoService.translateObject('mepEstimates.createNewProject'),
      isCreateNewProjectOption: true,
    };
  }

  ngOnInit(): void {
    this.stateService.companySettings$.pipe(take(1)).subscribe((companySettings) => {
      if (!companySettings.selectedIndustries || companySettings.selectedIndustries.length < 1) {
        this.selectedIndustries = [companySettings.industry];
      } else {
        this.selectedIndustries = companySettings.selectedIndustries;
      }

      this.setAvailableIndustries();
      this.loadPreviousIndustry();
    });

    this.stateService.allUserProjects$.pipe(takeWhile(() => this.isAlive)).subscribe((projects) => {
      const projectsCopy = cloneDeep(projects);
      this.projects = projectsCopy.sort((a, b) => a.name?.localeCompare(b.name));
    });

    this.stateService.hasProjectsFeatureOnLC$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((isTrimbleConnectProjectsFeatureEnabled) => {
        this.isNoProjectSelected = isTrimbleConnectProjectsFeatureEnabled && (this.projectId === NO_PROJECT || !this.projectId);
      });
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  closePopUp() {
    this.isSubmitted = false;
    this.close.emit(true);
    this.jobForm.reset();
    this.currentIndustry = null;
  }

  onShowing() {
    this.selectedProjectId = this.projectId;
    this.setDefaultValues();
  }

  onShown() {
    this.jobNameInput.nativeElement.focus();
  }

  onSubmit() {
    if (this.isSubmitted) {
      return;
    }

    this.isSubmitted = true;

    if (this.jobForm.valid) {
      const job: Estimate = this.jobForm.value as Estimate;
      job.name = job.name.trim();
      job.projectId = this.selectedProjectId;
      job.industry = this.currentIndustry.type;
      job.version = 2;

      if (this.isNoProjectSelected) {
        this.storeSelectedIndustry();
      }

      if (!!this.selectedProject && this.selectedProject == this.createNewProjectOption) {
        this.livecountJobsFacade.manageJobWithNewProject(job);
      } else {
        this.stateService.createEstimate(job);
      }
      this.isNoProjectSelected = false;
      this.close.emit(true);
    }
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }

  private setAvailableIndustries() {
    this.availableIndustries = [];
    Object.values(DiscriminatorIndustry).forEach((industry) => {
      if (this.selectedIndustries.includes(industry)) {
        const localisedIndustry = this.translocoService.translate(`mepEstimates.industry.${industry.toLowerCase()}`);
        this.availableIndustries.push({ type: industry, name: localisedIndustry });
      }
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

  private setDefaultValues() {
    this.setAvailableIndustries();
    this.loadPreviousIndustry();
    this.jobForm.controls.measurementSystem.setValue(this.MeasurementSystemKeys[0]);

    if (this.isNoProjectSelected) {
      this.selectedProject = this.createNewProjectOption;
    } else {
      const selectedProject = this.projects.find((item) => item.id === this.selectedProjectId);
      this.selectedProject = selectedProject;
    }
  }

  onSelectionChanged(event) {
    this.selectedProjectId = event.id;
    this.selectedProject = event;
  }

  onCreateNewProjectOptionClicked() {
    this.selectedProjectId = undefined;
    this.selectedProject = this.createNewProjectOption;
  }

  private storeSelectedIndustry() {
    localStorage.setItem('lastIndustrySelected', JSON.stringify(this.currentIndustry));
  }
}
