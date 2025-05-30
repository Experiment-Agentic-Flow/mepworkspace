import {
  Component,
  ElementRef,
  EventEmitter,
  Inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CompanySettings, Discriminator, DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiDiscriminatorIndustry, HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/models';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import {
  DRAFT,
  EstimateInfo,
  EstimateStatus,
  LaborUnits,
  MeasurementSystem,
} from '@hcworkspace/shared/estimating/estimates/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { hasInvalidCharactersInName } from '@hcworkspace/shared/platform/projects/utilities/connect-folder-name-validator';
import { TranslocoService } from '@ngneat/transloco';
import { locale } from 'devextreme/localization';
import { cloneDeep } from 'lodash';
import { Observable } from 'rxjs';
import { switchMap, take, takeWhile } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { HcuiMcaaApi } from '@hcworkspace/hcui/mcaa/api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-manage-estimate',
  templateUrl: './manage-estimate.component.html',
  styleUrls: ['./manage-estimate.component.scss'],
  standalone: false
})
export class ManageEstimateComponent implements OnInit, OnDestroy {
  @Input() isPopUpVisible: boolean;
  @Input() isNewEstimate: boolean;
  @Input() isEstimateFromAllEstimatesPage: boolean;
  @Input() projectId: string;
  @Input() estimateViewModel: HcuiEstimateViewModel;
  @Input() isProjectSelectionEnabled = false;
  @Output() close: EventEmitter<boolean> = new EventEmitter();
  @ViewChild('estimateName') estimateNameInput: ElementRef;

  WBS_CUSTOMER_KEY = 'MepWbsCustomerForest';
  mcaaAuthDetails$: Observable<McaaAuthDetails>;
  region$: Observable<Region>;
  estimateWbsReferenceTrees$: Observable<WbsReferenceData[]>;

  MeasurementSystemKeys: string[] = Object.keys(MeasurementSystem);
  estimateForm: FormGroup;
  statuses: { type: string; name: any }[];
  availableIndustries: { type: DiscriminatorIndustry; name: string }[] = [];
  currentIndustry: { type: DiscriminatorIndustry; name: string };
  currentStatus: { type: string; name: any };
  allowedLaborUnits: any;
  isUkLicense: boolean;
  laborUnits: LaborUnits[] = [...Object.values(LaborUnits)];
  region: Region;
  currentLaborUnit: LaborUnits;
  currentMeasuringUnit: string;
  isOnSubmit = false;
  isEnterPressed = false;
  referenceWbsTreeListForRegion: WbsReferenceData[] = [];
  isSpinnerVisible$: Observable<boolean>;
  isMCAAValid: boolean;
  isAlive: boolean;
  projects: ProjectResponse[];
  isProjectRequired: boolean;
  selectedProject: any;
  selectedProjectId: string;
  createNewProjectOption: ProjectResponse;
  selectedTemplateEstimateInfo: EstimateInfo;
  projectDropdownPosition: string = 'top';
  doNotCopyFromEstimateOption: EstimateInfo;
  trimbleConnectLicenseId: string;
  lastCreatedEstimateId: string;
  userId: string;
  customerId: string;

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private estimateFacade: HcuiEstimatesFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private authenticateApi: AuthenticateApi,
    private hcuiMcaaApi: HcuiMcaaApi,
    private applicationSettingsApi: ApplicationSettingsApi,
    private projectsApi: ProjectsApi,
    private hcuiWbsApi: HcuiWbsApi,

