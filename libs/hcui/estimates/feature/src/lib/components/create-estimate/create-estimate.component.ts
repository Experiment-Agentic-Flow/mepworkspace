import { Component, Input, OnInit, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { locale } from 'devextreme/localization';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';
import { EstimateViewModel, LaborUnits, MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { estimateStatus, draft } from '@hcworkspace/hcui/estimates/data-access';

@Component({
  selector: 'mep-create-estimate',
  templateUrl: './create-estimate.component.html',
  styleUrls: ['./create-estimate.component.scss'],
})
export class CreateEstimateComponent implements OnInit {
  @Input() isPopUpVisible: boolean;
  @Input() estimateViewModel: EstimateViewModel;

  @Output() close: EventEmitter<boolean> = new EventEmitter();
  @Output() created: EventEmitter<boolean> = new EventEmitter();

  @ViewChild('estimateName') estimateNameInput: ElementRef;

  estimateForm: FormGroup;
  name = "";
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
  localizationLanguage: string;
  isNewEstimate: boolean;

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private estimateStateService: StateService
  ) {
    this.estimateStateService.isUkLicense$.pipe(take(1)).subscribe((isUkLicense) => (this.isUkLicense = isUkLicense));
    this.estimateStateService.isCHLicense$.pipe(take(1)).subscribe((result) => (this.isCHLicense = result));
    this.estimateStateService.companySettings$.pipe(take(1)).subscribe((companySettings) => {
      this.industry = companySettings.industry;
      this.region = companySettings.region;
    });
    this.localizationLanguage = this.translocoService.getActiveLang();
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

    locale(this.localizationLanguage);
    this.isNewEstimate = ( this.estimateViewModel && this.estimateViewModel.name === "");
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
    this.estimateViewModel.id = this.estimateId;
    this.estimateViewModel.industry = this.industry;
    this.estimateViewModel.region = this.region;
    this.estimateViewModel.laborUnits = this.currentLaborUnit;
    this.estimateViewModel.status = (this.currentStatus as unknown) as estimateStatus;
    this.estimateViewModel.measurementSystem = this.getMeasurementSystem(this.selectedMeasuringUnit);
    this.estimateViewModel.version = 2;
  }

  getMeasurementSystem = (measurementString: string) => this.measurementLookup[measurementString];
  measurementLookup = {
    'imperial': MeasurementSystem.UsScale,
    'metric': MeasurementSystem.MetricScale
  };

  onSubmit(): void {
    this.isOnSubmit = true;
    if (this.estimateForm.invalid) {
      return;
    }
    this.mapFormFieldsToViewModel();

    // this.estimateFacade.createEstimate(this.estimateViewModel, this.featureScheduleItems, this.isNewEstimatesFeatureEnabled);
    //     this.logsFacade.saveLog(this.translocoService.translate('estimates.estimateCreated'), 'success');
    //   }
    this.created.emit(true);
  }
}
