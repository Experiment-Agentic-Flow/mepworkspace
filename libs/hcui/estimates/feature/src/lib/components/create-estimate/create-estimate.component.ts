import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { Component, Input, OnInit, Output, EventEmitter, ViewChild, ElementRef, OnDestroy, Type } from '@angular/core';
import { Currency } from '@hcworkspace/utils-common';
import { DiscriminatorIndustry, Region, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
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

@Component({
  selector: 'mep-create-estimate',
  templateUrl: './create-estimate.component.html',
  styleUrls: ['./create-estimate.component.scss'],
})
export class CreateEstimateComponent implements OnInit {
  @Input() isPopUpVisible: boolean;
  @Input() estimateViewModel: EstimateViewModel;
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
  isNewEstimate: boolean;
  estimateWbsTreeList: WorkBreakdownTree[] = [];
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
    
    //set the estimate WbsTreeList from estimateWbsReferenceTrees$ that keeps the WbsReferenceData based on Tier
    this.estimateStateService.estimateWbsReferenceTrees$?.pipe(take(1)).subscribe((estimateWbsTrees) => {
      this.estimateWbsTreeList = estimateWbsTrees.map((wbsTree) => {
        return <WorkBreakdownTree>{
          id: wbsTree.treeId,
          name: wbsTree.treeName,
          color: wbsTree.color
        }
      });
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
    this.estimateViewModel.name = this.getControlValue('estimateName');
    this.estimateViewModel.estimateid = this.getControlValue('estimateId');
    this.estimateViewModel.industry = this.industry;
    this.estimateViewModel.region = this.region;
    this.estimateViewModel.laborUnits = this.currentLaborUnit;
    this.estimateViewModel.mcaaLaborChosen = this.currentLaborUnit === LaborUnits.MCAALabor;
    this.estimateViewModel.currency = this.getCurrencyBasedOnLabor(this.currentLaborUnit);
    this.estimateViewModel.status = this.currentStatus.type as estimateStatus;
    this.estimateViewModel.measurementSystem = MeasurementSystem[this.getControlValue('measurementUnits')];
    this.estimateViewModel.dueDate = this.estimateForm.get('submitDate').value;
    this.estimateViewModel.version = 2;
    this.estimateViewModel.workBreakdownTreeList = this.estimateWbsTreeList;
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
    this.isNewEstimate = this.estimateViewModel && this.estimateViewModel.name === '';

    this.mapFormFieldsToViewModel();
    if (this.isNewEstimate) {
      this.estimateFacade.createEstimate(this.estimateViewModel);
    }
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
