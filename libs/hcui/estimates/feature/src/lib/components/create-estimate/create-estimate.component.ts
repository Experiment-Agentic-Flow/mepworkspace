import { Component, Input, OnInit, Output, EventEmitter, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { locale } from 'devextreme/localization';
import { StateService } from '../../application-services/state.service';
import { take, takeWhile } from 'rxjs/operators';
import {
  EstimatesFacade,
  EstimateViewModel,
  LaborUnits,
  MeasurementSystem,
} from '@hcworkspace/hcui/estimates/data-access';
import { DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { estimateStatus, draft } from '@hcworkspace/hcui/estimates/data-access';
import { Currency } from '@hcworkspace/utils-common';

@Component({
  selector: 'mep-create-estimate',
  templateUrl: './create-estimate.component.html',
  styleUrls: ['./create-estimate.component.scss'],
})
export class CreateEstimateComponent implements OnInit, OnDestroy {
  @Input() isPopUpVisible: boolean;
  @Input() estimateViewModel: EstimateViewModel;

  @Output() close: EventEmitter<boolean> = new EventEmitter();
  @Output() saved: EventEmitter<boolean> = new EventEmitter();

  @ViewChild('estimateName') estimateNameInput: ElementRef;

  measurementLookup = {
    imperial: MeasurementSystem.UsScale,
    metric: MeasurementSystem.MetricScale,
  };

  alive = true;
  estimateForm: FormGroup;
  name: string;
  estimateId: string;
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
  isNewEstimate: boolean;
  dateValue: Date = null;
  featureScheduleItems = false;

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
    this.estimateStateService.featureFlagData$.pipe(takeWhile(() => this.alive)).subscribe((data) => {
      this.featureScheduleItems = data.TruEst_Schedule_Items;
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
  }

  setDefaultValues() {
    this.selectedMeasuringUnit = this.isUkLicense || this.isCHLicense ? 'metric' : 'imperial';
    this.currentStatus = this.statuses.filter(
      (status) => status.type.localeCompare(draft, undefined, { sensitivity: 'accent' }) === 0
    )[0];
    if (this.isUkLicense || this.isCHLicense) {
      this.currentLaborUnit = this.isUkLicense ? LaborUnits.UKLabour : LaborUnits.CHLabour;
    } else {
      this.currentLaborUnit = this.isMechanicalNA ? LaborUnits.MCAALabor : LaborUnits.TrimbleLabor;
    }
  }

  onShown() {
    this.estimateNameInput.nativeElement.focus();
    this.setDefaultValues();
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
    this.estimateViewModel.name = this.name;
    this.estimateViewModel.estimateid = this.estimateId;
    this.estimateViewModel.industry = this.industry;
    this.estimateViewModel.region = this.region;
    this.estimateViewModel.laborUnits = this.currentLaborUnit;
    this.estimateViewModel.mcaaLaborChosen = this.currentLaborUnit === LaborUnits.MCAALabor;
    this.estimateViewModel.currency = this.getCurrencyBasedOnLabor(this.currentLaborUnit);
    this.estimateViewModel.status = this.currentStatus.type as estimateStatus;
    this.estimateViewModel.measurementSystem = this.getMeasurementSystem(this.selectedMeasuringUnit);
    this.estimateViewModel.dueDate = this.dateValue;
    this.estimateViewModel.version = 2;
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

  getMeasurementSystem = (measurementString: string) => this.measurementLookup[measurementString];

  onSubmit(): void {
    this.isOnSubmit = true;
    if (this.estimateForm.invalid) {
      return;
    }
    this.isNewEstimate = this.estimateViewModel && this.estimateViewModel.name === '';

    this.mapFormFieldsToViewModel();
    if (this.isNewEstimate) {
      this.estimateFacade.createEstimate(this.estimateViewModel, false);
      //     this.logsFacade.saveLog(this.translocoService.translate('estimates.estimateCreated'), 'success');
      this.saved.emit(true);
    }
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
