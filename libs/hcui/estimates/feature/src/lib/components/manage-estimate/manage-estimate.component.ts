import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { Component, Input, OnInit, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { Currency } from '@hcworkspace/utils-common';
import { DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
import { locale } from 'devextreme/localization';
import { take } from 'rxjs/operators';
import {
  draft,
  EstimatesFacade,
  EstimateViewModel,
  estimateStatus,
  LaborUnits,
  MeasurementSystem,
} from '@hcworkspace/hcui/estimates/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-manage-estimate',
  templateUrl: './manage-estimate.component.html',
  styleUrls: ['./manage-estimate.component.scss'],
})
export class ManageEstimateComponent implements OnInit {
  @Input() isPopUpVisible: boolean;
  @Input('isNewEstimate') set editableEstimate(value: boolean) {
    this.newEstimate = value;
  }
  @Input('estimateViewModel') set selectedEstimateViewModel(value: EstimateViewModel) {
    this.estimateViewModel = value;
    if (this.estimateViewModel && this.newEstimate === false) {
      this.mapViewModelToFormFields();
    }
  }
  @Output() close: EventEmitter<boolean> = new EventEmitter();
  @ViewChild('estimateName') estimateNameInput: ElementRef;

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
  estimateViewModel: EstimateViewModel;
  newEstimate: boolean;
  popUpTitle: string;
  isSpinnerVisible$: Observable<boolean>;

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private estimateStateService: StateService,
    private estimateFacade: EstimatesFacade
  ) {
    this.estimateStateService.isUkLicense$.pipe(take(1)).subscribe((isUkLicense) => (this.isUkLicense = isUkLicense));
    this.estimateStateService.isCHLicense$.pipe(take(1)).subscribe((result) => (this.isCHLicense = result));
    this.estimateStateService.companySettings$.pipe(take(1)).subscribe((companySettings) => {
      this.industry = companySettings.industry;
      this.region = companySettings.region;
    });
    this.isSpinnerVisible$ = this.estimateFacade.isSpinnerVisible$;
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
    this.allowedLaborUnits = this.laborUnits.filter((laborUnit) => {
      if (laborUnit === LaborUnits.MCAALabor) {
        if (this.isMechanicalNA) {
          return true;
        } else {
          return false;
        }
      }
      if (laborUnit === LaborUnits.UKLabour || laborUnit === LaborUnits.CHLabour) {
        return false;
      }
      return true;
    });

    this.setDefaultValues();

    locale(this.translocoService.getActiveLang());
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
    return Object.keys(MeasurementSystem).filter((key) => MeasurementSystem[key] === scale)[0];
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
    if (!this.newEstimate) {
      this.mapViewModelToFormFields();
    } else {
      this.setDefaultValues();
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
  }

  mapViewModelToFormFields() {
    this.estimateForm.get('estimateName').setValue(this.estimateViewModel.name);
    this.estimateForm.get('estimateId').setValue(this.estimateViewModel.estimateid);
    this.currentStatus = this.statuses.filter(
      (status) => status.type.localeCompare(this.estimateViewModel.status, undefined, { sensitivity: 'accent' }) === 0
    )[0];
    this.estimateForm.get('submitDate').setValue(this.estimateViewModel.dueDate);
    this.currentLaborUnit = this.estimateViewModel.laborUnits as LaborUnits;
    this.selectedMeasuringUnit = Object.keys(MeasurementSystem).filter(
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
    if (this.estimateForm.invalid) {
      return;
    }
    this.mapFormFieldsToViewModel();
    if (this.newEstimate) {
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
}

