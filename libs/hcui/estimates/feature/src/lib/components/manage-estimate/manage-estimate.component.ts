import { Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  ApplicationType,
  ContentLanguage,
  Discriminator,
  DiscriminatorIndustry,
  MeasurementUnits,
  Region,
  WorkBreakdownTree,
} from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/data-access';
import { DRAFT, EstimateStatus, LaborUnits, MeasurementSystem } from '@hcworkspace/shared/estimates/model';
import { ProjectModel } from '@hcworkspace/shared/projects/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { locale } from 'devextreme/localization';
import cloneDeep from 'lodash/cloneDeep';
import { combineLatest, Observable } from 'rxjs';
import { map, take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { NO_PROJECT } from './../../models/estimate-constants';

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
  @ViewChild('estimateProjectSelector') estimateProjectSelector;

  applicationId: string;
  mcaaAuthDetails$: Observable<McaaAuthDetails>;
  isFeatureMCAALabour$: Observable<boolean>;

  MeasurementSystemKeys: string[] = Object.keys(MeasurementSystem);
  estimateForm: FormGroup;
  statuses: { type: string; name: any }[];
  availableIndustries: {type: string; name: any}[] = [];
  currentIndustry:  { type: string; name: any };
  currentStatus: { type: string; name: any };
  allowedLaborUnits: any;
  isUkLicense: boolean;
  isCHLicense: boolean;
  laborUnits: Array<LaborUnits | { text: string; disabled: boolean }> = [...Object.values(LaborUnits)];
  industry: DiscriminatorIndustry;
  region: Region;
  currentLaborUnit: LaborUnits;
  currentMeasuringUnit: string;
  isMechanicalNA: boolean;
  isOnSubmit = false;
  estimateWbsTreeList: WorkBreakdownTree[] = [];
  isSpinnerVisible$: Observable<boolean>;
  contentLanguages: { type: string; name: any }[];
  currentContentLanguageName: string;
  isMCAAValid: boolean;
  isAlive: boolean;
  defaultMeasurementUnits: MeasurementUnits;
  projects: ProjectModel[];
  isProjectRequired: boolean;
  selectedProjectId: string;
  createNewProjectOption: ProjectModel;
  isFormSubmitted = false;
  selectIndustryEnabled = false;

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private estimateStateService: StateService,
    private estimateFacade: HcuiEstimatesFacade
  ) {
    this.isAlive = true;
    this.estimateStateService.isUkLicense$.pipe(take(1)).subscribe((isUkLicense) => (this.isUkLicense = isUkLicense));
    this.estimateStateService.isCHLicense$.pipe(take(1)).subscribe((result) => (this.isCHLicense = result));
   

    //set the estimate WbsTreeList from estimateWbsReferenceTrees$ that keeps the WbsReferenceData based on Tier
    this.estimateStateService.estimateWbsReferenceTrees$?.pipe(take(1)).subscribe((estimateWbsTrees) => {
      this.estimateWbsTreeList = estimateWbsTrees.map((wbsTree) => {
        return <WorkBreakdownTree>{
          id: wbsTree.treeId,
          name: wbsTree.treeName,
          color: wbsTree.color,
        };
      });
    });
    this.isSpinnerVisible$ = this.estimateFacade.isSpinnerVisible$;
    this.estimateFacade.isActionResultSuccessfull$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((isActionResultSuccessfull) => {
        this.isPopUpVisible = isActionResultSuccessfull ? false : true;
      });
    this.mcaaAuthDetails$ = this.estimateStateService.mcaaAuthDetails$;
    this.isFeatureMCAALabour$ = this.estimateStateService.featureMCAALabor$;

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
  }

  ngOnInit(): void {
    this.buildForm();

    combineLatest([this.estimateStateService.companySettings$,this.estimateStateService.featureFlagData$]).pipe(take(1)).subscribe(([companySettings,featureFlagData]) => {
      this.selectIndustryEnabled = featureFlagData.TruEst_ImproveIndustrySelection;
      this.industry = companySettings.industry;
      this.region = companySettings.region;
      const selectedIndustries = companySettings.selectedIndustries || [];

      Object.values(DiscriminatorIndustry).forEach((industry) => {
        if (selectedIndustries.includes(industry)){
          const localisedIndustry = this.translocoService.translate(`mepEstimates.industry.${industry.toLowerCase()}`);
          this.availableIndustries.push({type: industry, name: localisedIndustry});
        }
      });  

      this.setCurrentIndustry();
    });

    this.estimateStateService.applicationId$.pipe(takeWhile(() => this.isAlive)).subscribe((applicationId) => {
      this.applicationId = applicationId;
    });

    // this condition will be removed when estimates feature is part of the shared module
    if (this.applicationId === ApplicationType.Mep) {
      this.estimateStateService.allUserProjects$.pipe(takeWhile(() => this.isAlive)).subscribe((projects) => {
        const projectsCopy = cloneDeep(projects);
        this.projects = projectsCopy.sort((a, b) => a.name.localeCompare(b.name));
      });
    }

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

    this.isMechanicalNA = this.industry === DiscriminatorIndustry.Mechanical && !this.isCHLicense && !this.isUkLicense;

    locale(this.translocoService.getActiveLang());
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
    });
    if (this.isCHLicense) {
      const contentLanguageControl = this.estimateForm.get('contentLanguageSelector');
      contentLanguageControl.setValidators([Validators.required]);
      contentLanguageControl.updateValueAndValidity();
    }
    if (this.isProjectSelectionEnabled) {
      const projectSelectionControl = this.estimateForm.get('projectSelector');
      if (this.isProjectRequired) {
        projectSelectionControl.setValidators([Validators.required]);
        projectSelectionControl.updateValueAndValidity();
      }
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
    this.estimateStateService.defaultMeasurementUnits$
      .pipe(take(1))
      .subscribe((defaultMeasurementUnits) => (this.defaultMeasurementUnits = defaultMeasurementUnits));
      
    this.setCurrentIndustry();

    if (this.isUkLicense || this.isCHLicense) {
      this.currentMeasuringUnit = this.getEnumKeyAsString(MeasurementSystem.MetricScale);
      this.currentLaborUnit = this.isUkLicense ? LaborUnits.UKLabour : LaborUnits.CHLabour;
    } else {
      this.currentMeasuringUnit = this.defaultMeasurementUnits;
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
      this.setControlValue('projectSelector', this.createNewProjectOption);
    }
  }

  setCurrentIndustry(){
    this.currentIndustry = this.availableIndustries[0] || 
    {
      type: this.industry,
      name: this.translocoService.translate(`mepEstimates.industry.${this.industry.toLowerCase()}`)
    };
    
    if (this.selectIndustryEnabled){
      this.isMechanicalNA = this.currentIndustry.type === DiscriminatorIndustry.Mechanical && !this.isCHLicense && !this.isUkLicense;
    }
    else{
      this.isMechanicalNA = this.industry === DiscriminatorIndustry.Mechanical && !this.isCHLicense && !this.isUkLicense;
    }
  }

  onShowing() {
    this.selectedProjectId = this.projectId;
    this.isProjectRequired =
      this.isProjectSelectionEnabled && (this.isNewEstimate || (!this.isNewEstimate && this.projectId !== NO_PROJECT));

    if (this.isNewEstimate) {
      this.isUkLicense || this.isCHLicense ? (this.allowedLaborUnits = []) : this.setAllowedIndustryForCreate();
      this.setDefaultValues();
    } else {
      this.isUkLicense || this.isCHLicense ? (this.allowedLaborUnits = []) : this.setAllowedIndustryForUpdate();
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

  public get showWarningForInvalidProject() {
    return (
      this.isOnSubmit &&
      this.isProjectRequired &&
      this.selectedProjectId == null &&
      !this.getControlValue('projectSelector').isCreateNewProjectOption
    );
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  }

  mapFormFieldsToViewModel() {
    this.estimateViewModel.name = this.trimString(this.getControlValue('estimateName'));
    this.estimateViewModel.estimateid = this.trimString(this.getControlValue('estimateId'));
    this.estimateViewModel.industry = this.currentIndustry.type as DiscriminatorIndustry;
    this.estimateViewModel.laborUnits = this.currentLaborUnit;
    this.estimateViewModel.mcaaLaborChosen = this.currentLaborUnit === LaborUnits.MCAALabor;
    this.estimateViewModel.currency = this.getCurrencyBasedOnLabor(this.currentLaborUnit);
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
    this.estimateViewModel.industry = this.industry;
    this.estimateViewModel.region = this.region;
    //set the workBreakdownTreeList (which are set based on region, industry and tier) only for the new created estimates
    this.estimateViewModel.workBreakdownTreeList = this.estimateWbsTreeList;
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
      this.setControlValue('projectSelector', selectedProject);
    }
  }

  getCurrencyBasedOnLabor(labor: LaborUnits) {
    switch (labor) {
      case LaborUnits.UKLabour:
        return Currency.GBP;
      case LaborUnits.CHLabour:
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
    if (this.isFormSubmitted) {
      return;
    }

    this.isOnSubmit = true;
    if (this.isEstimateDataFormInvalid()) {
      return;
    }
    this.mapFormFieldsToViewModel();

    const projectSelectorValue = this.getControlValue('projectSelector');
    if (projectSelectorValue && projectSelectorValue.isCreateNewProjectOption) {
      this.estimateFacade.manageEstimateWithNewProject(
        this.estimateViewModel,
        this.isNewEstimate ? PendingEstimateMode.Create : PendingEstimateMode.Edit
      );
      return;
    }

    if (this.isNewEstimate) {
      this.isFormSubmitted = true;
      this.estimateStateService.setProjectId(this.selectedProjectId);
      this.estimateFacade.createEstimate(this.estimateViewModel);
      this.estimateStateService.resetUsedWorkBreakdowns();
    } else {
      this.estimateFacade.editEstimate(this.estimateViewModel);
    }
  }

  isEstimateDataFormInvalid(): boolean {
    if (
      this.isProjectRequired &&
      !this.selectedProjectId &&
      !this.getControlValue('projectSelector').isCreateNewProjectOption
    ) {
      return true;
    }
    if (this.isNewEstimate) {
      if (
        this.applicationId === ApplicationType.Mep &&
        this.currentLaborUnit === LaborUnits.MCAALabor &&
        !this.isMCAAValid
      ) {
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

  setAllowedIndustryForUpdate() {
    this.allowedLaborUnits = this.laborUnits.filter((laborUnit) => {
      if (laborUnit === LaborUnits.MCAALabor) {
        return this.estimateViewModel.industry === DiscriminatorIndustry.Mechanical;
      }
      if (laborUnit === LaborUnits.UKLabour || laborUnit === LaborUnits.CHLabour) {
        return false;
      }
      return true;
    });
  }

  setAllowedIndustryForCreate() {
    this.allowedLaborUnits = this.laborUnits.filter((laborUnit) => {
      if (laborUnit === LaborUnits.MCAALabor) {
        return this.isMechanicalNA;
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
  }

  onCreateNewProjectOptionClicked() {
    this.selectedProjectId = undefined;
    this.setControlValue('projectSelector', this.createNewProjectOption);
    this.estimateProjectSelector.close();
  }

  onIndustryChanged(e){    
    this.isMechanicalNA = e.type === DiscriminatorIndustry.Mechanical && !this.isCHLicense && !this.isUkLicense;
    this.currentLaborUnit = this.isMechanicalNA ? LaborUnits.MCAALabor : LaborUnits.TrimbleLabor;
    this.setAllowedIndustryForCreate();
  }

}
