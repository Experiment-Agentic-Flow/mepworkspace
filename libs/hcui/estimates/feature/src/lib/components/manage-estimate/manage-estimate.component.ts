import { Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  ContentLanguage,
  Discriminator,
  DiscriminatorIndustry,
  Region,
} from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/data-access';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { DRAFT, EstimateInfo, EstimateStatus, LaborUnits, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { NO_PROJECT, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoService } from '@ngneat/transloco';
import { locale } from 'devextreme/localization';
import cloneDeep from 'lodash/cloneDeep';
import { Observable, combineLatest } from 'rxjs';
import { map, take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-manage-estimate',
  templateUrl: './manage-estimate.component.html',
  styleUrls: ['./manage-estimate.component.scss'],
})
export class ManageEstimateComponent implements OnInit, OnDestroy {
  @Input() isPopUpVisible: boolean;
  @Input() isNewEstimate: boolean;
  @Input() projectId: string;
  @Input() estimateViewModel: HcuiEstimateViewModel;
  @Input() isProjectSelectionEnabled = false;
  @Output() close: EventEmitter<boolean> = new EventEmitter();
  @ViewChild('estimateName') estimateNameInput: ElementRef;

  mcaaAuthDetails$: Observable<McaaAuthDetails>;
  isFeatureMCAALabour$: Observable<boolean>;
  featureFlags: FeatureToggleData;