    @Inject(ENVIRONMENT_TYPE) private environmentType: string
  ) {
    this.isAlive = true;
    this.featureFlagsApi.isUkLicenseFlag$.pipe(take(1)).subscribe((isUkLicense) => (this.isUkLicense = isUkLicense));
   
    this.estimateWbsReferenceTrees$ = this.applicationSettingsApi.region$.pipe(
      takeWhile(() => this.isAlive),
          switchMap((region) => {
            return this.hcuiWbsApi.getRegionalWbsReferenceData(region);
          })
    );

    //set the estimate WbsTreeList from estimateWbsReferenceTrees$ that keeps the WbsReferenceData based on Tier and Region
    this.estimateWbsReferenceTrees$?.pipe(take(1)).subscribe((estimateWbsTrees) => {
      this.referenceWbsTreeListForRegion = estimateWbsTrees;
    });
    // this.applicationSettingsApi.region$
    // .pipe(
    //   switchMap((region) => this.hcuiWbsApi.getRegionalWbsReferenceData(region)),      
    //   take(1),
    //   takeUntilDestroyed()
    // )
    // .subscribe((estimateWbsTrees) => {
    //   this.referenceWbsTreeListForRegion = estimateWbsTrees;
    // });
    
    this.isSpinnerVisible$ = this.estimateFacade.isSpinnerVisible$;
    this.estimateFacade.isActionResultSuccessfull$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((isActionResultSuccessfull) => {
        this.isPopUpVisible = !isActionResultSuccessfull;
      });

    this.estimateFacade.createEstimateInformation$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((createEstimateInformation) => {
        if (!createEstimateInformation?.success) {
          this.isEnterPressed = false;
        }
      });

    this.mcaaAuthDetails$ = this.hcuiMcaaApi.mcaaAuthDetails$;

    this.mcaaAuthDetails$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((mcaaAuthDetails) => {
        this.isMCAAValid = mcaaAuthDetails.mcaaTokenExpired === false && !this.isUkLicense;
      });
    this.createNewProjectOption = <any>{
      name: this.translocoService.translateObject('mepEstimates.createNewProject'),
      isCreateNewProjectOption: true,
    };

    this.doNotCopyFromEstimateOption = <any>{
      name: this.translocoService.translateObject('mepEstimates.estimates.doNotCopy'),
    };
  }

  ngOnInit(): void {
    this.buildForm();

    this.applicationSettingsApi.applicationSettings$.pipe(take(1)).subscribe((companySettings) => {
      this.region = companySettings.region;
      this.customerId = companySettings.tenant;

      this.setAvailableIndustries();
      this.loadPreviousIndustry();
    });

    this.projectsApi.allProjects$.pipe(takeWhile(() => this.isAlive)).subscribe((projects) => {
      const projectsCopy = cloneDeep(projects);
      this.projects = projectsCopy.sort((a, b) => a.name.localeCompare(b.name));
    });

    this.statuses = Object.entries(this.translocoService.translateObject('mepEstimates.status')).map(
      ([key, value]) => ({
        type: key,
        name: value,
      })
    );

    locale(this.translocoService.getActiveLang());

    this.projectsApi.connectLicenseId$.pipe(take(1)).subscribe((trimbleConnectLicenseId) => {
      this.trimbleConnectLicenseId = trimbleConnectLicenseId;
    });

    this.authenticateApi.userId$.pipe(take(1)).subscribe((userId) => {
      this.userId = userId;
    });
  }

  private storeSelectedIndustry() {
    localStorage.setItem('lastIndustrySelected', JSON.stringify(this.currentIndustry));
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

  setAvailableIndustries() {
    this.availableIndustries = [];
    HcuiDiscriminatorIndustry.forEach((industry) => {
      //Do not use HVAC when creating an estimate
      if (industry != DiscriminatorIndustry.HVAC) {
        const localisedIndustry = this.translocoService.translate(`mepEstimates.industry.${industry.toLowerCase()}`);
        this.availableIndustries.push({ type: industry, name: localisedIndustry });
      }
    });
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  buildForm() {
    this.estimateForm = this.formBuilder.group({
      id: [],
      estimateName: ['', [this.whitespaceValidator]],
      estimateId: [],
      industry: [],
      status: [],
      submitDate: [],
      laborUnits: [],
      measurementUnits: [null, Validators.required],
      projectSelector: [null],
      estimateSelector: [null],
    });
  }

  closePopUp() {
    this.close.emit(false);
    this.estimateForm.reset();
    this.currentIndustry = null;
    this.currentStatus = null;
    this.currentLaborUnit = null;
    this.isOnSubmit = false;
    this.isEnterPressed = false;
    this.isPopUpVisible = false;
  }

  getEnumKeyAsString(scale: MeasurementSystem) {
    return this.MeasurementSystemKeys.filter((key) => MeasurementSystem[key] === scale)[0];
  }

  setDefaultValues() {
    this.setAvailableIndustries();
    this.loadPreviousIndustry();

    if (this.isUkLicense) {
      this.currentMeasuringUnit = this.getEnumKeyAsString(MeasurementSystem.MetricScale);
      this.currentLaborUnit = LaborUnits.TrimbleLabor;
    } else {
      if (!this.currentMeasuringUnit && this.region === Discriminator.US) {
        this.currentMeasuringUnit = this.getEnumKeyAsString(MeasurementSystem.UsScale);
      }
      this.currentLaborUnit =
        this.currentIndustry.type === DiscriminatorIndustry.Mechanical && !this.isUkLicense
          ? LaborUnits.MCAALabor
          : LaborUnits.TrimbleLabor;
    }

    this.currentStatus = this.statuses.filter(
      (status) => status.type.localeCompare(DRAFT, undefined, { sensitivity: 'accent' }) === 0
    )[0];

    this.setControlValue('measurementUnits', this.currentMeasuringUnit);
    if (this.isProjectSelectionEnabled) {
      this.selectedProject = this.createNewProjectOption;
    }

    this.lastCreatedEstimateId = localStorage.getItem('lastCreatedEstimateId-' + this.userId);

    if (this.lastCreatedEstimateId) {
      this.selectedTemplateEstimateInfo = <any>{
        id: this.lastCreatedEstimateId,
      };
    } else {
      this.selectedTemplateEstimateInfo = this.doNotCopyFromEstimateOption;
    }
  }

  onShowing() {
    this.selectedProjectId = this.projectId;
    this.isProjectRequired =
      this.isProjectSelectionEnabled && (this.isNewEstimate || (!this.isNewEstimate && this.projectId !== NO_PROJECT));

    if (this.isNewEstimate) {
      this.setDefaultValues();
      if (this.estimateViewModel.name) {
        this.setControlValue('estimateName', this.estimateViewModel.name);
      }

      if (this.estimateViewModel.estimateid) {
        this.setControlValue('estimateId', this.estimateViewModel.estimateid);
      }
    } else {
      this.mapViewModelToFormFields();
    }

    this.setAllowedLaborUnits(this.currentIndustry?.type, this.isNewEstimate);
  }

  onShown() {
    this.estimateNameInput.nativeElement.focus();
  }

  onContentReady(e) {
    e.component.content().parentElement.style.overflow = 'visible';
  }

  private isEstimateNameInvalid() {
    const estimateName = this.estimateForm?.controls.estimateName;
    return this.isOnSubmit && estimateName.invalid && estimateName.errors;
  }

  public get showErrorForWhitespaceInvalidEstimateName() {
    return this.isEstimateNameInvalid() && this.estimateForm?.controls.estimateName.errors?.whitespace;
  }

  public get showErrorForInvalidCharactersInEstimateName() {
    return this.isEstimateNameInvalid() && this.estimateForm?.controls.estimateName.errors?.invalidCharactersInName;
  }

  public get showErrorForInvalidMeasurementUnits() {
    return this.estimateForm.get('measurementUnits').invalid && this.isOnSubmit;
  }

  public get showErrorForInvalidMCAAToken() {
    return !this.isNewEstimate && this.estimateViewModel.laborUnits === LaborUnits.MCAALabor
      ? false
      : this.currentLaborUnit === LaborUnits.MCAALabor && !this.isMCAAValid && this.isOnSubmit;
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }

  mapFormFieldsToViewModel() {
    this.estimateViewModel.name = this.trimString(this.getControlValue('estimateName'));
    this.estimateViewModel.estimateid = this.trimString(this.getControlValue('estimateId'));
    this.estimateViewModel.laborUnits = this.currentLaborUnit;
    this.estimateViewModel.mcaaLaborChosen = this.currentLaborUnit === LaborUnits.MCAALabor;
    this.estimateViewModel.currency = this.getCurrencyBasedOnRegion();
    this.estimateViewModel.status = this.currentStatus.type as EstimateStatus;
    this.estimateViewModel.measurementSystem = MeasurementSystem[this.getControlValue('measurementUnits')];
    this.estimateViewModel.dueDate = this.getControlValue('submitDate');
    this.estimateViewModel.version = this.isNewEstimate ? 2 : this.estimateViewModel.version;
    if (this.selectedProjectId && this.selectedProjectId !== NO_PROJECT) {
      this.estimateViewModel.projectId = this.selectedProjectId;
    }
    if (this.isNewEstimate) {
      this.setAppSettingsRequiredDataForNewEstimate();
    }
  }

  setAppSettingsRequiredDataForNewEstimate() {
    this.estimateViewModel.industry = this.currentIndustry.type;
    this.estimateViewModel.region = this.region;
  }

  mapViewModelToFormFields() {
    this.setControlValue('estimateName', this.estimateViewModel.name);
    this.setControlValue('estimateId', this.estimateViewModel.estimateid);
    this.currentStatus = this.statuses.filter(
      (status) => status.type.localeCompare(this.estimateViewModel.status, undefined, { sensitivity: 'accent' }) === 0
    )[0];
    this.setControlValue('submitDate', this.estimateViewModel.dueDate);
    this.currentLaborUnit = this.estimateViewModel.laborUnits as LaborUnits;
    this.currentMeasuringUnit = this.MeasurementSystemKeys.filter(
      (key) => MeasurementSystem[key] === this.estimateViewModel.measurementSystem
    )[0];
    this.setControlValue('measurementUnits', this.currentMeasuringUnit);

    const localisedIndustry = this.translocoService.translate(
      `mepEstimates.industry.${this.estimateViewModel.industry.toLowerCase()}`
    );
    this.availableIndustries = [{ type: this.estimateViewModel.industry, name: localisedIndustry }];
    this.loadPreviousIndustry();

    if (this.isProjectSelectionEnabled) {
      const userProject = this.selectedProjectId
        ? this.projects.find((item) => item.id === this.selectedProjectId)
        : null;
      const isProjectWithoutAccess: boolean =
        !userProject && this.selectedProjectId && this.selectedProjectId !== NO_PROJECT;

      if (isProjectWithoutAccess) {
        const projectWithoutAccess: Partial<ProjectResponse> = {
          id: this.selectedProjectId,
          name: this.translocoService.translate('mepEstimates.notInvitedToProject'),
        };
        this.selectedProject = projectWithoutAccess;
      } else {
        this.selectedProject = userProject;
      }
    }
  }

  getCurrencyBasedOnRegion(): Currency {
    switch (this.region) {
      case 'UK':
        return Currency.GBP;
      default:
        return Currency.USD;
    }
  }

  trimString(input: string): string {
    return input ? input.trim() : '';
  }
  getControlValue(controlName: string): any {
    return this.estimateForm.get(controlName).value;
  }
  setControlValue(controlName: string, value: any) {
    this.estimateForm.get(controlName).setValue(value);
  }

  onSubmit(): void {
    this.isOnSubmit = true;

    //checking if the form is invalid or the "Enter" key was already pressed to not create multiple estimates
    if (this.isEstimateDataFormInvalid() || this.isEnterPressed) {
      return;
    }

    this.isEnterPressed = true;

    this.mapFormFieldsToViewModel();

    if (this.isNewEstimate) {
      let projectInfo: { projectId: string; projectName: string; trimbleConnectLicenseId: string } = {
        projectId: this.selectedProjectId,
      } as any;
      let generateNewProject = false;
      if (!!this.selectedProject && this.selectedProject.isCreateNewProjectOption) {
        generateNewProject = true;
        projectInfo.projectName = this.estimateViewModel.name;
        projectInfo.trimbleConnectLicenseId = this.trimbleConnectLicenseId;
      }

      this.estimateFacade.startCreateEstimate({
        transactionId: Guid.create().toString(),
        estimateViewModel: { ...this.estimateViewModel },
        generateNewProject: generateNewProject,
        projectInfo: projectInfo,
        templateEstimateId: this.selectedTemplateEstimateInfo?.id,
        customerForest: `${this.WBS_CUSTOMER_KEY}_${this.customerId}_${this.environmentType}`,
      });
      this.storeSelectedIndustry();
    } else {
      this.estimateFacade.editEstimate(this.estimateViewModel);
    }
  }

  isNECALabor(laborUnit: LaborUnits) {
    return (
      laborUnit === LaborUnits.NECANormal ||
      laborUnit === LaborUnits.NECADifficult ||
      laborUnit === LaborUnits.NECAVeryDifficult
    );
  }

  isEstimateDataFormInvalid(): boolean {
    if (this.isProjectRequired && !this.selectedProjectId && !this.selectedProject.isCreateNewProjectOption) {
      return true;
    }
    if (this.isNewEstimate) {
      if (this.currentLaborUnit === LaborUnits.MCAALabor && !this.isMCAAValid) {
        return true;
      }
    } else {
      const existing = this.estimateViewModel.laborUnits;
      if (existing !== LaborUnits.MCAALabor && this.currentLaborUnit === LaborUnits.MCAALabor && !this.isMCAAValid) {
        return true;
      }
    }
    return this.estimateForm.invalid;
  }

  private setAllowedLaborUnits(industry: DiscriminatorIndustry, isCreate: boolean) {
    this.allowedLaborUnits = this.laborUnits.filter((laborUnit) => {
      switch (laborUnit) {
        case LaborUnits.MCAALabor:
          return this.currentIndustry.type === DiscriminatorIndustry.Mechanical && !this.isUkLicense;
        case LaborUnits.NECANormal:
        case LaborUnits.NECADifficult:
        case LaborUnits.NECAVeryDifficult:
          return industry === DiscriminatorIndustry.Electrical && isCreate && !this.isUkLicense;
        case LaborUnits.UKLabour:
          return false;
        case LaborUnits.CustomLabor:
          return false;
        default:
          return true;
      }
    });
  }

  getTranslatedLabor(laborItem: LaborUnits) {
    switch (laborItem) {
      case LaborUnits.MCAALabor:
        return this.translocoService.translate('mepEstimates.estimates.laborUnitNames.mcaaLabor');
      case LaborUnits.TrimbleLabor: {
        return this.translocoService.translate('mepEstimates.estimates.laborUnitNames.trimbleLabor');
      }
      case LaborUnits.Labor2:
        return this.translocoService.translate('mepEstimates.estimates.laborUnitNames.labor2');
      case LaborUnits.Labor3:
        return this.translocoService.translate('mepEstimates.estimates.laborUnitNames.labor3');
      case LaborUnits.NECANormal:
        return this.translocoService.translate('mepEstimates.estimates.laborUnitNames.necaNormal');
      case LaborUnits.NECADifficult:
        return this.translocoService.translate('mepEstimates.estimates.laborUnitNames.necaDifficult');
      case LaborUnits.NECAVeryDifficult:
        return this.translocoService.translate('mepEstimates.estimates.laborUnitNames.necaVeryDifficult');
    }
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

  onIndustryChanged(e: { type: DiscriminatorIndustry }) {
    if (this.currentIndustry.type === DiscriminatorIndustry.Mechanical && !this.isUkLicense) {
      this.currentLaborUnit = LaborUnits.MCAALabor;
    }
    this.setAllowedLaborUnits(e.type, true);

    if (!this.allowedLaborUnits.includes(this.currentLaborUnit)) {
      this.currentLaborUnit = this.allowedLaborUnits[0];
    }
  }

  onEstimateSelectionChanged(event) {
    this.selectedTemplateEstimateInfo = event;
  }

  onDoNotCopyFromEstimateOptionClicked() {
    this.selectedTemplateEstimateInfo = this.doNotCopyFromEstimateOption;
  }

  onEstimateNameChanged() {
    this.validateInvalidCharactersInEstimateName();
  }

  private validateInvalidCharactersInEstimateName() {
    //invalid characters are not accepted in project name, in Connect.
    //If a new estimate is created in a new project with the same name, invalid characters are also not accepted in the estimate name.
    const estimateNameControl = this.estimateForm?.controls.estimateName;
    const invalid =
      this.isProjectRequired &&
      !!this.selectedProject?.isCreateNewProjectOption &&
      hasInvalidCharactersInName(estimateNameControl.value);
    if (invalid) {
      estimateNameControl.setErrors({ invalidCharactersInName: invalid });
    }
    //when name is valid against invalid characters, remove 'invalidCharactersInName' error
    //whitespace validator is executed before this method is called from 'onSelectionChanged' so if name has whitespace error, it should not be removed;
    //because we currently show only one error message, only set errors to null when invalidCharactersInName previously existed
    else if (estimateNameControl.errors?.invalidCharactersInName) {
      estimateNameControl.setErrors(null);
    }
  }
}
