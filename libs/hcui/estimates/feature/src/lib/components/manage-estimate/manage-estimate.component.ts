import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { Component, Input, OnInit, Output, EventEmitter, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { Currency } from '@hcworkspace/utils-common';
import { DiscriminatorIndustry, Region, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
import { locale } from 'devextreme/localization';
import { map, take, takeWhile } from 'rxjs/operators';
import {
  draft,
  EstimatesFacade,
  EstimateViewModel,
  estimateStatus,
  LaborUnits,
  MeasurementSystem,
} from '@hcworkspace/hcui/estimates/data-access';
import { combineLatest, Observable } from 'rxjs';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/data-access';

@Component({
  selector: 'mep-manage-estimate',
  templateUrl: './manage-estimate.component.html',
  styleUrls: ['./manage-estimate.component.scss'],
})
export class ManageEstimateComponent implements OnInit, OnDestroy {
  @Input() isPopUpVisible: boolean;
  @Input() isNewEstimate: boolean;
  @Input() estimateViewModel: EstimateViewModel;
  @Output() close: EventEmitter<boolean> = new EventEmitter();
  @ViewChild('estimateName') estimateNameInput: ElementRef;

  mcaaAuthDetails$: Observable<McaaAuthDetails>;
  isFeatureMCAALabour$: Observable<boolean>;

  MeasurementSystemKeys: string[] = Object.keys(MeasurementSystem);
  estimateForm: FormGroup;
  statuses: { type: string; name: any }[];
  currentStatus: { type: string; name: any };
  allowedLaborUnits: any;
  isUkLicense: boolean;
  isCHLicense: boolean;
  laborUnits: Array<LaborUnits | { text: string; disabled: boolean }> = [...Object.values(LaborUnits)];
  industry: DiscriminatorIndustry;
  region: Region;
  currentLaborUnit: LaborUnits;
  selectedMeasuringUnit: string;
  isMechanicalNA: boolean;
  isOnSubmit: boolean;
  estimateWbsTreeList: WorkBreakdownTree[] = [];
  isSpinnerVisible$: Observable<boolean>;
  isMCAAValid: boolean;
  isAlive: boolean;

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private estimateStateService: StateService,
    private estimateFacade: EstimatesFacade
  ) {
    this.isAlive = true;
    this.estimateStateService.isUkLicense$.pipe(take(1)).subscribe((isUkLicense) => (this.isUkLicense = isUkLicense));
    this.estimateStateService.isCHLicense$.pipe(take(1)).subscribe((result) => (this.isCHLicense = result));
    this.estimateStateService.companySettings$.pipe(take(1)).subscribe((companySettings) => {
      this.industry = companySettings.industry;
      this.region = companySettings.region;
    });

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
    this.mcaaAuthDetails$ = this.estimateStateService.mcaaAuthDetails$;
    this.isFeatureMCAALabour$ = this.estimateStateService.featureMCAALabor$;

    combineLatest([this.isFeatureMCAALabour$, this.mcaaAuthDetails$])
      .pipe(
        takeWhile(() => this.isAlive),
        map(([isFeatureMCAALabour, mcaaAuthDetails]) => {
          if (isFeatureMCAALabour && !mcaaAuthDetails.mcaaTokenExpired && !this.isUkLicense && !this.isCHLicense) {
            return true;
          }
          return false;
        })
      )
      .subscribe((result) => {
        this.isMCAAValid = result;
      });
  }

  ngOnInit(): void {
    this.estimateForm = this.formBuilder.group({
      id: [],
      estimateName: ['', [this.whitespaceValidator]],
      estimateId: [],
      status: [],
      submitDate: [],
      laborUnits: [],
      measurementUnits: [],
    });

    this.statuses = Object.entries(this.translocoService.translateObject('status')).map(([key, value]) => ({
      type: key,
      name: value,
    }));

    this.isMechanicalNA = this.industry === DiscriminatorIndustry.Mechanical && !this.isCHLicense && !this.isUkLicense;

    locale(this.translocoService.getActiveLang());
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  closePopUp() {
    this.close.emit(false);
    this.estimateForm.reset();
    this.currentStatus = null;
    this.currentLaborUnit = null;
    this.isOnSubmit = false;
    this.isPopUpVisible = false;
  }

  getEnumKeyAsString(scale: MeasurementSystem) {
    return this.MeasurementSystemKeys.filter((key) => MeasurementSystem[key] === scale)[0];
  }

  setDefaultValues() {
    this.selectedMeasuringUnit =
      this.isUkLicense || this.isCHLicense
        ? this.getEnumKeyAsString(MeasurementSystem.MetricScale)
        : this.getEnumKeyAsString(MeasurementSystem.UsScale);
    this.currentStatus = this.statuses.filter(
      (status) => status.type.localeCompare(draft, undefined, { sensitivity: 'accent' }) === 0
    )[0];
    if (this.isUkLicense || this.isCHLicense) {
      this.currentLaborUnit = this.isUkLicense ? LaborUnits.UKLabour : LaborUnits.CHLabour;
    } else {
      this.currentLaborUnit = this.isMechanicalNA ? LaborUnits.MCAALabor : LaborUnits.TrimbleLabor;
    }
    this.estimateForm.get('measurementUnits').setValue(this.selectedMeasuringUnit);
  }

  onShowing() {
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

  public get estimateNameControl() {
    return this.estimateForm.get('estimateName');
  }

  public get showWarningForInvalidEstimateName() {
    return this.estimateNameControl.invalid && this.isOnSubmit;
  }

  public get showWarningForInvalidMCAAToken() {
    return !this.isNewEstimate && this.estimateViewModel.laborUnits === LaborUnits.MCAALabor
      ? false
      : (this.currentLaborUnit === LaborUnits.MCAALabor) && !this.isMCAAValid && this.isOnSubmit;
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace = ((control && control.value && control.value.toString()) || '').trim().length === 0;

    return isWhitespace ? { whitespace: true } : null;
  }

  mapFormFieldsToViewModel() {
    this.estimateViewModel.name = this.getControlValue('estimateName');
    this.estimateViewModel.estimateid = this.getControlValue('estimateId');
    this.estimateViewModel.laborUnits = this.currentLaborUnit;
    this.estimateViewModel.mcaaLaborChosen = this.currentLaborUnit === LaborUnits.MCAALabor;
    this.estimateViewModel.currency = this.getCurrencyBasedOnLabor(this.currentLaborUnit);
    this.estimateViewModel.status = this.currentStatus.type as estimateStatus;
    this.estimateViewModel.measurementSystem = MeasurementSystem[this.getControlValue('measurementUnits')];
    this.estimateViewModel.dueDate = this.estimateForm.get('submitDate').value;
    this.estimateViewModel.version = 2;
    this.estimateViewModel.workBreakdownTreeList = this.estimateWbsTreeList;
  }

  mapViewModelToFormFields() {
    this.estimateForm.get('estimateName').setValue(this.estimateViewModel.name);
    this.estimateForm.get('estimateId').setValue(this.estimateViewModel.estimateid);
    this.currentStatus = this.statuses.filter(
      (status) => status.type.localeCompare(this.estimateViewModel.status, undefined, { sensitivity: 'accent' }) === 0
    )[0];
    this.estimateForm.get('submitDate').setValue(this.estimateViewModel.dueDate);
    this.currentLaborUnit = this.estimateViewModel.laborUnits as LaborUnits;
    this.selectedMeasuringUnit = this.MeasurementSystemKeys.filter(
      (key) => MeasurementSystem[key] === this.estimateViewModel.measurementSystem
    )[0];
    this.estimateForm.get('measurementUnits').setValue(this.selectedMeasuringUnit);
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

  getControlValue(controlName: string): any {
    const value = this.estimateForm.get(controlName).value;
    return value ? value.trim() : '';
  }

  onSubmit(): void {
    this.isOnSubmit = true;
    if (this.isEstimateDataFormInvalid()) {
      return;
    }
    this.mapFormFieldsToViewModel();
    if (this.isNewEstimate) {
      this.setCompanySettingsDetailsToViewModel();
      this.estimateFacade.createEstimate(this.estimateViewModel);
    } else {
      this.estimateFacade.editEstimate(this.estimateViewModel);
      this.estimateFacade.isEditSuccessfull$.subscribe((isEditSuccessfull) => {
        if (isEditSuccessfull) {
          this.isPopUpVisible = false;
        } else {
          this.isPopUpVisible = true;
        }
      });
    }
  }

  setCompanySettingsDetailsToViewModel() {
    this.estimateViewModel.industry = this.industry;
    this.estimateViewModel.region = this.region;
  }

  getTranslationString(choice) {
    switch (MeasurementSystem[choice]) {
      case MeasurementSystem.MetricScale:
        return 'estimates.metricMeasurementUnits';
      case MeasurementSystem.UsScale:
        return 'estimates.imperialMeasurementUnits';
    }
  }

  isEstimateDataFormInvalid(): boolean {
    if (this.isNewEstimate) {
      if (this.currentLaborUnit === LaborUnits.MCAALabor) {
        return !this.isMCAAValid;
      }
    } else {
      if (
        this.estimateViewModel.laborUnits === LaborUnits.TrimbleLabor &&
        this.currentLaborUnit === LaborUnits.MCAALabor
      ) {
        return !this.isMCAAValid;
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
}