  MeasurementSystemKeys: string[] = Object.keys(MeasurementSystem);
  estimateForm: FormGroup;
  statuses: { type: string; name: any }[];
  availableIndustries: { type: DiscriminatorIndustry; name: string }[] = [];
  currentIndustry: { type: DiscriminatorIndustry; name: string };
  currentStatus: { type: string; name: any };
  allowedLaborUnits: any;
  isUkLicense: boolean;
  isCHLicense: boolean;
  laborUnits: Array<LaborUnits | { text: string; disabled: boolean }> = [...Object.values(LaborUnits)];
  region: Region;
  currentLaborUnit: LaborUnits;
  currentMeasuringUnit: string;
  isMechanicalNA: boolean;
  isOnSubmit = false;
  referenceWbsTreeListForRegion: WbsReferenceData[] = [];
  isSpinnerVisible$: Observable<boolean>;
  contentLanguages: { type: string; name: any }[];
  currentContentLanguageName: string;
  isMCAAValid: boolean;
  isAlive: boolean;
  projects: ProjectResponse[];
  isProjectRequired: boolean;
  selectedProject: any;
  selectedProjectId: string;
  createNewProjectOption: ProjectResponse;
  private selectedIndustries = [];
  selectedEstimateForCopy: EstimateInfo;
  projectDropdownPosition: string = 'top';
  doNotCopyFromEstimateOption: EstimateInfo;
  featureDuplicateEstimate: boolean;
  trimbleConnectLicenseId: string;
  lastDuplicateEstimateId: string;
  stateUserId: string;

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private estimateStateService: StateService,
    private estimateFacade: HcuiEstimatesFacade
  ) {
    this.isAlive = true;
    this.estimateStateService.isUkLicense$.pipe(take(1)).subscribe((isUkLicense) => (this.isUkLicense = isUkLicense));
    this.estimateStateService.isCHLicense$.pipe(take(1)).subscribe((result) => (this.isCHLicense = result));

    //set the estimate WbsTreeList from estimateWbsReferenceTrees$ that keeps the WbsReferenceData based on Tier and Region
    this.estimateStateService.estimateWbsReferenceTrees$?.pipe(take(1)).subscribe((estimateWbsTrees) => {
      this.referenceWbsTreeListForRegion = estimateWbsTrees;
    });
    this.isSpinnerVisible$ = this.estimateFacade.isSpinnerVisible$;
    this.estimateFacade.isActionResultSuccessfull$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((isActionResultSuccessfull) => {
        this.isPopUpVisible = !isActionResultSuccessfull;
      });
    this.mcaaAuthDetails$ = this.estimateStateService.mcaaAuthDetails$;
    this.isFeatureMCAALabour$ = this.estimateStateService.featureMCAALabor$;
    this.estimateStateService.featureFlagData$.pipe(takeWhile(() => this.isAlive)).subscribe((featureFlagData) => {
      this.featureFlags = featureFlagData;
      this.featureDuplicateEstimate = featureFlagData.TruEst_DEV_DuplicateEstimate;
    });

    combineLatest([this.isFeatureMCAALabour$, this.mcaaAuthDetails$])
      .pipe(
        takeWhile(() => this.isAlive),
        map(([isFeatureMCAALabour, mcaaAuthDetails]) => {
          if (
            isFeatureMCAALabour &&
            mcaaAuthDetails.mcaaTokenExpired === false &&
            !this.isUkLicense &&
            !this.isCHLicense
          ) {
            return true;
          }
          return false;
        })
      )
      .subscribe((result) => {
        this.isMCAAValid = result;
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

    this.estimateStateService.companySettings$.pipe(take(1)).subscribe((companySettings) => {
      this.region = companySettings.region;

      if (!companySettings.selectedIndustries || companySettings.selectedIndustries.length < 1) {
        this.selectedIndustries = [companySettings.industry];
      } else {
        this.selectedIndustries = companySettings.selectedIndustries;
      }

      this.setAvailableIndustries();
      this.loadPreviousIndustry();
      this.setIsMechanicalNA(this.currentIndustry?.type);
    });

    this.estimateStateService.allUserProjects$.pipe(takeWhile(() => this.isAlive)).subscribe((projects) => {
      const projectsCopy = cloneDeep(projects);
      this.projects = projectsCopy.sort((a, b) => a.name.localeCompare(b.name));
    });

    this.statuses = Object.entries(this.translocoService.translateObject('mepEstimates.status')).map(
      ([key, value]) => ({
        type: key,
        name: value,
      })
    );

    this.contentLanguages = Object.entries(
      this.translocoService.translateObject('mepEstimates.estimates.contentLanguageTypes')
    ).map(([key, value]) => ({
      type: key,
      name: value,
    }));

    locale(this.translocoService.getActiveLang());

    this.estimateStateService.trimbleConnectLicenseId$.pipe(take(1)).subscribe((trimbleConnectLicenseId) => {
      this.trimbleConnectLicenseId = trimbleConnectLicenseId;
    });

    this.estimateStateService.userId$.pipe(take(1)).subscribe((userId) => {
      this.stateUserId = userId;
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
    Object.values(DiscriminatorIndustry).forEach((industry) => {
      if (
        this.selectedIndustries.includes(industry) &&
        !(industry == DiscriminatorIndustry.HVAC && !this.featureFlags.TruEst_HVAC)
      ) {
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
      contentLanguageSelector: [null],
      projectSelector: [null],
      estimateSelector: [null],
    });
    if (this.isCHLicense) {
      const contentLanguageControl = this.estimateForm.get('contentLanguageSelector');
      contentLanguageControl.setValidators([Validators.required]);
      contentLanguageControl.updateValueAndValidity();
    }
  }

  closePopUp() {
    this.close.emit(false);
    this.estimateForm.reset();
    this.currentIndustry = null;
    this.currentStatus = null;
    this.currentLaborUnit = null;
    this.isOnSubmit = false;
    this.isPopUpVisible = false;
  }

  getEnumKeyAsString(scale: MeasurementSystem) {
    return this.MeasurementSystemKeys.filter((key) => MeasurementSystem[key] === scale)[0];
  }

  setDefaultValues() {
    this.setAvailableIndustries();
    this.loadPreviousIndustry();

    if (this.isUkLicense || this.isCHLicense) {
      this.currentMeasuringUnit = this.getEnumKeyAsString(MeasurementSystem.MetricScale);
      this.currentLaborUnit = this.isUkLicense ? LaborUnits.UKLabour : LaborUnits.CHLabour;
    } else {
      if (!this.currentMeasuringUnit && this.region === Discriminator.US) {
        this.currentMeasuringUnit = this.getEnumKeyAsString(MeasurementSystem.UsScale);
      }
      this.currentLaborUnit = this.isMechanicalNA ? LaborUnits.MCAALabor : LaborUnits.TrimbleLabor;
    }

    this.currentStatus = this.statuses.filter(
      (status) => status.type.localeCompare(DRAFT, undefined, { sensitivity: 'accent' }) === 0
    )[0];

    this.setControlValue('measurementUnits', this.currentMeasuringUnit);
    this.setControlValue('contentLanguageSelector', null);
    if (this.isProjectSelectionEnabled) {
      this.selectedProject = this.createNewProjectOption;
    }

    if (this.featureDuplicateEstimate) {

      this.lastDuplicateEstimateId = localStorage.getItem('lastDuplicateEstimateId-' + this.stateUserId);

      if (this.lastDuplicateEstimateId) {
        this.selectedEstimateForCopy = <any>{
          id: this.lastDuplicateEstimateId,
          name: ''
        };
      } else {
        this.selectedEstimateForCopy = this.doNotCopyFromEstimateOption;
      }
    }
  }

  onShowing() {
    this.selectedProjectId = this.projectId;
    this.isProjectRequired =
      this.isProjectSelectionEnabled && (this.isNewEstimate || (!this.isNewEstimate && this.projectId !== NO_PROJECT));

    this.isUkLicense || this.isCHLicense
      ? (this.allowedLaborUnits = [])
      : this.setAllowedLaborUnits(this.isNewEstimate);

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
  }

  onShown() {
    this.estimateNameInput.nativeElement.focus();
  }

  onContentReady(e) {
    e.component.content().parentElement.style.overflow = 'visible';
  }

  public get showWarningForInvalidEstimateName() {
    return this.estimateForm.get('estimateName').invalid && this.isOnSubmit;
  }

  public get showWarningForInvalidMeasurementUnits() {
    return this.estimateForm.get('measurementUnits').invalid && this.isOnSubmit;
  }

  public get showWarningForInvalidContentLanguage() {
    return this.isCHLicense && this.getControlValue('contentLanguageSelector') == null && this.isOnSubmit;
  }

  public get showWarningForInvalidMCAAToken() {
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
      if (this.isCHLicense) {
        this.estimateViewModel.contentLanguage = ContentLanguage[this.getControlValue('contentLanguageSelector').type];
      }
    }
  }

  setAppSettingsRequiredDataForNewEstimate() {
    this.estimateViewModel.industry = this.currentIndustry.type;
    this.estimateViewModel.region = this.region;
    //set the workBreakdownTreeList (which are set based on region, industry and tier) only for the new created estimates
    this.estimateViewModel.workBreakdownTreeList = this.getTreeListForCurrentIndustry();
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

    if (this.isCHLicense) {
      const currentContentLanguageType =
        Object.keys(ContentLanguage)[
          Object.values(ContentLanguage).indexOf(this.estimateViewModel.contentLanguage as ContentLanguage)
        ];
      this.currentContentLanguageName = this.translocoService.translate(
        `mepEstimates.estimates.contentLanguageTypes.${currentContentLanguageType}`
      );
      this.setControlValue('contentLanguageSelector', {
        type: currentContentLanguageType,
        name: this.currentContentLanguageName,
      });
    }
    if (this.isProjectSelectionEnabled) {
      const selectedProject = this.selectedProjectId
        ? this.projects.find((item) => item.id === this.selectedProjectId)
        : null;
      this.selectedProject = selectedProject;
    }
  }

  getCurrencyBasedOnRegion(): Currency {
    switch (this.region) {
      case 'UK':
        return Currency.GBP;
      case 'CH':
        return Currency.CHF;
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
    if (this.isEstimateDataFormInvalid()) {
      return;
    }
    this.mapFormFieldsToViewModel();

    if (this.featureDuplicateEstimate && this.selectedEstimateForCopy !== undefined && this.selectedEstimateForCopy !== this.doNotCopyFromEstimateOption) {
      this.handleCreateEstimateFromTemplate();
    } else {
      if (!!this.selectedProject && this.selectedProject.isCreateNewProjectOption) {
        this.estimateFacade.manageEstimateWithNewProject(
          this.estimateViewModel,
          this.isNewEstimate ? PendingEstimateMode.Create : PendingEstimateMode.Edit
        );
        return;
      }

      if (this.isNewEstimate) {
        this.storeSelectedIndustry();
        this.estimateStateService.setProjectId(this.selectedProjectId);
        this.estimateFacade.createEstimate(this.estimateViewModel);
      } else {
        this.estimateFacade.editEstimate(this.estimateViewModel);
      }
    }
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
      if (
        this.estimateViewModel.laborUnits === LaborUnits.TrimbleLabor &&
        this.currentLaborUnit === LaborUnits.MCAALabor &&
        !this.isMCAAValid
      ) {
        return true;
      }
    }
    return this.estimateForm.invalid;
  }

  setAllowedLaborUnits(isCreate) {
    this.allowedLaborUnits = this.laborUnits.filter((laborUnit) => {
      if (laborUnit === LaborUnits.MCAALabor) {
        if (isCreate) {
          return this.isMechanicalNA;
        } else {
          return this.estimateViewModel.industry === DiscriminatorIndustry.Mechanical;
        }
      }
      if (laborUnit === LaborUnits.UKLabour || laborUnit === LaborUnits.CHLabour) {
        return false;
      }
      return true;
    });
  }

  getTranslatedLabor(laborItem: LaborUnits) {
    switch (laborItem) {
      case LaborUnits.MCAALabor:
        return this.translocoService.translate('mepEstimates.estimates.mcaaLaborTranslationKey');
      case LaborUnits.TrimbleLabor:
        return this.translocoService.translate('mepEstimates.estimates.trimbleLaborTranslationKey');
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

  onIndustryChanged(e) {
    this.setIsMechanicalNA(e.type);

    if (this.isMechanicalNA) {
      this.currentLaborUnit = LaborUnits.MCAALabor;
    }
    this.setAllowedLaborUnits(true);

    if (!this.allowedLaborUnits.includes(this.currentLaborUnit)) {
      this.currentLaborUnit = this.allowedLaborUnits[0];
    }
  }

  setIsMechanicalNA(industry) {
    this.isMechanicalNA = industry === DiscriminatorIndustry.Mechanical && !this.isCHLicense && !this.isUkLicense;
  }

  onEstimateSelectionChanged(event) {
    this.selectedEstimateForCopy = event;
  }

  onDoNotCopyFromEstimateOptionClicked() {
    this.selectedEstimateForCopy = this.doNotCopyFromEstimateOption;
  }

  private getTreeListForCurrentIndustry() {
    return this.referenceWbsTreeListForRegion
      .filter((tree) => tree.industry === this.currentIndustry.type)
      .map((wbsTree) => {
        return <WorkBreakdownTree>{
          id: wbsTree.treeId,
          name: wbsTree.treeName,
          color: wbsTree.color,
        };
      });
  }

  private handleCreateEstimateFromTemplate() {
    let projectInfo: { projectId: string; projectName: string; trimbleConnectLicenseId: string } = {
      projectId: this.selectedProjectId,
    } as any;
    let generateNewProject = false;
    if (!!this.selectedProject && this.selectedProject.isCreateNewProjectOption) {
      generateNewProject = true;
      projectInfo.projectName = this.estimateViewModel.name;
      projectInfo.trimbleConnectLicenseId = this.trimbleConnectLicenseId;
    }

    this.estimateFacade.duplicateEstimate(this.selectedEstimateForCopy.id, this.estimateViewModel, generateNewProject, this.stateUserId, projectInfo);

    this.storeSelectedIndustry();
  }
}
