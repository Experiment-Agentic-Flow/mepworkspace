import { Component, Input, OnInit, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { locale } from 'devextreme/localization';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';
import { LaborUnits } from '@hcworkspace/hcui/estimates/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-create-estimate',
  templateUrl: './create-estimate.component.html',
  styleUrls: ['./create-estimate.component.scss'],
})
export class CreateEstimateComponent implements OnInit {
  @Input() isPopUpVisible: boolean;
  @Output() close: EventEmitter<boolean> = new EventEmitter();

  @ViewChild('estimateName') estimateNameInput: ElementRef;

  estimateForm: FormGroup;
  statuses: { type: string; name: any }[];
  currentStatus: { type: string; name: any };
  allowedLaborUnits: any;
  isUkLicense: boolean;
  isCHLicense: boolean;
  laborUnits: Array<LaborUnits | { text: string; disabled: boolean }> = [...Object.values(LaborUnits)];
  industry: DiscriminatorIndustry;
  currentLaborUnit: any;
  selectedMeasuringUnit: string;
  isMechanicalNA: boolean;

  constructor(
    private formBuilder: FormBuilder,
    private translocoService: TranslocoService,
    private estimateStateService: StateService
  ) {
    this.estimateStateService.isUkLicense$.pipe(take(1)).subscribe((isUkLicense) => (this.isUkLicense = isUkLicense));
    this.estimateStateService.isCHLicense$.pipe(take(1)).subscribe((result) => (this.isCHLicense = result));
    this.estimateStateService.companySettings$.pipe(take(1)).subscribe((companySettings) => {
      this.industry = companySettings.industry;
    });
  }

  ngOnInit(): void {
    this.estimateForm = this.formBuilder.group({
      id: [],
      estimateName: [],
      estimateId: [],
      status: [],
      submitDate: [],
      laborUnits: [],
      measurementUnits: [],
    });

    this.statuses = Object.entries(this.translocoService.translateObject('estimates.statusesDropdown')).map(([key, value]) => ({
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
  }

  setDefaultValues() {
    this.selectedMeasuringUnit = this.isUkLicense || this.isCHLicense ? 'metric' : 'imperial';
    this.currentStatus = this.statuses.filter((status) => status.type === 'draft')[0];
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
}
